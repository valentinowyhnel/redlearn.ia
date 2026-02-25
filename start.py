import subprocess
import threading
import time
import sys
import os
from pathlib import Path

def start_backend():
    """Démarre le serveur backend FastAPI."""
    print("🚀 Démarrage du backend FastAPI...")
    try:
        subprocess.run([sys.executable, "server.py"], check=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ Erreur backend: {e}")
    except KeyboardInterrupt:
        print("\n🛑 Backend arrêté")

def start_frontend():
    """Démarre le frontend React."""
    print("🎨 Démarrage du frontend React...")
    try:
        subprocess.run(["npm", "start"], check=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ Erreur frontend: {e}")
    except KeyboardInterrupt:
        print("\n🛑 Frontend arrêté")

def check_requirements():
    """Vérifie que les fichiers nécessaires existent."""
    required_files = [
        "server.py",
        "agent_claude.py",
        "cyber_resources.db",
        "package.json",
        "src/App.jsx"
    ]
    
    missing_files = []
    for file in required_files:
        if not Path(file).exists():
            missing_files.append(file)
    
    if missing_files:
        print("❌ Fichiers manquants:")
        for file in missing_files:
            print(f"   - {file}")
        return False
    
    return True

def main():
    """Point d'entrée principal."""
    print("🔒 Cyber Security Expert - Démarrage Complet")
    print("=" * 50)
    
    # Vérifier les prérequis
    if not check_requirements():
        print("\n💡 Solution: Assurez-vous que tous les fichiers sont présents")
        return
    
    # Vérifier le fichier .env
    if not Path(".env").exists():
        print("⚠️  Fichier .env non trouvé. Utilisation des valeurs par défaut.")
    
    print("✅ Prérequis vérifiés")
    print("\n🎯 Options de démarrage:")
    print("1. Backend uniquement (API)")
    print("2. Frontend uniquement (React)")
    print("3. Complet (Backend + Frontend)")
    print("4. Status du backend")
    
    try:
        choice = input("\nChoisissez une option (1-4): ").strip()
        
        if choice == "1":
            start_backend()
        elif choice == "2":
            start_frontend()
        elif choice == "3":
            print("🔄 Démarrage complet...")
            
            # Démarrer le backend en arrière-plan
            backend_thread = threading.Thread(target=start_backend, daemon=True)
            backend_thread.start()
            
            # Attendre que le backend démarre
            print("⏳ Attente du démarrage du backend...")
            time.sleep(3)
            
            # Démarrer le frontend
            start_frontend()
            
        elif choice == "4":
            print("📊 Vérification du statut du backend...")
            try:
                import requests
                response = requests.get("http://localhost:8000/api/status", timeout=5)
                if response.status_code == 200:
                    data = response.json()
                    print("✅ Backend actif!")
                    print(f"   Ressources: {data['database_resources']}")
                    print(f"   Claude: {'✅' if data['claude_available'] else '❌'}")
                    print(f"   Catégories: {', '.join(data['categories'])}")
                else:
                    print(f"❌ Backend erreur: {response.status_code}")
            except requests.exceptions.RequestException:
                print("❌ Backend inaccessible. Démarrez-le avec l'option 1.")
        else:
            print("❌ Option invalide")
            
    except KeyboardInterrupt:
        print("\n👋 Au revoir!")
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    main()
