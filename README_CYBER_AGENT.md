# 🔒 Cyber Security Expert Agent

Moteur de recherche expert en cybersécurité avec 1000+ ressources spécialisées utilisant Bright Data, LlamaIndex et les LLM.

## 🎯 Objectif

Système complet capable de scraper, indexer et interroger plus de 1000 ressources fiables dans les domaines :
- 🔍 **Bug Bounty** - Techniques, outils et ressources
- ☁️ **Sécurité Cloud/API** - AWS, Azure, GCP
- 🤖 **Sécurité LLM/IA** - Vulnérabilités et protection
- 🔴 **Red Teaming** - Techniques offensives
- 📰 **Veille cybersécurité** - Actualités et menaces

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Sources      │    │   Bright Data    │    │   LlamaIndex    │
│   (1000+)     │───▶│   Scraper       │───▶│   Indexation    │
│   Web/RSS/Git  │    │   (Web Unlocker)│    │   Vectorielle   │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                        │
                       ┌──────────────────┐            │
                       │     ChromaDB     │◀───────────┘
                       │   Base Vectorielle│
                       └──────────────────┘
                                │
                       ┌──────────────────┐
                       │   Agent IA       │
                       │   (Multi-outils) │
                       └──────────────────┘
                                │
                       ┌──────────────────┐
                       │   Interface      │
                       │   Streamlit      │
                       └──────────────────┘
```

## 📋 Prérequis

### Comptes requis
- **Bright Data** (Web Unlocker activé)
- **OpenAI** (ou autre LLM)

### Configuration système
- Python 3.8+
- 8GB+ RAM (pour l'indexation)
- Espace disque: ~2GB (base de données)

## 🚀 Installation

### 1. Cloner et configurer
```bash
git clone <repository>
cd agent-cyber
```

### 2. Environnement virtuel
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

### 3. Installer les dépendances
```bash
pip install -r requirements.txt
```

### 4. Configurer les clés API
```bash
cp .env.example .env
# Éditer .env avec vos clés:
# BRIGHT_DATA_API_KEY="votre_clé"
# BRIGHT_DATA_ZONE="votre_zone"
# OPENAI_API_KEY="votre_clé_openai"
```

## 📖 Utilisation

### Première ingestion
```bash
# Ingestion de toutes les sources (prend 30-60 min)
python ingest_all.py
```

### Mode interactif (terminal)
```bash
python agent.py
```

### Interface web
```bash
streamlit run app.py
```

### Mises à jour automatiques
```bash
# Mise à jour des sources selon leur fréquence
python update_sources.py

# Planification (Linux)
crontab -e
# Ajouter: 0 2 * * * cd /path/to/agent-cyber && python update_sources.py
```

## 📁 Structure du projet

```
agent-cyber/
├── 📄 sources.csv              # Liste des 1000+ sources
├── 🤖 agent.py                 # Agent IA avec multi-outils
├── 📥 ingest_source.py         # Ingestion d'une source
├── 📥 ingest_all.py           # Ingestion de toutes les sources
├── 🔄 update_sources.py       # Mises à jour automatiques
├── 🌐 app.py                  # Interface Streamlit
├── 📊 requirements.txt        # Dépendances Python
├── 🔐 .env.example           # Configuration API
├── 📁 chroma_db/             # Base vectorielle (générée)
├── 📄 sources_meta.json       # Métadonnées des sources
└── 📖 README.md               # Documentation
```

## 🎯 Questions types

### Bug Bounty
- *"Quelles sont les dernières techniques de contournement WAF ?"*
- *"Donne-moi des payloads pour tester l'injection XSS"*  
- *"Quels outils pour la reconnaissance de sous-domaines ?"*

### Sécurité Cloud
- *"Comment sécuriser une instance AWS EC2 ?"*
- *"Quelles sont les meilleures pratiques pour Azure AD ?"*
- *"Audit de sécurité Google Cloud Platform"*  

### Sécurité LLM
- *"Quelles sont les vulnérabilités des LLM ?"*
- *"Comment protéger contre les prompt injections ?"*
- *"Outils pour tester la sécurité d'IA"*  

### Red Teaming
- *"Explique les techniques d'Atomic Red Team"*
- *"Comment faire du pentest d'application web ?"*
- *"Méthodologie de test d'intrusion"*  

### Veille
- *"Dernières vulnérabilités critiques CISA"*
- *"Actualités cybersécurité cette semaine"*
- *"Nouveaux outils de sécurité"*  

## 🔧 Configuration avancée

### Ajouter des sources
Éditez `sources.csv`:
```csv
url,category,subcategory,type,reliability,update_frequency
https://github.com/user/repo,tools,scanner,github,0.9,weekly
```

### Types de sources
- `github` - Dépôts GitHub
- `github_raw` - Fichiers bruts GitHub  
- `blog` - Blogs et articles
- `rss` - Flux RSS
- `doc` - Documentation
- `platform` - Plateformes

### Fréquences de mise à jour
- `daily` - Quotidien
- `weekly` - Hebdomadaire  
- `monthly` - Mensuel

### Fiabilité (0-1)
- `1.0` - Sources officielles (CISA, OWASP)
- `0.9` - Sources très fiables (PortSwigger, GitHub officiels)
- `0.8` - Sources fiables (blogs reconnus)
- `0.7` - Sources modérément fiables

## 📊 Statistiques

Après ingestion, le système contient:
- **1000+ sources** spécialisées
- **50,000+ chunks** de contenu
- **9 catégories** principales
- **Mises à jour** automatiques

## 🎨 Interface Web

L'interface Streamlit offre:
- 💬 **Chat interactif** avec l'agent
- 📊 **Statistiques** des sources
- 🔄 **Mises à jour** en un clic
- 📱 **Design responsive**
- 🔍 **Recherche** intelligente avec sources citées

## 🛠️ Personnalisation

### Changer de LLM
Modifiez `agent.py`:
```python
# OpenAI
llm = OpenAI(model="gpt-4o-mini")

# Ou autre LLM compatible
from llama_index.llms.anthropic import Anthropic
llm = Anthropic(model="claude-3-sonnet")
```

### Embeddings locaux
```python
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
embed_model = HuggingFaceEmbedding(model_name="BAAI/bge-small-en-v1.5")
```

## 🔒 Sécurité

- 🔐 **Clés API** jamais exposées
- 🚫 **Fichiers sensibles** dans .gitignore  
- 🛡️ **Sandboxing** des requêtes
- 📝 **Logging** des activités

## 🚀 Performance

- ⚡ **Re-ranking** pour résultats pertinents
- 🎯 **Filtrage** par catégorie
- 💾 **Cache** des embeddings
- 🔄 **Mises à jour** incrémentielles

## 📈 Monitoring

```bash
# Vérifier l'état de la base
python -c "import chromadb; print(chromadb.PersistentClient('./chroma_db').list_collections())"

# Statistiques d'ingestion  
python -c "import json; data=json.load(open('sources_meta.json')); print(f'Sources: {len(data)}')"
```

## 🤝 Contribuer

1. Fork le projet
2. Ajouter des sources pertinentes
3. Améliorer la documentation
4. Soumettre une PR

## 📄 Licence

MIT License - Voir le fichier LICENSE

## 🙏 Remerciements

- **LlamaIndex** - Framework d'indexation
- **ChromaDB** - Base vectorielle
- **Bright Data** - Web scraping
- **OpenAI** - LLM
- **Streamlit** - Interface web

---

🔒 **Cyber Security Expert Agent** - Votre assistant IA pour la cybersécurité

*Pour toute question ou support, consultez la documentation ou ouvrez une issue.*
