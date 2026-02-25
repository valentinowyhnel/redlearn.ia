import streamlit as st
import asyncio
import os
from dotenv import load_dotenv
from agent import create_agent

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
    if not os.getenv("OPENAI_API_KEY"):
        st.error("⚠️ OPENAI_API_KEY non configurée")
        st.info("Ajoutez votre clé dans le fichier .env")
        st.stop()
    
    if not os.getenv("BRIGHT_DATA_API_KEY"):
        st.warning("⚠️ BRIGHT_DATA_API_KEY non configurée")
    
    # Statistiques
    st.header("📊 Statistiques")
    
    # Compter les sources
    try:
        import pandas as pd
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
    if st.button("🔄 Mettre à jour les sources", help="Lance la mise à jour des sources"):
        with st.spinner("Mise à jour en cours..."):
            try:
                import subprocess
                result = subprocess.run(['python', 'update_sources.py'], 
                                  capture_output=True, text=True, timeout=300)
                if result.returncode == 0:
                    st.success("✅ Mise à jour terminée!")
                    st.text(result.stdout)
                else:
                    st.error("❌ Erreur lors de la mise à jour")
                    st.text(result.stderr)
            except Exception as e:
                st.error(f"❌ Erreur: {e}")

# Zone de chat
if 'messages' not in st.session_state:
    st.session_state.messages = []

# Afficher les messages précédents
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        if message["role"] == "assistant":
            st.markdown(f'<div class="chat-message ai-message">{message["content"]}</div>', 
                       unsafe_allow_html=True)
        else:
            st.markdown(f'<div class="chat-message user-message">{message["content"]}</div>', 
                       unsafe_allow_html=True)

# Input utilisateur
user_input = st.chat_input("Posez votre question en cybersécurité...")

if user_input:
    # Ajouter le message utilisateur
    st.session_state.messages.append({"role": "user", "content": user_input})
    
    with st.chat_message("user"):
        st.markdown(f'<div class="chat-message user-message">{user_input}</div>', 
                   unsafe_allow_html=True)
    
    # Traitement de la réponse
    with st.chat_message("assistant"):
        with st.spinner("🔍 Recherche en cours..."):
            try:
                # Créer l'agent et obtenir la réponse
                agent = asyncio.run(create_agent())
                response = asyncio.run(agent.aquery(user_input))
                
                # Formater la réponse
                formatted_response = f"""
                <div class="chat-message ai-message">
                    {response}
                </div>
                """
                
                st.markdown(formatted_response, unsafe_allow_html=True)
                
                # Ajouter à l'historique
                st.session_state.messages.append({
                    "role": "assistant", 
                    "content": str(response)
                })
                
            except Exception as e:
                error_message = f"""
                <div class="chat-message ai-message" style="border-left-color: #ff4444;">
                    <strong>❌ Erreur:</strong> {str(e)}
                    <br><br>
                    Veuillez vérifier que:
                    <ul>
                        <li>Les clés API sont correctement configurées</li>
                        <li>La base de données Chroma existe (exécutez d'abord ingest_all.py)</li>
                        <li>Les dépendances sont installées</li>
                    </ul>
                </div>
                """
                st.markdown(error_message, unsafe_allow_html=True)

# Footer
st.markdown("""
---
<div style='text-align: center; color: #666; font-size: 0.8rem;'>
Powered by LlamaIndex + ChromaDB + Bright Data<br>
© 2024 Cyber Security Expert Agent
</div>
""", unsafe_allow_html=True)

# Instructions d'utilisation
with st.expander("📖 Guide d'utilisation"):
    st.markdown("""
    ### Première utilisation:
    1. **Configurez les clés API** dans le fichier `.env`
    2. **Lancez l'ingestion**: `python ingest_all.py`
    3. **Démarrez l'interface**: `streamlit run app.py`
    
    ### Questions types:
    - *Quelles sont les dernières vulnérabilités critiques signalées par la CISA ?*
    - *Donne-moi des techniques de contournement WAF récentes*
    - *Quels sont les outils pour auditer la sécurité d'une API GraphQL ?*
    - *Explique comment faire du red teaming avec Atomic Red Team*
    - *Quelles sont les meilleures pratiques pour la sécurité des LLM ?*
    
    ### Catégories disponibles:
    - 🔍 **bug_bounty**: Techniques, outils et ressources
    - ☁️ **cloud**: Sécurité AWS, Azure, GCP
    - 🤖 **llm**: Sécurité des LLM/IA
    - 📰 **news**: Actualités et veille
    - 🛠️ **tools**: Outils de sécurité
    - 🔴 **red_team**: Techniques offensives
    - 📚 **tutorials**: Guides et formations
    """)
