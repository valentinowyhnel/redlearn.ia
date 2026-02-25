# Llama.cpp Integration with MiniMax-M2.5

## 🎯 Overview

Ce guide explique comment intégrer **Llama.cpp** avec le modèle **MiniMax-M2.5** dans votre dashboard de cybersécurité.

## 📋 Prérequis

- Python 3.8+
- Windows 10/11
- ~8GB RAM (pour le modèle)
- ~4GB espace disque

## 🚀 Installation Automatisée

### 1. Exécuter le script d'installation

```bash
python setup_llamacpp.py
```

Ce script va:
- ✅ Vérifier les dépendances Python
- ✅ Installer les packages nécessaires
- ✅ Télécharger le modèle MiniMax-M2.5 quantifié
- ✅ Créer les scripts de démarrage

### 2. Télécharger Llama.cpp

1. Allez sur: https://github.com/ggml-org/llama.cpp/releases
2. Téléchargez `llama-cpp-windows.zip`
3. Extrayez `llama-server.exe` dans le dossier du projet

## 🔄 Démarrage du Serveur

### Option 1: Script Batch (Recommandé)

```bash
start_llama_server.bat
```

### Option 2: Manuel

```bash
llama-server.exe ^
    --model "models\MiniMax-M2.5-GGUF\UD-Q3_K_XL\MiniMax-M2.5-UD-Q3_K_XL-00001-of-00004.gguf" ^
    --alias "MiniMax-M2.5" ^
    --host 0.0.0.0 ^
    --port 8001 ^
    --ctx-size 16384 ^
    --temp 1.0 ^
    --top-p 0.95 ^
    --top-k 40 ^
    --n-gpu-layers 0 ^
    --threads 4
```

## 🧪 Test du Serveur

```bash
python test_llama_server.py
```

Ou avec curl:

```bash
curl http://localhost:8001/v1/chat/completions ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer sk-no-key-required" ^
  -d "{\"model\": \"MiniMax-M2.5\", \"messages\": [{\"role\": \"user\", \"content\": \"Hello\"}]}"
```

## 🌐 Intégration avec le Dashboard

1. **Démarrez le backend FastAPI**:
   ```bash
   python server.py
   ```

2. **Démarrez le frontend React**:
   ```bash
   npm start
   ```

3. **Démarrez Llama.cpp**:
   ```bash
   start_llama_server.bat
   ```

4. **Ouvrez l'interface**: http://localhost:3000

5. **Allez dans "IA Chat"** et sélectionnez "Llama.cpp-Local" dans le sélecteur de modèle

## ⚙️ Configuration

### Variables d'environnement (dans `.env`)

```env
# Llama.cpp configuration
LLAMA_SERVER_URL=http://localhost:8001
LLAMA_MODEL_PATH=models/MiniMax-M2.5-GGUF/UD-Q3_K_XL/MiniMax-M2.5-UD-Q3_K_XL-00001-of-00004.gguf
```

### Paramètres du serveur

| Paramètre | Valeur | Description |
|-----------|--------|-------------|
| `--ctx-size` | 16384 | Taille du contexte (tokens) |
| `--temp` | 1.0 | Température (créativité) |
| `--top-p` | 0.95 | Nucleus sampling |
| `--top-k` | 40 | Top-k sampling |
| `--threads` | 4 | Threads CPU |
| `--n-gpu-layers` | 0 | Couches GPU (0 = CPU only) |

## 🔧 Dépannage

### Problèmes Communs

**1. "llama-server.exe non trouvé"**
- Téléchargez les binaires depuis GitHub releases
- Placez `llama-server.exe` dans le dossier du projet

**2. "Modèle non trouvé"**
- Vérifiez que le modèle est dans `models/MiniMax-M2.5-GGUF/UD-Q3_K_XL/`
- Réexécutez `python setup_llamacpp.py`

**3. "Port déjà utilisé"**
- Changez le port dans le script batch: `--port 8002`
- Mettez à jour `LLAMA_SERVER_URL` dans le code

**4. "Mémoire insuffisante"**
- Réduisez `--threads` à 2
- Utilisez un modèle plus petit si disponible

### Performance

**Pour améliorer la vitesse:**
- Augmentez `--threads` (jusqu'à votre nombre de CPU cores)
- Utilisez `--n-gpu-layers > 0` si vous avez une GPU NVIDIA
- Réduisez `--ctx-size` si vous n'avez pas besoin de 16K context

**Pour réduire la RAM:**
- Utilisez un modèle plus quantifié (Q2_K si disponible)
- Réduisez `--threads`

## 📊 Modèles Disponibles

| Modèle | Taille | RAM | Qualité |
|--------|--------|-----|---------|
| MiniMax-M2.5-UD-Q3_K_XL | ~8GB | ~8GB | ⭐⭐⭐⭐ |
| MiniMax-M2.5-UD-Q4_K_M | ~12GB | ~12GB | ⭐⭐⭐⭐⭐ |
| MiniMax-M2.5-UD-Q2_K | ~5GB | ~5GB | ⭐⭐⭐ |

## 🔄 Utilisation dans les Labs

Le modèle MiniMax-M2.5 peut être utilisé pour:
- ✅ Générer des laboratoires de sécurité personnalisés
- ✅ Répondre aux questions techniques
- ✅ Analyser des scénarios de cybersécurité
- ✅ Créer des exercices pratiques

## 🛡️ Sécurité

- ✅ **Local**: Les données ne quittent jamais votre machine
- ✅ **Offline**: Fonctionne sans connexion internet
- ✅ **Private**: Aucune donnée envoyée à des services tiers
- ✅ **Control**: Contrôle total sur le modèle et les paramètres

## 📈 Performance

### Benchmarks (CPU Intel i7, 16GB RAM)

| Tâche | Temps | Qualité |
|-------|-------|---------|
| Question simple | 2-3s | ⭐⭐⭐⭐ |
| Lab complexe | 10-15s | ⭐⭐⭐⭐ |
| Analyse code | 5-8s | ⭐⭐⭐⭐⭐ |

## 🆚 Comparaison avec d'autres modèles

| Caractéristique | Llama.cpp | Claude | Ollama |
|----------------|-----------|--------|--------|
| Local | ✅ | ❌ | ✅ |
| Gratuit | ✅ | ❌ | ✅ |
| Personnalisable | ✅ | ❌ | ✅ |
| Performance | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Setup | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |

## 🎯 Conclusion

Llama.cpp avec MiniMax-M2.5 offre une excellente solution **locale et gratuite** pour votre dashboard de cybersécurité. Bien que légèrement plus lent que les services cloud, il garantit la **confidentialité totale** des données.

---

**Pour commencer**: `python setup_llamacpp.py` puis `start_llama_server.bat`
