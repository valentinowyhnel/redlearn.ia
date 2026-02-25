from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import asyncio
import uvicorn
import time
from agent_claude import ClaudeCyberAgent
import logging
import sys
import os

# Ajouter les chemins pour les imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from models.ai_models import model_manager
    from labs.security_labs import LabGenerator, DifficultyLevel, LabCategory
except ImportError as e:
    print(f"Import error: {e}")
    model_manager = None
    LabGenerator = None
    DifficultyLevel = None
    LabCategory = None

# Import des labs simples
from simple_labs import get_all_labs, get_lab_by_id

# Configuration du logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Cache simple pour les optimisations
search_cache = {}
rate_limit_db = {}

# Initialisation de FastAPI
app = FastAPI(
    title="Cyber Security API",
    description="API pour l'agent expert en cybersécurité",
    version="1.0.0"
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Modèles de données
class ChatRequest(BaseModel):
    message: str
    category: str | None = None

class LabRequest(BaseModel):
    topic: str
    skill_level: str = "intermediate"
    category: str | None = None
    custom_requirements: str | None = None

class ChatResponse(BaseModel):
    response: str
    sources: list = []
    category: str | None = None

class StatusResponse(BaseModel):
    status: str
    database_resources: int
    claude_available: bool
    categories: list
    available_models: list
    current_model: dict

# Initialisation de l'agent (globale pour le serveur)
agent = None
lab_generator = None

@app.on_event("startup")
async def startup_event():
    """Initialise l'agent et le générateur de labs au démarrage du serveur."""
    global agent, lab_generator
    try:
        agent = ClaudeCyberAgent()
        logger.info("Agent Claude initialisé avec succès")
        
        # Initialiser le lab generator seulement si les imports ont réussi
        if LabGenerator and model_manager:
            lab_generator = LabGenerator(model_manager)
            logger.info("Lab Generator initialisé avec succès")
        else:
            logger.warning("Lab Generator non disponible - imports échoués")
            lab_generator = None
            
    except Exception as e:
        logger.error(f"Erreur lors de l'initialisation: {e}")
        agent = None
        lab_generator = None

@app.get("/")
async def root():
    """Endpoint racine."""
    return {"message": "Cyber Security API - Running"}

@app.get("/api/status", response_model=StatusResponse)
async def get_status():
    """Vérifie le statut du backend."""
    try:
        if not agent:
            raise HTTPException(status_code=503, detail="Agent non initialisé")
        
        # Compter les ressources dans la base de données
        import sqlite3
        conn = sqlite3.connect(agent.db_path)
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM resources")
        count = cursor.fetchone()[0]
        
        # Obtenir les catégories
        cursor.execute("SELECT DISTINCT category FROM resources")
        categories = [row[0] for row in cursor.fetchall()]
        conn.close()
        
        # Obtenir les modèles IA
        available_models = []
        current_model = {}
        
        if model_manager:
            try:
                available_models = model_manager.get_available_models()
                current_model = model_manager.get_current_model_info() or {}
            except Exception as e:
                logger.error(f"Erreur models: {e}")
        
        return StatusResponse(
            status="healthy",
            database_resources=count,
            claude_available=agent.claude_client is not None,
            categories=categories,
            available_models=available_models,
            current_model=current_model
        )
    except Exception as e:
        logger.error(f"Erreur status: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Endpoint principal pour le chat avec l'agent."""
    # Rate limiting simple
    client_ip = "default"  # Pour la démo, on utilise une clé fixe ou on pourrait extraire l'IP
    now = time.time()
    if client_ip in rate_limit_db:
        last_request = rate_limit_db[client_ip]
        if now - last_request < 1:  # 1 requête par seconde max
            raise HTTPException(status_code=429, detail="Too many requests")
    rate_limit_db[client_ip] = now

    try:
        if not agent:
            raise HTTPException(status_code=503, detail="Agent non initialisé")
        
        # Nettoyer et valider le message
        message = request.message.strip()
        if not message:
            raise HTTPException(status_code=400, detail="Message vide")
        
        if len(message) > 1000:
            raise HTTPException(status_code=400, detail="Message trop long")
        
        # Catégoriser automatiquement si non spécifié
        category = request.category
        if not category:
            message_lower = message.lower()
            if any(word in message_lower for word in ['bug bounty', 'vulnérabilité', 'cve', 'owasp']):
                category = 'security'
            elif any(word in message_lower for word in ['cloud', 'aws', 'azure', 'gcp', 's3']):
                category = 'cloud'
            elif any(word in message_lower for word in ['llm', 'ia', 'prompt', 'claude', 'gpt']):
                category = 'llm'
            elif any(word in message_lower for word in ['actualité', 'news', 'cisa', 'menace']):
                category = 'news'
            elif any(word in message_lower for word in ['red team', 'pentest', 'attaque', 'hack']):
                category = 'red_team'
            elif any(word in message_lower for word in ['outil', 'scanner', 'tool']):
                category = 'tools'
        
        # S'assurer que category est une chaîne valide
        if category is None:
            category = None  # Garder None pour la recherche générale
        
        # Vérification du cache
        cache_key = f"{message}_{category}"
        if cache_key in search_cache:
            logger.info("Récupération depuis le cache")
            return search_cache[cache_key]

        # Rechercher des ressources pertinentes
        results = agent.search_resources(message, category)
        
        if not results:
            return ChatResponse(
                response="❌ Aucune ressource trouvée dans ma base de données. Essayez avec d'autres termes ou catégories.",
                sources=[],
                category=category
            )
        
        # Préparer le contexte
        context = "\n\n".join([
            f"📄 Source: {url}\n📋 Titre: {title}\n📝 Contenu: {content[:800]}...\n⭐ Fiabilité: {reliability}/1.0"
            for url, title, content, cat, reliability in results
        ])
        
        # Obtenir la réponse de Claude (avec fallback si API non disponible)
        response_text = ""
        if agent.claude_client:
            try:
                response_text = agent.get_claude_response(message, context)
            except Exception as claude_error:
                logger.error(f"Erreur Claude API: {claude_error}")
                response_text = f"❌ Erreur API Claude: {str(claude_error)}"
        else:
            # Utiliser le modèle manager si disponible
            if model_manager:
                try:
                    response_text = await model_manager.generate_response(message, context)
                except Exception as model_error:
                    logger.error(f"Erreur Model Manager: {model_error}")
                    response_text = f"❌ Erreur modèle: {str(model_error)}"
            else:
                response_text = "❌ Aucun modèle IA disponible"
        
        # Extraire les sources de la réponse
        sources = []
        lines = response_text.split('\n')
        response_lines = []
        
        for line in lines:
            if line.startswith('🔗 '):
                sources.append(line[2:].strip())
            elif line.startswith('🤖 **Réponse de Claude Cyber Expert:**'):
                continue  # Sauter le titre
            elif line.startswith('📚 **Sources consultées:**'):
                continue  # Sauter la section sources
            else:
                response_lines.append(line)
        
        clean_response = '\n'.join(response_lines).strip()
        
        # Si erreur Claude, ajouter les ressources trouvées
        if response_text.startswith('❌ Erreur API Claude') or response_text.startswith('❌'):
            sources_list = "\n".join([f"🔗 {url}" for url, _, _, _, _ in results])
            clean_response = f"{clean_response}\n\n📚 **Ressources trouvées:**\n{sources_list}"
        
        response_obj = ChatResponse(
            response=clean_response,
            sources=[url for url, _, _, _, _ in results],
            category=category
        )
        
        # Mise en cache
        search_cache[cache_key] = response_obj
        return response_obj

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erreur chat: {e}")
        raise HTTPException(status_code=500, detail=f"Erreur interne: {str(e)}")

@app.post("/api/models/switch")
async def switch_model(model_key: str):
    """Change le modèle IA actuel"""
    try:
        if not model_manager:
            raise HTTPException(status_code=503, detail="Model manager non disponible")
        
        success = model_manager.set_current_model(model_key)
        if success:
            current_model = model_manager.get_current_model_info()
            return {
                "message": f"Modèle changé avec succès vers {current_model.get('name', 'Unknown')}",
                "current_model": current_model
            }
        else:
            raise HTTPException(status_code=400, detail="Modèle non disponible")
    except Exception as e:
        logger.error(f"Erreur switch model: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/models")
async def get_models():
    """Retourne la liste des modèles disponibles"""
    try:
        if not model_manager:
            return {"available_models": [], "current_model": {}}
        
        available_models = model_manager.get_available_models()
        current_model = model_manager.get_current_model_info()
        return {
            "available_models": available_models,
            "current_model": current_model
        }
    except Exception as e:
        logger.error(f"Erreur get models: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/labs/generate")
async def generate_lab(request: LabRequest):
    """Génère un laboratoire de sécurité personnalisé"""
    try:
        if not lab_generator:
            raise HTTPException(status_code=503, detail="Lab generator non initialisé")
        
        # Convertir les paramètres
        if not DifficultyLevel or not LabCategory:
            raise HTTPException(status_code=503, detail="Enums non disponibles")
        
        difficulty = DifficultyLevel(request.skill_level)
        lab_category = LabCategory(request.category) if request.category else None
        
        # Générer le laboratoire
        lab = await lab_generator.generate_lab(
            request.topic,
            difficulty,
            lab_category,
            request.custom_requirements
        )
        
        return {
            "lab_id": str(lab.id),
            "title": str(lab.title),
            "description": str(lab.description),
            "category": str(lab.category.value if hasattr(lab.category, "value") else lab.category),
            "difficulty": str(lab.difficulty.value if hasattr(lab.difficulty, "value") else lab.difficulty),
            "estimated_time": int(lab.estimated_time),
            "learning_objectives": list(lab.learning_objectives),
            "prerequisites": list(lab.prerequisites),
            "tools_required": list(lab.tools_required),
            "steps": list(lab.steps),
            "hints": list(lab.hints),
            "references": list(lab.references)
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erreur generate lab: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/labs")
async def get_labs(category: str = None, difficulty: str = None):
    """Récupère les laboratoires disponibles"""
    try:
        # Utiliser les labs prédéfinis simples
        labs = get_all_labs()
        
        # Filtrer par catégorie
        if category:
            labs = [lab for lab in labs if lab["category"] == category]
        
        # Filtrer par difficulté
        if difficulty:
            labs = [lab for lab in labs if lab["difficulty"] == difficulty]
        
        return {
            "labs": [
                {
                    "id": lab["id"],
                    "title": lab["title"],
                    "description": lab["description"],
                    "category": lab["category"],
                    "difficulty": lab["difficulty"],
                    "estimated_time": lab["estimated_time"],
                    "learning_objectives": lab["learning_objectives"],
                    "tools_required": lab["tools_required"]
                }
                for lab in labs
            ]
        }
    except Exception as e:
        logger.error(f"Erreur get labs: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/labs/{lab_id}")
async def get_lab(lab_id: str):
    """Récupère un laboratoire spécifique"""
    try:
        lab = get_lab_by_id(lab_id)
        if not lab:
            raise HTTPException(status_code=404, detail="Laboratoire non trouvé")
        
        return {
            "id": lab["id"],
            "title": lab["title"],
            "description": lab["description"],
            "category": lab["category"],
            "difficulty": lab["difficulty"],
            "learning_objectives": lab["learning_objectives"],
            "prerequisites": lab["prerequisites"],
            "estimated_time": lab["estimated_time"],
            "tools_required": lab["tools_required"],
            "steps": lab["steps"],
            "hints": lab["hints"],
            "solution": lab["solution"],
            "references": lab["references"]
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erreur get lab: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/categories")
async def get_categories():
    """Retourne la liste des catégories disponibles."""
    try:
        if not agent:
            raise HTTPException(status_code=503, detail="Agent non initialisé")
        
        import sqlite3
        conn = sqlite3.connect(agent.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT category, COUNT(*) as count 
            FROM resources 
            GROUP BY category 
            ORDER BY count DESC
        ''')
        categories = [{"name": row[0], "count": row[1]} for row in cursor.fetchall()]
        conn.close()
        
        return {"categories": categories}
    except Exception as e:
        logger.error(f"Erreur catégories: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/search")
async def search_resources(q: str, category: str = None, limit: int = 10):
    """Recherche des ressources dans la base de données."""
    try:
        if not agent:
            raise HTTPException(status_code=503, detail="Agent non initialisé")
        
        if not q:
            raise HTTPException(status_code=400, detail="Requête vide")
        
        results = agent.search_resources(q, category, limit)
        
        resources = [
            {
                "url": row[0],
                "title": row[1],
                "content": row[2][:200] + "..." if len(row[2]) > 200 else row[2],
                "category": row[3],
                "reliability": row[4]
            }
            for row in results
        ]
        
        return {"query": q, "category": category, "results": resources}
    except Exception as e:
        logger.error(f"Erreur recherche: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Gestionnaire d'erreurs global
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Erreur non gérée: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Erreur interne du serveur"}
    )

if __name__ == "__main__":
    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
