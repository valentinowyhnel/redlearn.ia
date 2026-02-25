import os
import asyncio
import hashlib
import feedparser
import requests
from dotenv import load_dotenv
from llama_index.tools.brightdata import BrightDataToolSpec
from llama_index.core import Document
from llama_index.core.node_parser import SentenceSplitter
from llama_index.core import VectorStoreIndex
from llama_index.vector_stores.chroma import ChromaVectorStore
from llama_index.embeddings.openai import OpenAIEmbedding
import chromadb
from bs4 import BeautifulSoup

load_dotenv()

async def scrape_url(url: str) -> str:
    """Utilise Bright Data pour récupérer le contenu en markdown."""
    try:
        bright_tool = BrightDataToolSpec(
            api_key=os.getenv("BRIGHT_DATA_API_KEY"),
            zone=os.getenv("BRIGHT_DATA_ZONE"),
            verbose=True
        )
        tools = bright_tool.to_tool_list()
        scrape_tool = next(t for t in tools if t.metadata.name == "scrape_as_markdown")
        result = await scrape_tool.acall(url=url)
        return result.content
    except Exception as e:
        print(f"❌ Erreur scraping {url}: {e}")
        return ""

async def scrape_rss_feed(url: str) -> list:
    """Scrape un flux RSS et retourne la liste des articles."""
    try:
        feed = feedparser.parse(url)
        articles = []
        for entry in feed.entries[:20]:  # Limiter à 20 articles récents
            article_url = entry.link
            title = entry.title
            content = await scrape_url(article_url)
            if content:
                articles.append({
                    'url': article_url,
                    'title': title,
                    'content': content
                })
        return articles
    except Exception as e:
        print(f"❌ Erreur RSS {url}: {e}")
        return []

def compute_hash(text: str) -> str:
    return hashlib.sha256(text.encode('utf-8')).hexdigest()

async def ingest_one(url: str, metadata: dict, collection_name: str = "cyber_resources"):
    print(f"🔄 Début ingestion: {url}")
    
    # 1. Scraper selon le type
    if metadata.get('type') == 'rss':
        articles = await scrape_rss_feed(url)
        if not articles:
            print(f"❌ Aucun article trouvé pour {url}")
            return None
        
        # Traiter chaque article
        total_chunks = 0
        for article in articles:
            content_hash = compute_hash(article['content'])
            doc = Document(
                text=article['content'], 
                metadata={
                    **metadata, 
                    "url": article['url'], 
                    "hash": content_hash,
                    "title": article['title']
                }
            )
            
            # Découper en chunks
            parser = SentenceSplitter(chunk_size=512, chunk_overlap=50)
            nodes = parser.get_nodes_from_documents([doc])
            
            # Ajouter à Chroma
            await add_nodes_to_chroma(nodes, collection_name)
            total_chunks += len(nodes)
        
        print(f"✅ RSS indexé : {url} ({len(articles)} articles, {total_chunks} chunks)")
        return compute_hash(str(articles))
    
    else:
        # Scraper normal
        content = await scrape_url(url)
        if not content:
            print(f"❌ Contenu vide pour {url}")
            return None
        
        # 2. Calculer le hash pour détecter les changements plus tard
        content_hash = compute_hash(content)
        
        # 3. Créer le document avec métadonnées
        doc = Document(text=content, metadata={**metadata, "url": url, "hash": content_hash})
        
        # 4. Découper en chunks
        parser = SentenceSplitter(chunk_size=512, chunk_overlap=50)
        nodes = parser.get_nodes_from_documents([doc])
        
        # 5. Ajouter à Chroma
        await add_nodes_to_chroma(nodes, collection_name)
        
        print(f"✅ Indexé : {url} ({len(nodes)} chunks)")
        return content_hash

async def add_nodes_to_chroma(nodes, collection_name: str):
    """Ajoute des nodes à la collection Chroma."""
    # Initialiser Chroma (persistant)
    chroma_client = chromadb.PersistentClient(path="./chroma_db")
    collection = chroma_client.get_or_create_collection(collection_name)
    vector_store = ChromaVectorStore(chroma_collection=collection)
    
    # Embeddings et index
    embed_model = OpenAIEmbedding(api_key=os.getenv("OPENAI_API_KEY"))
    index = VectorStoreIndex(nodes, vector_store=vector_store, embed_model=embed_model)

if __name__ == "__main__":
    # Test avec une URL
    test_url = "https://github.com/0xPugazh/arsenal-de-bug-bounty-recursos"
    meta = {"category": "bug_bounty", "subcategory": "resources", "reliability": 0.85, "type": "github"}
    asyncio.run(ingest_one(test_url, meta))
