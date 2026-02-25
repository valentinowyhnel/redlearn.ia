#!/usr/bin/env python3
import requests
import json

def test_llama_server():
    """Test le serveur Llama.cpp"""
    url = "http://localhost:8001/v1/chat/completions"
    
    headers = {
        "Content-Type": "application/json",
        "Authorization": "Bearer sk-no-key-required"
    }
    
    data = {
        "model": "MiniMax-M2.5",
        "messages": [
            {
                "role": "system",
                "content": "Tu es un assistant expert en cybersécurité."
            },
            {
                "role": "user", 
                "content": "Quelles sont les meilleures pratiques de sécurité web?"
            }
        ],
        "temperature": 0.1,
        "max_tokens": 500
    }
    
    try:
        print("🧪 Test du serveur Llama.cpp...")
        response = requests.post(url, headers=headers, json=data, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Serveur fonctionnel!")
            print(f"Réponse: {result['choices'][0]['message']['content'][:200]}...")
            return True
        else:
            print(f"❌ Erreur HTTP: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Impossible de se connecter au serveur")
        print("Assurez-vous que le serveur est démarré avec start_llama_server.bat")
        return False
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

if __name__ == "__main__":
    test_llama_server()
