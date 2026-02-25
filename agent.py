import os
import asyncio
from dotenv import load_dotenv
from llama_index.core import VectorStoreIndex
from llama_index.vector_stores.chroma import ChromaVectorStore
from llama_index.embeddings.openai import OpenAIEmbedding
from llama_index.llms.openai import OpenAI
from llama_index.core.tools import QueryEngineTool, ToolMetadata
from llama_index.core.agent import FunctionCallingAgentWorker, AgentRunner
from llama_index.core.postprocessor import SentenceTransformerRerank
from llama_index.core.vector_stores import MetadataFilters, ExactMatchFilter
import chromadb

load_dotenv()

def create_query_engine(collection_name="cyber_resources", category_filter=None, similarity_top_k=10):
    """Crée un query engine avec filtrage optionnel par catégorie."""
    try:
        # Charger l'index
        chroma_client = chromadb.PersistentClient(path="./chroma_db")
        collection = chroma_client.get_collection(collection_name)
        vector_store = ChromaVectorStore(chroma_collection=collection)
        embed_model = OpenAIEmbedding(api_key=os.getenv("OPENAI_API_KEY"))
        index = VectorStoreIndex.from_vector_store(vector_store, embed_model=embed_model)
        
        # Re-ranker
        reranker = SentenceTransformerRerank(
            model="cross-encoder/ms-marco-MiniLM-L-2-v2",
            top_n=5
        )
        
        # Créer le query engine avec filtrage optionnel
        if category_filter:
            filters = MetadataFilters(filters=[ExactMatchFilter(key="category", value=category_filter)])
            query_engine = index.as_query_engine(
                similarity_top_k=similarity_top_k,
                node_postprocessors=[reranker],
                filters=filters
            )
        else:
            query_engine = index.as_query_engine(
                similarity_top_k=similarity_top_k,
                node_postprocessors=[reranker]
            )
        
        return query_engine
    except Exception as e:
        print(f"❌ Erreur création query engine: {e}")
        return None

async def create_agent():
    """Crée l'agent avec tous les outils."""
    # Catégories disponibles
    categories = {
        "bug_bounty": "recherche d'informations sur le bug bounty, techniques, outils et ressources",
        "cloud": "sécurité cloud, AWS, Azure, GCP et services cloud",
        "llm": "sécurité des LLM/IA, vulnérabilités et protection",
        "news": "actualités cybersécurité, vulnérabilités et menaces",
        "tools": "outils de sécurité, scanners et utilitaires",
        "red_team": "techniques de red teaming, pentest et offensive security",
        "tutorials": "tutoriels, guides et formations en cybersécurité",
        "security": "sécurité générale, OWASP et bonnes pratiques",
        "api": "sécurité des API, REST, GraphQL et web services"
    }
    
    tools = []
    
    # Créer un outil pour chaque catégorie
    for cat, description in categories.items():
        qe = create_query_engine(category_filter=cat)
        if qe:
            tool = QueryEngineTool(
                query_engine=qe,
                metadata=ToolMetadata(
                    name=f"search_{cat}",
                    description=f"Recherche des informations sur {description}"
                )
            )
            tools.append(tool)
    
    # Ajouter un outil pour recherche générale sans filtre
    qe_general = create_query_engine()
    if qe_general:
        tools.append(QueryEngineTool(
            query_engine=qe_general,
            metadata=ToolMetadata(
                name="search_all",
                description="Recherche dans toutes les catégories à la fois (pour les questions générales)"
            )
        ))
    
    # LLM
    llm = OpenAI(
        model="gpt-4o-mini", 
        api_key=os.getenv("OPENAI_API_KEY"),
        temperature=0.1
    )
    
    # Agent
    agent_worker = FunctionCallingAgentWorker.from_tools(
        tools,
        llm=llm,
        verbose=True,
        system_prompt=(
            "Tu es un assistant expert en cybersécurité, spécialisé dans le bug bounty, la sécurité cloud/API, "
            "la sécurité des LLM/IA, le red teaming, et la veille technologique. "
            "Réponds aux questions en utilisant les outils de recherche mis à disposition. "
            "Cite toujours tes sources (URL) quand c'est possible. "
            "Si la question concerne une catégorie précise, utilise l'outil correspondant. "
            "Sinon, utilise search_all pour les questions générales. "
            "Sois précis, professionnel et base tes réponses sur les informations récupérées."
        )
    )
    agent = AgentRunner(agent_worker)
    
    return agent

async def main():
    """Fonction principale pour tester l'agent."""
    print("🤖 Initialisation de l'agent cyber-sécurité...")
    
    try:
        agent = await create_agent()
        print("✅ Agent initialisé avec succès!")
        
        # Questions de test
        test_questions = [
            "Quelles sont les dernières vulnérabilités critiques signalées par la CISA ?",
            "Donne-moi des techniques de contournement WAF récentes",
            "Quels sont les outils pour auditer la sécurité d'une API GraphQL ?",
            "Explique comment faire du red teaming avec Atomic Red Team",
            "Quelles sont les meilleures pratiques pour la sécurité des LLM ?"
        ]
        
        print("\n🎯 Questions de test disponibles:")
        for i, q in enumerate(test_questions, 1):
            print(f"{i}. {q}")
        
        # Mode interactif
        print("\n💬 Mode interactif (tapez 'quit' pour quitter):")
        
        while True:
            try:
                question = input("\n❓ Votre question: ").strip()
                if question.lower() in ['quit', 'exit', 'quitter']:
                    print("👋 Au revoir!")
                    break
                
                if not question:
                    continue
                
                print(f"\n🔍 Recherche en cours: {question}")
                response = await agent.aquery(question)
                print(f"\n📋 Réponse:\n{response}")
                
            except KeyboardInterrupt:
                print("\n👋 Interruption détectée. Au revoir!")
                break
            except Exception as e:
                print(f"❌ Erreur lors du traitement: {e}")
                
    except Exception as e:
        print(f"❌ Erreur lors de l'initialisation de l'agent: {e}")

if __name__ == "__main__":
    asyncio.run(main())
