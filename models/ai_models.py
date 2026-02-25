import os
import requests
import json
from abc import ABC, abstractmethod
from typing import List, Dict, Optional
from dotenv import load_dotenv

load_dotenv()

class AIModel(ABC):
    """Classe abstraite pour tous les modèles IA"""
    
    def __init__(self, name: str, api_key: str = None):
        self.name = name
        self.api_key = api_key
        self.is_available = self._check_availability()
    
    @abstractmethod
    def _check_availability(self) -> bool:
        """Vérifie si le modèle est disponible"""
        pass
    
    @abstractmethod
    async def generate_response(self, prompt: str, context: str = "") -> str:
        """Génère une réponse"""
        pass
    
    @abstractmethod
    def get_model_info(self) -> Dict:
        """Retourne les informations du modèle"""
        pass

class ClaudeModel(AIModel):
    """Modèle Anthropic Claude"""
    
    def __init__(self):
        super().__init__("Claude-3-Sonnet", os.getenv("ANTHROPIC_API_KEY"))
        self.client = None
        if self.is_available:
            try:
                import anthropic
                self.client = anthropic.Anthropic(api_key=self.api_key)
            except ImportError:
                self.is_available = False
    
    def _check_availability(self) -> bool:
        return bool(self.api_key)
    
    async def generate_response(self, prompt: str, context: str = "") -> str:
        if not self.client:
            return "❌ Claude API non disponible"
        
        try:
            response = self.client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=1000,
                temperature=0.1,
                system="Tu es un assistant expert en cybersécurité.",
                messages=[
                    {
                        "role": "user", 
                        "content": f"{prompt}\n\nContexte: {context}"
                    }
                ]
            )
            return response.content[0].text
        except Exception as e:
            return f"❌ Erreur Claude: {str(e)}"
    
    def get_model_info(self) -> Dict:
        return {
            "name": self.name,
            "provider": "Anthropic",
            "type": "General Purpose",
            "strengths": ["Raisonnement", "Analyse", "Explication"],
            "max_tokens": 4096,
            "cost_per_token": "low"
        }

class GLMModel(AIModel):
    """Modèle GLM-5 de Zhipu AI"""
    
    def __init__(self):
        super().__init__("GLM-5", os.getenv("GLM_API_KEY"))
        self.base_url = "https://open.bigmodel.cn/api/paas/v4/chat/completions"
    
    def _check_availability(self) -> bool:
        return bool(self.api_key)
    
    async def generate_response(self, prompt: str, context: str = "") -> str:
        if not self.is_available:
            return "❌ GLM-5 API non configurée"
        
        try:
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            }
            
            data = {
                "model": "glm-5",
                "messages": [
                    {
                        "role": "system",
                        "content": "Tu es un assistant expert en cybersécurité."
                    },
                    {
                        "role": "user",
                        "content": f"{prompt}\n\nContexte: {context}"
                    }
                ],
                "max_tokens": 1000,
                "temperature": 0.1
            }
            
            response = requests.post(self.base_url, headers=headers, json=data, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                return result["choices"][0]["message"]["content"]
            else:
                return f"❌ Erreur GLM-5: {response.status_code}"
                
        except Exception as e:
            return f"❌ Erreur GLM-5: {str(e)}"
    
    def get_model_info(self) -> Dict:
        return {
            "name": self.name,
            "provider": "Zhipu AI",
            "type": "Multimodal",
            "strengths": ["Vision", "Code", "Raisonnement"],
            "max_tokens": 8192,
            "cost_per_token": "medium"
        }

class OllamaModel(AIModel):
    """Modèle Ollama (local)"""
    
    def __init__(self, model_name: str = "llama2"):
        super().__init__(f"Ollama-{model_name}", None)
        self.model_name = model_name
        self.base_url = os.getenv("OLLAMA_URL", "http://localhost:11434")
    
    def _check_availability(self) -> bool:
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=5)
            if response.status_code == 200:
                models = response.json().get("models", [])
                return any(model["name"].startswith(self.model_name) for model in models)
            return False
        except:
            return False
    
    async def generate_response(self, prompt: str, context: str = "") -> str:
        if not self.is_available:
            return "❌ Ollama non disponible"
        
        try:
            data = {
                "model": self.model_name,
                "prompt": f"Tu es un assistant expert en cybersécurité.\n\n{prompt}\n\nContexte: {context}",
                "stream": False,
                "options": {
                    "temperature": 0.1,
                    "num_predict": 1000
                }
            }
            
            response = requests.post(f"{self.base_url}/api/generate", json=data, timeout=60)
            
            if response.status_code == 200:
                result = response.json()
                return result.get("response", "❌ Pas de réponse")
            else:
                return f"❌ Erreur Ollama: {response.status_code}"
                
        except Exception as e:
            return f"❌ Erreur Ollama: {str(e)}"
    
    def get_model_info(self) -> Dict:
        return {
            "name": self.name,
            "provider": "Ollama (Local)",
            "type": "Open Source",
            "strengths": ["Privacy", "Customization", "Free"],
            "max_tokens": 4096,
            "cost_per_token": "free"
        }

class MiniMaxModel(AIModel):
    """Modèle MiniMax-2.5"""
    
    def __init__(self):
        super().__init__("MiniMax-2.5", os.getenv("MINIMAX_API_KEY"))
        self.base_url = "https://api.minimax.chat/v1/text/chatcompletion_pro"
    
    def _check_availability(self) -> bool:
        return bool(self.api_key)
    
    async def generate_response(self, prompt: str, context: str = "") -> str:
        if not self.is_available:
            return "❌ MiniMax API non configurée"
        
        try:
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            }
            
            data = {
                "model": "abab6.5-chat",
                "messages": [
                    {
                        "role": "system",
                        "content": "Tu es un assistant expert en cybersécurité."
                    },
                    {
                        "role": "user",
                        "content": f"{prompt}\n\nContexte: {context}"
                    }
                ],
                "max_tokens": 1000,
                "temperature": 0.1
            }
            
            response = requests.post(self.base_url, headers=headers, json=data, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                return result["choices"][0]["message"]["content"]
            else:
                return f"❌ Erreur MiniMax: {response.status_code}"
                
        except Exception as e:
            return f"❌ Erreur MiniMax: {str(e)}"
    
    def get_model_info(self) -> Dict:
        return {
            "name": self.name,
            "provider": "MiniMax",
            "type": "Chat",
            "strengths": ["Speed", "Cost-effective", "Chinese support"],
            "max_tokens": 4096,
            "cost_per_token": "very_low"
        }

class ModelManager:
    """Gestionnaire des modèles IA"""
    
    def __init__(self):
        self.models = {}
        self.current_model = None
        self._initialize_models()
    
    def _initialize_models(self):
        """Initialise tous les modèles disponibles"""
        
        # Claude
        claude = ClaudeModel()
        self.models["claude"] = claude
        if claude.is_available and not self.current_model:
            self.current_model = claude
        
        # GLM-5
        glm = GLMModel()
        self.models["glm"] = glm
        if glm.is_available and not self.current_model:
            self.current_model = glm
        
        # Ollama (essayer plusieurs modèles)
        ollama_models = ["llama2", "codellama", "mistral", "vicuna"]
        for model_name in ollama_models:
            ollama = OllamaModel(model_name)
            if ollama.is_available:
                self.models[f"ollama_{model_name}"] = ollama
                if not self.current_model:
                    self.current_model = ollama
                break
        
        # MiniMax
        minimax = MiniMaxModel()
        self.models["minimax"] = minimax
        if minimax.is_available and not self.current_model:
            self.current_model = minimax
        
        # Llama.cpp (local)
        llama_cpp = LlamaCppModel()
        self.models["llama_cpp"] = llama_cpp
        if llama_cpp.is_available and not self.current_model:
            self.current_model = llama_cpp
    
    def get_available_models(self) -> List[Dict]:
        """Retourne la liste des modèles disponibles"""
        available = []
        for key, model in self.models.items():
            if model.is_available:
                info = model.get_model_info()
                info["key"] = key
                info["is_current"] = (model == self.current_model)
                available.append(info)
        return available
    
    def set_current_model(self, model_key: str) -> bool:
        """Définit le modèle actuel"""
        if model_key in self.models and self.models[model_key].is_available:
            self.current_model = self.models[model_key]
            return True
        return False
    
    async def generate_response(self, prompt: str, context: str = "") -> str:
        """Génère une réponse avec le modèle actuel"""
        if not self.current_model:
            return "❌ Aucun modèle IA disponible"
        
        return await self.current_model.generate_response(prompt, context)
    
    def get_current_model_info(self) -> Optional[Dict]:
        """Retourne les informations du modèle actuel"""
        if self.current_model:
            info = self.current_model.get_model_info()
            info["is_current"] = True
            return info
        return None

from .llama_model import LlamaCppModel

# Instance globale
model_manager = ModelManager()
