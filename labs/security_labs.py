import json
import sqlite3
from datetime import datetime
from typing import Dict, List, Optional, Tuple
from enum import Enum
import uuid

class DifficultyLevel(Enum):
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"
    EXPERT = "expert"

class LabCategory(Enum):
    WEB_SECURITY = "web_security"
    NETWORK_SECURITY = "network_security"
    CRYPTOGRAPHY = "cryptography"
    FORENSICS = "forensics"
    REVERSE_ENGINEERING = "reverse_engineering"
    MOBILE_SECURITY = "mobile_security"
    CLOUD_SECURITY = "cloud_security"
    IOT_SECURITY = "iot_security"

class SecurityLab:
    """Classe pour représenter un laboratoire de sécurité"""
    
    def __init__(self, 
                 title: str,
                 description: str,
                 category: LabCategory,
                 difficulty: DifficultyLevel,
                 learning_objectives: List[str],
                 prerequisites: List[str],
                 estimated_time: int,  # en minutes
                 tools_required: List[str],
                 steps: List[Dict],
                 hints: List[str],
                 solution: str,
                 references: List[str]):
        
        self.id = str(uuid.uuid4())
        self.title = title
        self.description = description
        self.category = category
        self.difficulty = difficulty
        self.learning_objectives = learning_objectives
        self.prerequisites = prerequisites
        self.estimated_time = estimated_time
        self.tools_required = tools_required
        self.steps = steps
        self.hints = hints
        self.solution = solution
        self.references = references
        self.created_at = datetime.now().isoformat()
        self.user_progress = {}

class LabGenerator:
    """Générateur de laboratoires de sécurité adaptatifs"""
    
    def __init__(self, model_manager):
        self.model_manager = model_manager
        self.db_path = "./security_labs.db"
        self._init_database()
    
    def _init_database(self):
        """Initialise la base de données des labs"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS labs (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                category TEXT NOT NULL,
                difficulty TEXT NOT NULL,
                learning_objectives TEXT,
                prerequisites TEXT,
                estimated_time INTEGER,
                tools_required TEXT,
                steps TEXT,
                hints TEXT,
                solution TEXT,
                references TEXT,
                created_at TEXT,
                user_progress TEXT
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_profiles (
                user_id TEXT PRIMARY KEY,
                skill_level TEXT,
                completed_labs TEXT,
                current_focus TEXT,
                preferred_categories TEXT,
                created_at TEXT,
                updated_at TEXT
            )
        ''')
        
        conn.commit()
        conn.close()
    
    async def generate_lab(self, 
                          topic: str,
                          user_skill_level: DifficultyLevel,
                          preferred_category: Optional[LabCategory] = None,
                          custom_requirements: Optional[str] = None) -> SecurityLab:
        """Génère un laboratoire personnalisé"""
        
        # Construire le prompt pour le modèle IA
        prompt = self._build_lab_prompt(topic, user_skill_level, preferred_category, custom_requirements)
        
        # Obtenir la réponse du modèle actuel
        response = await self.model_manager.generate_response(prompt)
        
        # Parser la réponse et créer le lab
        lab = self._parse_lab_response(response, topic, user_skill_level, preferred_category)
        
        # Sauvegarder le lab
        self._save_lab(lab)
        
        return lab
    
    def _build_lab_prompt(self, 
                         topic: str,
                         skill_level: DifficultyLevel,
                         category: Optional[LabCategory],
                         custom_requirements: Optional[str]) -> str:
        
        prompt = f"""
Génère un laboratoire de sécurité complet sur le thème : "{topic}"

Niveau de l'utilisateur : {skill_level.value}
Catégorie : {category.value if category else 'libre'}
Requirements spécifiques : {custom_requirements or 'Aucun'}

Crée un laboratoire STRUCTURÉ au format JSON avec les sections suivantes :

1. title: Titre accrocheur
2. description: Description claire du scénario
3. category: {', '.join([c.value for c in LabCategory])}
4. difficulty: {skill_level.value}
5. learning_objectives: Liste des objectifs d'apprentissage
6. prerequisites: Compétences requises
7. estimated_time: Temps estimé en minutes
8. tools_required: Outils nécessaires
9. steps: Étapes détaillées (chaque étape avec "step", "description", "commands", "expected_output")
10. hints: Indices progressifs (3 indices)
11. solution: Solution complète et détaillée
12. references: Ressources d'apprentissage

IMPORTANT :
- Adapte la complexité au niveau {skill_level.value}
- Sois précis et pratique
- Inclut des commandes réelles
- Fournis des explications claires
- Respecte le contexte de cybersécurité
"""

        return prompt
    
    def _parse_lab_response(self, response: str, topic: str, skill_level: DifficultyLevel, category: Optional[LabCategory]) -> SecurityLab:
        """Parse la réponse du modèle et crée un objet SecurityLab"""
        
        try:
            # Essayer de parser comme JSON
            if response.strip().startswith('{'):
                data = json.loads(response)
            else:
                # Extraire le JSON de la réponse
                start = response.find('{')
                end = response.rfind('}') + 1
                if start != -1 and end != 0:
                    data = json.loads(response[start:end])
                else:
                    raise ValueError("Pas de JSON trouvé")
            
            return SecurityLab(
                title=data.get('title', f'Lab: {topic}'),
                description=data.get('description', f'Laboratoire sur {topic}'),
                category=LabCategory(data.get('category', 'web_security')),
                difficulty=DifficultyLevel(data.get('difficulty', skill_level.value)),
                learning_objectives=data.get('learning_objectives', []),
                prerequisites=data.get('prerequisites', []),
                estimated_time=data.get('estimated_time', 60),
                tools_required=data.get('tools_required', []),
                steps=data.get('steps', []),
                hints=data.get('hints', []),
                solution=data.get('solution', 'Solution à détailler'),
                references=data.get('references', [])
            )
            
        except Exception as e:
            # Fallback en cas d'erreur de parsing
            return self._create_fallback_lab(topic, skill_level, category)
    
    def _create_fallback_lab(self, topic: str, skill_level: DifficultyLevel, category: Optional[LabCategory]) -> SecurityLab:
        """Crée un lab de base en cas d'erreur"""
        
        return SecurityLab(
            title=f"Laboratoire {topic}",
            description=f"Exploration des concepts de sécurité liés à {topic}",
            category=category or LabCategory.WEB_SECURITY,
            difficulty=skill_level,
            learning_objectives=[f"Comprendre les bases de {topic}"],
            prerequisites=[f"Notions de sécurité de base"],
            estimated_time=45,
            tools_required=["Terminal", "Navigateur web"],
            steps=[
                {
                    "step": 1,
                    "description": "Recherche d'informations",
                    "commands": ["echo 'Recherche sur {topic}'"],
                    "expected_output": "Informations de base"
                }
            ],
            hints=["Commence par les concepts fondamentaux"],
            solution="Solution détaillée à développer",
            references=["https://owasp.org/"]
        )
    
    def _save_lab(self, lab: SecurityLab):
        """Sauvegarde le laboratoire dans la base de données"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT OR REPLACE INTO labs 
            (id, title, description, category, difficulty, learning_objectives,
             prerequisites, estimated_time, tools_required, steps, hints,
             solution, references, created_at, user_progress)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            lab.id,
            lab.title,
            lab.description,
            lab.category.value,
            lab.difficulty.value,
            json.dumps(lab.learning_objectives),
            json.dumps(lab.prerequisites),
            lab.estimated_time,
            json.dumps(lab.tools_required),
            json.dumps(lab.steps),
            json.dumps(lab.hints),
            lab.solution,
            json.dumps(lab.references),
            lab.created_at,
            json.dumps(lab.user_progress)
        ))
        
        conn.commit()
        conn.close()
    
    def get_lab(self, lab_id: str) -> Optional[SecurityLab]:
        """Récupère un laboratoire par ID"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM labs WHERE id = ?', (lab_id,))
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return self._row_to_lab(row)
        return None
    
    def get_labs_by_category(self, category: LabCategory, difficulty: Optional[DifficultyLevel] = None) -> List[SecurityLab]:
        """Récupère les laboratoires par catégorie et difficulté"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        if difficulty:
            cursor.execute('SELECT * FROM labs WHERE category = ? AND difficulty = ?', 
                         (category.value, difficulty.value))
        else:
            cursor.execute('SELECT * FROM labs WHERE category = ?', (category.value,))
        
        rows = cursor.fetchall()
        conn.close()
        
        return [self._row_to_lab(row) for row in rows]
    
    def _row_to_lab(self, row) -> SecurityLab:
        """Convertit une ligne de base de données en objet SecurityLab"""
        lab = SecurityLab(
            title=row[1],
            description=row[2],
            category=LabCategory(row[3]),
            difficulty=DifficultyLevel(row[4]),
            learning_objectives=json.loads(row[5]) if row[5] else [],
            prerequisites=json.loads(row[6]) if row[6] else [],
            estimated_time=row[7],
            tools_required=json.loads(row[8]) if row[8] else [],
            steps=json.loads(row[9]) if row[9] else [],
            hints=json.loads(row[10]) if row[10] else [],
            solution=row[11],
            references=json.loads(row[12]) if row[12] else []
        )
        lab.id = row[0]
        lab.created_at = row[13]
        lab.user_progress = json.loads(row[14]) if row[14] else {}
        return lab
    
    def get_predefined_labs(self) -> List[SecurityLab]:
        """Retourne quelques laboratoires prédéfinis"""
        return [
            SecurityLab(
                title="Injection SQL Basique",
                description="Apprendre à identifier et exploiter les vulnérabilités d'injection SQL",
                category=LabCategory.WEB_SECURITY,
                difficulty=DifficultyLevel.BEGINNER,
                learning_objectives=[
                    "Comprendre ce qu'est une injection SQL",
                    "Identifier les points d'entrée vulnérables",
                    "Exploiter une injection SQL basique"
                ],
                prerequisites=["Notions de base en SQL", "Compréhension des formulaires web"],
                estimated_time=45,
                tools_required=["Navigateur web", "Burp Suite Community"],
                steps=[
                    {
                        "step": 1,
                        "description": "Analyser le formulaire de connexion",
                        "commands": ["# Observer les paramètres POST"],
                        "expected_output": "Identification des champs username/password"
                    },
                    {
                        "step": 2,
                        "description": "Tester une injection basique",
                        "commands": ["admin' OR '1'='1"],
                        "expected_output": "Connexion réussie avec injection"
                    }
                ],
                hints=[
                    "Essayez de modifier la requête SQL avec des guillemets",
                    "Utilisez l'opérateur OR pour contourner l'authentification",
                    "Pensez à commenter le reste de la requête avec --"
                ],
                solution="L'injection ' OR '1'='1 transforme la requête en toujours vraie...",
                references=["https://owasp.org/www-community/attacks/SQL_Injection"]
            ),
            SecurityLab(
                title="Analyse de Paquets Réseau",
                description="Utiliser Wireshark pour analyser le trafic réseau",
                category=LabCategory.NETWORK_SECURITY,
                difficulty=DifficultyLevel.INTERMEDIATE,
                learning_objectives=[
                    "Maîtriser Wireshark",
                    "Identifier différents protocoles",
                    "Détecter les anomalies réseau"
                ],
                prerequisites=["Notions de base en réseaux", "TCP/IP"],
                estimated_time=60,
                tools_required=["Wireshark", "Machine virtuelle"],
                steps=[
                    {
                        "step": 1,
                        "description": "Capturer le trafic réseau",
                        "commands": ["# Démarrer Wireshark et sélectionner l'interface"],
                        "expected_output": "Capture des paquets en temps réel"
                    }
                ],
                hints=["Utilisez des filtres pour isoler le trafic intéressant"],
                solution="Analyse des paquets HTTP/HTTPS et identification des protocoles...",
                references=["https://www.wireshark.org/docs/"]
            )
        ]
