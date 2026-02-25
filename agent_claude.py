import os
import asyncio
import json
import sqlite3
from datetime import datetime
from dotenv import load_dotenv
import requests
import feedparser
from bs4 import BeautifulSoup
import anthropic

load_dotenv()

class ClaudeCyberAgent:
    def __init__(self):
        self.db_path = "./cyber_resources.db"
        self.init_database()
        self.claude_client = None
        
        if os.getenv("ANTHROPIC_API_KEY"):
            self.claude_client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
    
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
        
        # Normaliser la recherche (enlever les accents)
        import unicodedata
        def normalize_text(text):
            return unicodedata.normalize('NFD', text).encode('ascii', 'ignore').decode('ascii').lower()
        
        normalized_query = normalize_text(query)
        
        if category:
            cursor.execute('''
                SELECT url, title, content, category, reliability 
                FROM resources 
                WHERE category = ? AND (LOWER(content) LIKE ? OR LOWER(title) LIKE ?)
                ORDER BY reliability DESC
                LIMIT ?
            ''', (category, f"%{query.lower()}%", f"%{query.lower()}%", limit))
        else:
            cursor.execute('''
                SELECT url, title, content, category, reliability 
                FROM resources 
                WHERE LOWER(content) LIKE ? OR LOWER(title) LIKE ?
                ORDER BY reliability DESC
                LIMIT ?
            ''', (f"%{query.lower()}%", f"%{query.lower()}%", limit))
        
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
    
    def get_claude_response(self, query, context):
        """Obtient une réponse de Claude AI."""
        if not self.claude_client:
            return "❌ Clé Anthropic non configurée"
        
        try:
            response = self.claude_client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=1000,
                temperature=0.1,
                system="""Tu es un assistant expert en cybersécurité nommé "Claude Cyber Expert". 
                Réponds aux questions en utilisant le contexte fourni.
                Sois précis, professionnel et cite tes sources quand possible.
                Structure tes réponses de manière claire avec des exemples quand c'est pertinent.""",
                messages=[
                    {
                        "role": "user", 
                        "content": f"Question: {query}\n\nContexte des ressources:\n{context}"
                    }
                ]
            )
            
            return response.content[0].text
            
        except Exception as e:
            return f"❌ Erreur API Anthropic: {e}"
    
    def query(self, question, category=None):
        """Recherche et répond à une question."""
        print(f"🔍 Recherche avec Claude: {question}")
        
        # Rechercher des ressources pertinentes
        results = self.search_resources(question, category)
        
        if not results:
            return "❌ Aucune ressource trouvée dans ma base de données. Essayez avec d'autres termes ou catégories."
        
        # Préparer le contexte
        context = "\n\n".join([
            f"📄 Source: {url}\n📋 Titre: {title}\n📝 Contenu: {content[:800]}...\n⭐ Fiabilité: {reliability}/1.0"
            for url, title, content, cat, reliability in results
        ])
        
        # Obtenir la réponse de Claude
        response = self.get_claude_response(question, context)
        
        # Ajouter les sources
        sources = "\n".join([f"🔗 {url}" for url, _, _, _, _ in results])
        
        return f"🤖 **Réponse de Claude Cyber Expert:**\n\n{response}\n\n📚 **Sources consultées:**\n{sources}"

def main():
    """Fonction principale interactive."""
    print("🤖 Claude Cyber Security Expert")
    print("=" * 50)
    print("🧠 Powered by Anthropic Claude 3 Sonnet")
    print("=" * 50)
    
    agent = ClaudeCyberAgent()
    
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
    else:
        print(f"📊 Base de données prête avec {count} ressources")
    
    print("\n💬 Mode interactif (tapez 'quit' pour quitter):")
    print("🎯 Catégories disponibles: bug_bounty, cloud, llm, news, tools, red_team, security")
    
    while True:
        try:
            question = input("\n❓ Votre question: ").strip()
            if question.lower() in ['quit', 'exit', 'quitter']:
                print("👋 Au revoir de Claude Cyber Expert!")
                break
            
            if not question:
                continue
            
            # Catégoriser automatiquement la question
            category = None
            question_lower = question.lower()
            
            if any(word in question_lower for word in ['bug bounty', 'vulnérabilité', 'cve', 'owasp']):
                category = 'security'
            elif any(word in question_lower for word in ['cloud', 'aws', 'azure', 'gcp', 's3']):
                category = 'cloud'
            elif any(word in question_lower for word in ['llm', 'ia', 'prompt', 'claude', 'gpt']):
                category = 'llm'
            elif any(word in question_lower for word in ['actualité', 'news', 'cisa', 'menace']):
                category = 'news'
            elif any(word in question_lower for word in ['red team', 'pentest', 'attaque', 'hack']):
                category = 'red_team'
            elif any(word in question_lower for word in ['outil', 'scanner', 'tool']):
                category = 'tools'
            
            response = agent.query(question, category)
            print(f"\n{response}")
            
        except KeyboardInterrupt:
            print("\n👋 Interruption détectée. Au revoir!")
            break
        except Exception as e:
            print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    main()
