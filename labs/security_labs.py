import json
import sqlite3
from datetime import datetime
from typing import Dict, List, Optional, Tuple
from enum import Enum
import uuid
import threading
import os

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
    def __init__(self, 
                 title: str,
                 description: str,
                 category: LabCategory,
                 difficulty: DifficultyLevel,
                 learning_objectives: List[str],
                 prerequisites: List[str],
                 estimated_time: int,
                 tools_required: List[str],
                 steps: List[Dict],
                 hints: List[str],
                 solution: str,
                 references_list: List[str]):
        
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
        self.references = references_list
        self.created_at = datetime.now().isoformat()
        self.user_progress = {}

class SQLiteConnectionPool:
    def __init__(self, db_path: str, max_connections: int = 5):
        self.db_path = db_path
        self.max_connections = max_connections
        self.connections = []
        self._lock = threading.Lock()

    def get_connection(self):
        with self._lock:
            if self.connections:
                return self.connections.pop()
            return sqlite3.connect(self.db_path, check_same_thread=False)

    def release_connection(self, conn):
        with self._lock:
            if len(self.connections) < self.max_connections:
                self.connections.append(conn)
            else:
                conn.close()

class LabGenerator:
    def __init__(self, model_manager):
        self.model_manager = model_manager
        self.db_path = os.getenv("CYBERLAB_DB_PATH", "./security_labs.db")
        self.pool = SQLiteConnectionPool(self.db_path)
        self._init_database()
    
    def _init_database(self):
        conn = self.pool.get_connection()
        try:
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
                    references_list TEXT,
                    created_at TEXT,
                    user_progress TEXT
                )
            ''')
            conn.commit()
        finally:
            self.pool.release_connection(conn)
    
    async def generate_lab(self, topic: str, user_skill_level: DifficultyLevel,
                          preferred_category: Optional[LabCategory] = None,
                          custom_requirements: Optional[str] = None) -> SecurityLab:
        prompt = self._build_lab_prompt(topic, user_skill_level, preferred_category, custom_requirements)
        response = await self.model_manager.generate_response(prompt)
        lab = self._parse_lab_response(response, topic, user_skill_level, preferred_category)
        self._save_lab(lab)
        return lab
    
    def _build_lab_prompt(self, topic, skill_level, category, custom_requirements) -> str:
        return f"Génère un lab JSON pour {topic}, niveau {skill_level.value}"

    def _parse_lab_response(self, response: str, topic: str, skill_level: DifficultyLevel, category: Optional[LabCategory]) -> SecurityLab:
        try:
            start = response.find('{')
            end = response.rfind('}') + 1
            data = json.loads(response[start:end]) if start != -1 else {}
            return self._data_to_lab(data, topic, skill_level, category)
        except:
            return self._create_fallback_lab(topic, skill_level, category)

    def _data_to_lab(self, data, topic, skill_level, category) -> SecurityLab:
        return SecurityLab(
            title=data.get('title', f'Lab: {topic}'),
            description=data.get('description', f'Laboratoire sur {topic}'),
            category=LabCategory(data.get('category', category.value if category else 'web_security')),
            difficulty=DifficultyLevel(data.get('difficulty', skill_level.value)),
            learning_objectives=data.get('learning_objectives', []),
            prerequisites=data.get('prerequisites', []),
            estimated_time=data.get('estimated_time', 60),
            tools_required=data.get('tools_required', []),
            steps=data.get('steps', []),
            hints=data.get('hints', []),
            solution=data.get('solution', 'Solution à détailler'),
            references_list=data.get('references_list', [])
        )

    def _create_fallback_lab(self, topic, skill_level, category) -> SecurityLab:
        return self._data_to_lab({}, topic, skill_level, category)

    def _save_lab(self, lab: SecurityLab):
        conn = self.pool.get_connection()
        try:
            cursor = conn.cursor()
            cursor.execute('''
                INSERT OR REPLACE INTO labs
                (id, title, description, category, difficulty, learning_objectives,
                 prerequisites, estimated_time, tools_required, steps, hints,
                 solution, references_list, created_at, user_progress)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                lab.id, lab.title, lab.description, lab.category.value, lab.difficulty.value,
                json.dumps(lab.learning_objectives), json.dumps(lab.prerequisites),
                lab.estimated_time, json.dumps(lab.tools_required), json.dumps(lab.steps),
                json.dumps(lab.hints), lab.solution, json.dumps(lab.references),
                lab.created_at, json.dumps(lab.user_progress)
            ))
            conn.commit()
        finally:
            self.pool.release_connection(conn)

    def get_lab(self, lab_id: str) -> Optional[SecurityLab]:
        conn = self.pool.get_connection()
        try:
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM labs WHERE id = ?', (lab_id,))
            row = cursor.fetchone()
            return self._row_to_lab(row) if row else None
        finally:
            self.pool.release_connection(conn)

    def _row_to_lab(self, row) -> SecurityLab:
        def safe_json(val, default):
            try: return json.loads(val) if val else default
            except: return default

        lab = SecurityLab(
            title=row[1], description=row[2], category=LabCategory(row[3]),
            difficulty=DifficultyLevel(row[4]), learning_objectives=safe_json(row[5], []),
            prerequisites=safe_json(row[6], []), estimated_time=row[7],
            tools_required=safe_json(row[8], []), steps=safe_json(row[9], []),
            hints=safe_json(row[10], []), solution=row[11], references_list=safe_json(row[12], [])
        )
        lab.id = row[0]
        lab.created_at = row[13]
        lab.user_progress = safe_json(row[14], {})
        return lab
