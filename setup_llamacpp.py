#!/usr/bin/env python3
"""
Script d'installation et configuration pour Llama.cpp avec MiniMax-M2.5
"""

import os
import subprocess
import sys
from pathlib import Path

def check_dependencies():
    """Vérifie les dépendances nécessaires"""
    print("🔍 Vérification des dépendances...")
    
    # Vérifier Python
    python_version = sys.version_info
    if python_version.major < 3 or (python_version.major == 3 and python_version.minor < 8):
        print("❌ Python 3.8+ requis")
        return False
    
    print(f"✅ Python {python_version.major}.{python_version.minor}.{python_version.micro}")
    
    # Vérifier pip
    try:
        import pip
        print("✅ Pip disponible")
    except ImportError:
        print("❌ Pip non disponible")
        return False
    
    return True

def install_python_packages():
    """Installe les packages Python nécessaires"""
    print("\n📦 Installation des packages Python...")
    
    packages = [
        "huggingface_hub",
        "hf_transfer", 
        "requests",
        "openai"
    ]
    
    for package in packages:
        try:
            print(f"Installation de {package}...")
            subprocess.check_call([sys.executable, "-m", "pip", "install", package])
            print(f"✅ {package} installé")
        except subprocess.CalledProcessError:
            print(f"❌ Erreur lors de l'installation de {package}")
            return False
    
    return True

def download_minimax_model():
    """Télécharge le modèle MiniMax-M2.5"""
    print("\n🦙 Téléchargement du modèle MiniMax-M2.5...")
    
    try:
        from huggingface_hub import hf_hub_download
        import os
        
        # Créer le dossier pour le modèle
        model_dir = Path("models/MiniMax-M2.5-GGUF")
        model_dir.mkdir(parents=True, exist_ok=True)
        
        # Télécharger le modèle quantifié 4-bit
        print("Téléchargement de MiniMax-M2.5-UD-Q3_K_XL...")
        model_file = hf_hub_download(
            repo_id="unsloth/MiniMax-M2.5-GGUF",
            filename="UD-Q3_K_XL/MiniMax-M2.5-UD-Q3_K_XL-00001-of-00004.gguf",
            local_dir=model_dir,
            local_dir_use_symlinks=False
        )
        
        print(f"✅ Modèle téléchargé: {model_file}")
        return str(model_file)
        
    except Exception as e:
        print(f"❌ Erreur lors du téléchargement: {e}")
        return None

def create_llamacpp_bat():
    """Crée un fichier batch pour démarrer llama-server"""
    
    bat_content = """@echo off
echo Démarrage du serveur Llama.cpp avec MiniMax-M2.5...
echo.

REM Vérifier si le modèle existe
if not exist "models\\MiniMax-M2.5-GGUF\\UD-Q3_K_XL\\MiniMax-M2.5-UD-Q3_K_XL-00001-of-00004.gguf" (
    echo ❌ Modèle non trouvé. Veuillez d'abord exécuter python setup_llamacpp.py
    pause
    exit /b 1
)

REM Vérifier si llama-server.exe existe
if not exist "llama-server.exe" (
    echo ❌ llama-server.exe non trouvé.
    echo Veuillez télécharger les binaires Llama.cpp depuis:
    echo https://github.com/ggml-org/llama.cpp/releases
    pause
    exit /b 1
)

echo 🚀 Démarrage du serveur sur http://localhost:8001
echo Appuyez sur Ctrl+C pour arrêter
echo.

llama-server.exe ^
    --model "models\\MiniMax-M2.5-GGUF\\UD-Q3_K_XL\\MiniMax-M2.5-UD-Q3_K_XL-00001-of-00004.gguf" ^
    --alias "MiniMax-M2.5" ^
    --host 0.0.0.0 ^
    --port 8001 ^
    --ctx-size 16384 ^
    --temp 1.0 ^
    --top-p 0.95 ^
    --top-k 40 ^
    --n-gpu-layers 0 ^
    --threads 4

pause
"""
    
    with open("start_llama_server.bat", "w", encoding="utf-8") as f:
        f.write(bat_content)
    
    print("✅ Fichier start_llama_server.bat créé")

def create_test_script():
    """Crée un script de test pour le serveur"""
    
    test_content = """#!/usr/bin/env python3
import requests
import json

def test_llama_server():
    \"\"\"Test le serveur Llama.cpp\"\"\"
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
"""
    
    with open("test_llama_server.py", "w", encoding="utf-8") as f:
        f.write(test_content)
    
    print("✅ Script de test test_llama_server.py créé")

def main():
    """Fonction principale"""
    print("🔧 Configuration de Llama.cpp pour Cyber Security Dashboard")
    print("=" * 60)
    
    # Vérifier les dépendances
    if not check_dependencies():
        print("\n❌ Veuillez installer les dépendances manquantes")
        return
    
    # Installer les packages Python
    if not install_python_packages():
        print("\n❌ Erreur lors de l'installation des packages")
        return
    
    # Télécharger le modèle
    model_path = download_minimax_model()
    if not model_path:
        print("\n❌ Erreur lors du téléchargement du modèle")
        return
    
    # Créer les scripts
    create_llamacpp_bat()
    create_test_script()
    
    print("\n" + "=" * 60)
    print("🎉 Configuration terminée!")
    print("\n📋 Prochaines étapes:")
    print("1. Téléchargez llama-server.exe depuis:")
    print("   https://github.com/ggml-org/llama.cpp/releases")
    print("2. Placez llama-server.exe dans ce dossier")
    print("3. Exécutez: start_llama_server.bat")
    print("4. Testez avec: python test_llama_server.py")
    print("5. Le modèle sera disponible dans l'interface web!")
    print("\n🌐 Serveur: http://localhost:8001")
    print("🔧 Interface: http://localhost:3000")

if __name__ == "__main__":
    main()
