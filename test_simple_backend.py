#!/usr/bin/env python3
"""
Test simple du backend sans dépendances complexes
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import logging

# Configuration
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialisation FastAPI
app = FastAPI(title="Cyber Security API - Simple", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Modèles
class ChatRequest(BaseModel):
    message: str
    category: str = None

class ChatResponse(BaseModel):
    response: str
    sources: list = []
    category: str = None

class StatusResponse(BaseModel):
    status: str
    database_resources: int
    claude_available: bool
    categories: list
    available_models: list
    current_model: dict

# Données de test
TEST_RESOURCES = 98
CATEGORIES = ["bug_bounty", "news", "api", "security", "red_team", "tools", "cloud", "llm"]

# Modèles IA simulés
AVAILABLE_MODELS = [
    {
        "name": "Claude-3-Sonnet",
        "provider": "Anthropic",
        "type": "General Purpose",
        "strengths": ["Raisonnement", "Analyse", "Explication"],
        "max_tokens": 4096,
        "cost_per_token": "low",
        "key": "claude",
        "is_current": True
    },
    {
        "name": "GLM-5",
        "provider": "Zhipu AI",
        "type": "Multimodal",
        "strengths": ["Vision", "Code", "Raisonnement"],
        "max_tokens": 8192,
        "cost_per_token": "medium",
        "key": "glm",
        "is_current": False
    },
    {
        "name": "MiniMax-2.5",
        "provider": "MiniMax",
        "type": "Chat",
        "strengths": ["Speed", "Cost-effective", "Chinese support"],
        "max_tokens": 4096,
        "cost_per_token": "very_low",
        "key": "minimax",
        "is_current": False
    },
    {
        "name": "Llama.cpp-Local",
        "provider": "Local (Llama.cpp)",
        "type": "Open Source",
        "strengths": ["Privacy", "Customization", "Free", "Offline"],
        "max_tokens": 4096,
        "cost_per_token": "free",
        "key": "llama_cpp",
        "is_current": False
    }
]

# Labs prédéfinis
PREDEFINED_LABS = [
    {
        "id": "lab-1",
        "title": "Injection SQL Basique",
        "description": "Apprendre à identifier et exploiter les vulnérabilités d'injection SQL",
        "category": "web_security",
        "difficulty": "beginner",
        "estimated_time": 45,
        "learning_objectives": ["Comprendre l'injection SQL", "Identifier les vulnérabilités"],
        "tools_required": ["Navigateur web", "Burp Suite"]
    },
    {
        "id": "lab-2",
        "title": "Analyse de Paquets Réseau",
        "description": "Utiliser Wireshark pour analyser le trafic réseau",
        "category": "network_security",
        "difficulty": "intermediate",
        "estimated_time": 60,
        "learning_objectives": ["Maîtriser Wireshark", "Analyser les protocoles"],
        "tools_required": ["Wireshark"]
    },
    {
        "id": "lab-3",
        "title": "Scan de Vulnérabilités Web",
        "description": "Utiliser Nikto pour scanner les vulnérabilités d'un serveur web",
        "category": "web_security",
        "difficulty": "intermediate",
        "estimated_time": 30,
        "learning_objectives": ["Utiliser Nikto", "Interpréter les résultats"],
        "tools_required": ["Nikto", "Serveur web de test"]
    },
    {
        "id": "lab-4",
        "title": "Forensique de Fichiers",
        "description": "Analyser un fichier suspect pour extraire des métadonnées",
        "category": "forensics",
        "difficulty": "advanced",
        "estimated_time": 90,
        "learning_objectives": ["Extraire métadonnées", "Analyser les strings"],
        "tools_required": ["ExifTool", "Strings", "Binwalk"]
    },
    {
        "id": "lab-5",
        "title": "Configuration Sécurisée SSH",
        "description": "Sécuriser un serveur SSH contre les attaques par force brute",
        "category": "system_security",
        "difficulty": "beginner",
        "estimated_time": 40,
        "learning_objectives": ["Clés SSH", "fail2ban", "sécurité"],
        "tools_required": ["Serveur Linux", "Client SSH", "fail2ban"]
    }
]

# Endpoints
@app.get("/")
async def root():
    return {"message": "Cyber Security API - Running (Simple Mode)"}

@app.get("/api/status", response_model=StatusResponse)
async def get_status():
    """Statut du backend simplifié"""
    return StatusResponse(
        status="healthy",
        database_resources=TEST_RESOURCES,
        claude_available=True,
        categories=CATEGORIES,
        available_models=AVAILABLE_MODELS,
        current_model=AVAILABLE_MODELS[0]  # Claude par défaut
    )

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chat simplifié avec réponses basiques"""
    message = request.message.lower()
    
    # Réponses simples basées sur les mots-clés
    if "sql" in message or "injection" in message:
        response = "L'injection SQL est une vulnérabilité critique où des requêtes SQL malveillantes sont injectées via les entrées utilisateur. Pour vous protéger : utilisez des requêtes préparées, validez toutes les entrées et appliquez le principe du moindre privilège."
        sources = ["https://owasp.org/www-community/attacks/SQL_Injection"]
    elif "network" in message or "wireshark" in message:
        response = "L'analyse réseau avec Wireshark permet de capturer et analyser le trafic pour détecter des anomalies. Les indicateurs de compromis incluent des connexions inhabituelles, des volumes de trafic anormaux et des protocoles non standards."
        sources = ["https://www.wireshark.org/docs/"]
    elif "vulnerability" in message or "scan" in message:
        response = "Le scanning de vulnérabilités avec des outils comme Nikto aide à identifier les failles de sécurité. Priorisez les vulnérabilités critiques (CVSS > 7.0) et appliquez les correctifs rapidement."
        sources = ["https://github.com/sullo/nikto"]
    elif "forensics" in message or "metadata" in message:
        response = "L'analyse forensique examine les métadonnées et les artefacts numériques pour reconstruire des événements. Utilisez ExifTool pour les métadonnées, strings pour le texte et binwalk pour les fichiers embarqués."
        sources = ["https://exiftool.org/"]
    else:
        response = "Je suis votre assistant cybersécurité. Je peux vous aider avec : les injections SQL, l'analyse réseau, le scanning de vulnérabilités, la forensique numérique, et la configuration sécurisée des systèmes. Soyez plus spécifique dans votre question."
        sources = []
    
    return ChatResponse(
        response=response,
        sources=sources,
        category=request.category
    )

@app.get("/api/models")
async def get_models():
    """Liste des modèles IA disponibles"""
    return {
        "available_models": AVAILABLE_MODELS,
        "current_model": AVAILABLE_MODELS[0]
    }

@app.post("/api/models/switch")
async def switch_model(model_key: str):
    """Changer de modèle IA (simulation)"""
    for model in AVAILABLE_MODELS:
        if model["key"] == model_key:
            # Mettre à jour le modèle actuel
            for m in AVAILABLE_MODELS:
                m["is_current"] = False
            model["is_current"] = True
            return {
                "message": f"Modèle changé avec succès vers {model['name']}",
                "current_model": model
            }
    
    raise HTTPException(status_code=400, detail="Modèle non disponible")

@app.get("/api/labs")
async def get_labs(category: str = None, difficulty: str = None):
    """Liste des laboratoires disponibles"""
    labs = PREDEFINED_LABS
    
    if category:
        labs = [lab for lab in labs if lab["category"] == category]
    
    if difficulty:
        labs = [lab for lab in labs if lab["difficulty"] == difficulty]
    
    return {"labs": labs}

@app.get("/api/labs/{lab_id}")
async def get_lab(lab_id: str):
    """Détails d'un laboratoire"""
    for lab in PREDEFINED_LABS:
        if lab["id"] == lab_id:
            return lab
    
    raise HTTPException(status_code=404, detail="Laboratoire non trouvé")

@app.get("/api/categories")
async def get_categories():
    """Catégories disponibles"""
    return {"categories": CATEGORIES}

if __name__ == "__main__":
    print("🚀 Démarrage du backend simplifié...")
    print("📊 Mode: Test sans dépendances complexes")
    print("🌐 URL: http://localhost:8000")
    print("📖 Documentation: http://localhost:8000/docs")
    
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
