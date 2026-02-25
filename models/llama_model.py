import requests
import json
from typing import Dict, Optional
from .ai_models import AIModel

class LlamaCppModel(AIModel):
    """Modèle Llama.cpp local"""
    
    def __init__(self, model_path: str = None, server_url: str = "http://localhost:8001"):
        super().__init__("Llama.cpp-Local", None)
        self.model_path = model_path
        self.server_url = server_url
        self.is_available = self._check_availability()
    
    def _check_availability(self) -> bool:
        """Vérifie si le serveur llama.cpp est disponible"""
        try:
            response = requests.get(f"{self.server_url}/health", timeout=5)
            return response.status_code == 200
        except:
            return False
    
    async def generate_response(self, prompt: str, context: str = "") -> str:
        """Génère une réponse via le serveur llama.cpp"""
        if not self.is_available:
            return "❌ Llama.cpp server non disponible"
        
        try:
            # Construire le message pour le format OpenAI-compatible
            messages = [
                {
                    "role": "system",
                    "content": "Tu es un assistant expert en cybersécurité."
                },
                {
                    "role": "user",
                    "content": f"{prompt}\n\nContexte: {context}"
                }
            ]
            
            data = {
                "model": self.model_path or "local-model",
                "messages": messages,
                "temperature": 0.1,
                "max_tokens": 1000,
                "top_p": 0.95,
                "top_k": 40
            }
            
            response = requests.post(
                f"{self.server_url}/v1/chat/completions",
                headers={
                    "Content-Type": "application/json",
                    "Authorization": "Bearer sk-no-key-required"
                },
                json=data,
                timeout=60
            )
            
            if response.status_code == 200:
                result = response.json()
                return result["choices"][0]["message"]["content"]
            else:
                return f"❌ Erreur Llama.cpp: {response.status_code}"
                
        except Exception as e:
            return f"❌ Erreur Llama.cpp: {str(e)}"
    
    def get_model_info(self) -> Dict:
        return {
            "name": self.name,
            "provider": "Local (Llama.cpp)",
            "type": "Open Source",
            "strengths": ["Privacy", "Customization", "Free", "Offline"],
            "max_tokens": 4096,
            "cost_per_token": "free",
            "server_url": self.server_url
        }
    
    def start_server(self, model_file: str, port: int = 8001):
        """Instructions pour démarrer le serveur llama.cpp"""
        instructions = f"""
Pour démarrer le serveur Llama.cpp avec MiniMax-M2.5:

1. Téléchargez le modèle:
   hf download unsloth/MiniMax-M2.5-GGUF --include "*UD-Q3_K_XL*"

2. Démarrez le serveur:
   ./llama-server \\
     --model {model_file} \\
     --alias "MiniMax-M2.5" \\
     --host 0.0.0.0 \\
     --port {port} \\
     --ctx-size 16384 \\
     --temp 1.0 \\
     --top-p 0.95 \\
     --top-k 40

3. Le serveur sera accessible sur: http://localhost:{port}

4. Testez avec:
   curl http://localhost:{port}/v1/chat/completions \\
     -H "Content-Type: application/json" \\
     -H "Authorization: Bearer sk-no-key-required" \\
     -d '{{"model": "MiniMax-M2.5", "messages": [{{"role": "user", "content": "Hello"}}]}}'
"""
        return instructions
