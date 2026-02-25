import streamlit as st
import os
from dotenv import load_dotenv
import pandas as pd

load_dotenv()

# Configuration de la page
st.set_page_config(
    page_title="🔒 Cyber Security Expert Agent",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Style CSS personnalisé
st.markdown("""
<style>
    .main-header {
        font-size: 2.5rem;
        font-weight: bold;
        background: linear-gradient(90deg, #00d4ff, #8b5cf6);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        text-align: center;
        margin-bottom: 2rem;
    }
    .chat-message {
        padding: 1rem;
        border-radius: 0.5rem;
        margin-bottom: 1rem;
        border-left: 4px solid;
    }
    .user-message {
        background-color: #1a1a2e;
        border-left-color: #8b5cf6;
    }
    .ai-message {
        background-color: #0a0a0f;
        border-left-color: #00d4ff;
    }
    .source-badge {
        display: inline-block;
        background-color: #00d4ff;
        color: #0a0a0f;
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
        font-size: 0.75rem;
        font-weight: bold;
        margin-right: 0.5rem;
    }
    .category-badge {
        display: inline-block;
        background-color: #8b5cf6;
        color: white;
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
        font-size: 0.75rem;
        margin-right: 0.5rem;
    }
    .warning-box {
        background-color: #ff6b6b;
        color: white;
        padding: 1rem;
        border-radius: 0.5rem;
        margin: 1rem 0;
    }
    .info-box {
        background-color: #4ecdc4;
        color: white;
        padding: 1rem;
        border-radius: 0.5rem;
        margin: 1rem 0;
    }
</style>
""", unsafe_allow_html=True)

# Titre principal
st.markdown('<div class="main-header">🔒 Cyber Security Expert Agent</div>', unsafe_allow_html=True)

# Description
st.markdown("""
<div style='text-align: center; color: #666; margin-bottom: 2rem;'>
Assistant IA expert en cybersécurité avec accès à 1000+ ressources spécialisées<br>
Bug Bounty • Sécurité Cloud/API • Sécurité LLM • Red Teaming • Veille Technologique
</div>
""", unsafe_allow_html=True)

# Sidebar
with st.sidebar:
    st.header("🛠️ Configuration")
    
    # Vérification des clés API
    openai_key = os.getenv("OPENAI_API_KEY")
    bright_key = os.getenv("BRIGHT_DATA_API_KEY")
    
    if not openai_key:
        st.error("⚠️ OPENAI_API_KEY non configurée")
        st.info("Ajoutez votre clé dans le fichier .env")
    else:
        st.success("✅ OPENAI_API_KEY configurée")
    
    if not bright_key:
        st.warning("⚠️ BRIGHT_DATA_API_KEY non configurée")
    else:
        st.success("✅ BRIGHT_DATA_API_KEY configurée")
    
    # Statistiques
    st.header("📊 Statistiques")
    
    # Compter les sources
    try:
        df = pd.read_csv('sources.csv')
        st.metric("Sources configurées", len(df))
        
        # Répartition par catégorie
        category_counts = df['category'].value_counts()
        st.subheader("Répartition par catégorie")
        for cat, count in category_counts.items():
            st.write(f"• {cat}: {count}")
    except FileNotFoundError:
        st.warning("Fichier sources.csv non trouvé")
    
    # Actions
    st.header("🚀 Actions")
    
    if st.button("📥 Lancer l'ingestion", help="Lance l'ingestion de toutes les sources"):
        st.info("Pour lancer l'ingestion, exécutez dans votre terminal:")
        st.code("python ingest_all.py")
    
    if st.button("🔄 Mettre à jour les sources", help="Lance la mise à jour des sources"):
        st.info("Pour mettre à jour les sources, exécutez dans votre terminal:")
        st.code("python update_sources.py")
    
    if st.button("🤖 Lancer l'agent terminal", help="Lance l'agent en mode terminal"):
        st.info("Pour lancer l'agent, exécutez dans votre terminal:")
        st.code("python agent.py")

# Zone d'information principale
col1, col2 = st.columns([2, 1])

with col1:
    st.header("🎯 Fonctionnalités disponibles")
    
    st.markdown("""
    ### 🔍 Recherche Intelligente
    - **Multi-outils** par catégorie spécialisée
    - **Re-ranking** pour résultats pertinents
    - **Citations** automatiques des sources
    
    ### 📊 Catégories couvertes
    - 🔍 **Bug Bounty** - Techniques, outils et ressources
    - ☁️ **Cloud** - Sécurité AWS, Azure, GCP
    - 🤖 **LLM** - Sécurité des modèles d'IA
    - 📰 **News** - Veille cybersécurité
    - 🛠️ **Tools** - Outils de sécurité
    - 🔴 **Red Team** - Techniques offensives
    - 📚 **Tutorials** - Guides et formations
    
    ### 🔄 Mises à jour automatiques
    - **Détection** des changements de contenu
    - **Mise à jour** selon fréquence configurée
    - **Suppression** de l'ancien contenu
    """)

with col2:
    st.header("📖 Utilisation")
    
    st.markdown("""
    ### 1️⃣ Configuration
    Éditez le fichier `.env` avec vos clés API
    
    ### 2️⃣ Première ingestion
    ```bash
    python ingest_all.py
    ```
    
    ### 3️⃣ Agent interactif
    ```bash
    python agent.py
    ```
    
    ### 4️⃣ Mises à jour
    ```bash
    python update_sources.py
    ```
    """)

# Zone de questions types
st.header("💬 Questions types que vous pouvez poser")

questions = [
    {
        "category": "Bug Bounty",
        "questions": [
            "Quelles sont les dernières techniques de contournement WAF ?",
            "Donne-moi des payloads pour tester l'injection XSS",
            "Quels outils pour la reconnaissance de sous-domaines ?"
        ]
    },
    {
        "category": "Sécurité Cloud",
        "questions": [
            "Comment sécuriser une instance AWS EC2 ?",
            "Quelles sont les meilleures pratiques pour Azure AD ?",
            "Audit de sécurité Google Cloud Platform"
        ]
    },
    {
        "category": "Sécurité LLM",
        "questions": [
            "Quelles sont les vulnérabilités des LLM ?",
            "Comment protéger contre les prompt injections ?",
            "Outils pour tester la sécurité d'IA"
        ]
    },
    {
        "category": "Red Teaming",
        "questions": [
            "Explique les techniques d'Atomic Red Team",
            "Comment faire du pentest d'application web ?",
            "Méthodologie de test d'intrusion"
        ]
    },
    {
        "category": "Veille",
        "questions": [
            "Dernières vulnérabilités critiques CISA",
            "Actualités cybersécurité cette semaine",
            "Nouveaux outils de sécurité"
        ]
    }
]

for cat_data in questions:
    with st.expander(f"📂 {cat_data['category']}"):
        for q in cat_data['questions']:
            st.write(f"• {q}")

# Instructions détaillées
with st.expander("📖 Guide d'installation complet"):
    st.markdown("""
    ### 📋 Prérequis
    - Python 3.8+ (évitez Python 3.14 pour le moment)
    - 8GB+ RAM recommandés
    - Clés API OpenAI et Bright Data
    
    ### 🔧 Installation
    1. **Environnement virtuel**
    ```bash
    python -m venv venv
    # Windows
    venv\\Scripts\\activate
    # Linux/Mac
    source venv/bin/activate
    ```
    
    2. **Dépendances**
    ```bash
    pip install -r requirements.txt
    ```
    
    3. **Configuration**
    ```bash
    cp .env.example .env
    # Éditer .env avec vos clés
    ```
    
    ### 🚀 Lancement
    1. **Ingestion initiale** (30-60 min)
    ```bash
    python ingest_all.py
    ```
    
    2. **Agent interactif**
    ```bash
    python agent.py
    ```
    
    3. **Mises à jour automatiques**
    ```bash
    python update_sources.py
    ```
    
    ### ⚠️ Note importante
    Python 3.14 a des problèmes de compatibilité avec certaines dépendances.
    Utilisez Python 3.8-3.13 pour une meilleure expérience.
    """)

# Footer
st.markdown("""
---
<div style='text-align: center; color: #666; font-size: 0.8rem;'>
Powered by LlamaIndex + ChromaDB + Bright Data<br>
© 2024 Cyber Security Expert Agent
</div>
""", unsafe_allow_html=True)

# Message d'état
if not openai_key:
    st.markdown("""
    <div class='warning-box'>
        <strong>⚠️ Configuration requise</strong><br>
        L'application nécessite des clés API pour fonctionner. Veuillez configurer le fichier .env.
    </div>
    """, unsafe_allow_html=True)
else:
    st.markdown("""
    <div class='info-box'>
        <strong>✅ Prêt à l'emploi!</strong><br>
        Utilisez votre terminal pour lancer l'agent et l'ingestion des données.
    </div>
    """, unsafe_allow_html=True)
