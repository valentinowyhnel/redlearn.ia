import os
import asyncio
import json
import sqlite3
from datetime import datetime
from dotenv import load_dotenv
import requests
import feedparser
from bs4 import BeautifulSoup
import openai

load_dotenv()

class SimpleCyberAgent:
    def __init__(self):
        self.db_path = "./cyber_resources.db"
        self.init_database()
        self.openai_client = None
        
        if os.getenv("OPENAI_API_KEY"):
            self.openai_client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    
    def init_database(self):
        """Initialise la base de données SQLite."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS resources (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                url TEXT UNIQUE,
                title TEXT,
                content TEXT,
                category TEXT,
                subcategory TEXT,
                type TEXT,
                reliability REAL,
                last_update TEXT,
                content_hash TEXT
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def add_resource(self, url, title, content, category, subcategory, type_, reliability):
        """Ajoute une ressource à la base de données."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        content_hash = hash(content)
        last_update = datetime.now().isoformat()
        
        cursor.execute('''
            INSERT OR REPLACE INTO resources 
            (url, title, content, category, subcategory, type, reliability, last_update, content_hash)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (url, title, content, category, subcategory, type_, reliability, last_update, content_hash))
        
        conn.commit()
        conn.close()
        print(f"✅ Ajouté: {url}")
    
    def search_resources(self, query, category=None, limit=5):
        """Recherche des ressources pertinentes."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        if category:
            cursor.execute('''
                SELECT url, title, content, category, reliability 
                FROM resources 
                WHERE category = ? AND (content LIKE ? OR title LIKE ?)
                ORDER BY reliability DESC
                LIMIT ?
            ''', (category, f"%{query}%", f"%{query}%", limit))
        else:
            cursor.execute('''
                SELECT url, title, content, category, reliability 
                FROM resources 
                WHERE content LIKE ? OR title LIKE ?
                ORDER BY reliability DESC
                LIMIT ?
            ''', (f"%{query}%", f"%{query}%", limit))
        
        results = cursor.fetchall()
        conn.close()
        return results
    
    def scrape_url(self, url):
        """Scrape une URL de manière simple."""
        try:
            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
            response = requests.get(url, headers=headers, timeout=10)
            soup = BeautifulSoup(response.content, 'html.parser')
            
            # Extraire le titre
            title = soup.find('title')
            title = title.get_text().strip() if title else url
            
            # Extraire le contenu principal
            content = soup.get_text()
            content = ' '.join(content.split())  # Nettoyer les espaces
            
            return title, content[:5000]  # Limiter la taille
            
        except Exception as e:
            print(f"❌ Erreur scraping {url}: {e}")
            return url, ""
    
    def scrape_rss(self, url):
        """Scrape un flux RSS."""
        try:
            feed = feedparser.parse(url)
            articles = []
            
            for entry in feed.entries[:10]:  # Limiter à 10 articles
                title = entry.title
                link = entry.link
                
                # Scraper l'article
                article_title, content = self.scrape_url(link)
                if content:
                    articles.append((link, article_title, content))
            
            return articles
            
        except Exception as e:
            print(f"❌ Erreur RSS {url}: {e}")
            return []
    
    def ingest_sources(self):
        """Ingeste les sources du fichier CSV."""
        try:
            import csv
            with open('sources.csv', 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                
                for row in reader:
                    url = row['url']
                    category = row['category']
                    subcategory = row.get('subcategory', '')
                    type_ = row.get('type', '')
                    reliability = float(row.get('reliability', 0.8))
                    
                    print(f"🔄 Traitement: {url}")
                    
                    if type_ == 'rss':
                        articles = self.scrape_rss(url)
                        for article_url, title, content in articles:
                            self.add_resource(article_url, title, content, category, subcategory, type_, reliability)
                    else:
                        title, content = self.scrape_url(url)
                        if content:
                            self.add_resource(url, title, content, category, subcategory, type_, reliability)
                            
        except Exception as e:
            print(f"❌ Erreur ingestion: {e}")
    
    def get_ai_response(self, query, context):
        """Obtient une réponse de l'IA OpenAI."""
        if not self.openai_client:
            return "❌ Clé OpenAI non configurée"
        
        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": """Tu es un assistant expert en cybersécurité. 
                        Réponds aux questions en utilisant le contexte fourni.
                        Sois précis, professionnel et cite tes sources quand possible."""
                    },
                    {
                        "role": "user", 
                        "content": f"Question: {query}\n\nContexte:\n{context}"
                    }
                ],
                max_tokens=1000,
                temperature=0.1
            )
            
            return response.choices[0].message.content
            
        except Exception as e:
            return f"❌ Erreur API OpenAI: {e}"
    
    def query(self, question, category=None):
        """Recherche et répond à une question."""
        print(f"🔍 Recherche: {question}")
        
        # Rechercher des ressources pertinentes
        results = self.search_resources(question, category)
        
        if not results:
            return "❌ Aucune ressource trouvée. Essayez avec d'autres termes."
        
        # Préparer le contexte
        context = "\n\n".join([
            f"Source: {url}\nTitre: {title}\nContenu: {content[:500]}..."
            for url, title, content, cat, reliability in results
        ])
        
        # Obtenir la réponse de l'IA
        response = self.get_ai_response(question, context)
        
        # Ajouter les sources
        sources = "\n".join([f"📄 {url}" for url, _, _, _, _ in results])
        
        return f"{response}\n\n📚 **Sources:**\n{sources}"

def main():
    """Fonction principale interactive."""
    print("🤖 Agent Cyber Sécurité - Version Simplifiée")
    print("=" * 50)
    
    agent = SimpleCyberAgent()
    
    # Vérifier si la base de données a des données
    conn = sqlite3.connect(agent.db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM resources")
    count = cursor.fetchone()[0]
    conn.close()
    
    if count == 0:
        print("📥 Aucune donnée trouvée. Lancement de l'ingestion...")
        agent.ingest_sources()
        print("✅ Ingestion terminée!")
    
    print("\n💬 Mode interactif (tapez 'quit' pour quitter):")
    
    while True:
        try:
            question = input("\n❓ Votre question: ").strip()
            if question.lower() in ['quit', 'exit', 'quitter']:
                print("👋 Au revoir!")
                break
            
            if not question:
                continue
            
            # Catégoriser automatiquement la question
            category = None
            question_lower = question.lower()
            
            if any(word in question_lower for word in ['bug bounty', 'vulnérabilité', 'cve']):
                category = 'bug_bounty'
            elif any(word in question_lower for word in ['cloud', 'aws', 'azure', 'gcp']):
                category = 'cloud'
            elif any(word in question_lower for word in ['llm', 'ia', 'prompt']):
                category = 'llm'
            elif any(word in question_lower for word in ['actualité', 'news', 'cisa']):
                category = 'news'
            elif any(word in question_lower for word in ['red team', 'pentest', 'attaque']):
                category = 'red_team'
            
            response = agent.query(question, category)
            print(f"\n📋 Réponse:\n{response}")
            
        except KeyboardInterrupt:
            print("\n👋 Interruption détectée. Au revoir!")
            break
        except Exception as e:
            print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    main()
