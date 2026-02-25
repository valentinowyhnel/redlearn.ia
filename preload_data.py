import sqlite3
from datetime import datetime

# Données pré-chargées pour tester l'agent
SAMPLE_RESOURCES = [
    {
        "url": "https://owasp.org/www-project-top-ten/",
        "title": "OWASP Top Ten",
        "content": "L'OWASP Top Ten est une liste des 10 risques de sécurité les plus critiques pour les applications web. Cette liste est mise à jour régulièrement pour refléter les nouvelles menaces et vulnérabilités. Les catégories incluent: Injection, Broken Authentication, Sensitive Data Exposure, XML External Entities (XXE), Broken Access Control, Security Misconfiguration, Cross-Site Scripting (XSS), Insecure Deserialization, Using Components with Known Vulnerabilities, et Insufficient Logging & Monitoring. Chaque risque est détaillé avec des exemples, des scénarios d'attaque et des recommandations de prévention.",
        "category": "security",
        "subcategory": "standards",
        "type": "doc",
        "reliability": 0.95
    },
    {
        "url": "https://github.com/swisskyrepo/PayloadsAllTheThings",
        "title": "Payloads All The Things",
        "content": "Payloads All The Things est une liste exhaustive de payloads pour les tests de sécurité. Ce dépôt contient des payloads pour: Injection SQL, XSS, XXE, SSRF, LFI, RFI, Command Injection, LDAP Injection, NoSQL Injection, XPath Injection, Template Injection, et bien d'autres. Chaque catégorie inclut des exemples de payloads, des techniques de contournement et des notes sur l'utilisation. C'est une ressource essentielle pour les pentesters et chercheurs en sécurité.",
        "category": "red_team",
        "subcategory": "payloads",
        "type": "github",
        "reliability": 0.9
    },
    {
        "url": "https://portswigger.net/research",
        "title": "PortSwigger Research",
        "content": "PortSwigger Research publie des recherches approfondies sur la sécurité des applications web. Les sujets incluent: nouvelles vulnérabilités, techniques d'attaque avancées, contournements de sécurité, et analyses de protocoles. Les publications sont détaillées avec des preuves de concept, des démonstrations et des recommandations pour les développeurs. C'est une source très réputée pour les dernières découvertes en sécurité web.",
        "category": "bug_bounty",
        "subcategory": "research",
        "type": "blog",
        "reliability": 0.9
    },
    {
        "url": "https://cloud.hacktricks.xyz/",
        "title": "HackTricks Cloud",
        "content": "HackTricks Cloud est un guide complet pour la sécurité cloud. Il couvre: AWS, Azure, Google Cloud, et d'autres plateformes cloud. Les sujets incluent: énumération des services, escalade de privilèges, persistance, exfiltration, et contournements de sécurité. Chaque technique est expliquée avec des commandes spécifiques, des exemples de code et des notes sur la détection. C'est une ressource inestimable pour les audits de sécurité cloud et les red teamers.",
        "category": "cloud",
        "subcategory": "guide",
        "type": "doc",
        "reliability": 0.85
    },
    {
        "url": "https://owasp.org/www-project-llm-top-10/",
        "title": "OWASP LLM Top Ten",
        "content": "L'OWASP LLM Top Ten identifie les 10 vulnérabilités les plus critiques pour les grands modèles de langage. Les catégories incluent: Prompt Injection, Insecure Output Handling, Poisoning de données, DoS des modèles, Supply Chain Attacks, Insecure Plugin Design, Exfiltration de données sensibles, Insecure Design, Accès non autorisé, et Obfuscation de modèles. Chaque vulnérabilité est expliquée avec des exemples d'attaques, des scénarios d'impact et des stratégies de mitigation.",
        "category": "llm",
        "subcategory": "vulnerabilities",
        "type": "doc",
        "reliability": 0.9
    },
    {
        "url": "https://www.cisa.gov/news-events/news",
        "title": "CISA Cybersecurity News",
        "content": "La CISA (Cybersecurity and Infrastructure Security Agency) publie des alertes et des avis sur les vulnérabilités critiques. Les publications incluent: CVE récentes, vulnérabilités zero-day, menaces émergentes, et recommandations de mitigation. C'est une source officielle et très fiable pour la veille en cybersécurité. Les alertes sont classées par sévérité et incluent des informations détaillées sur les systèmes affectés.",
        "category": "news",
        "subcategory": "government",
        "type": "blog",
        "reliability": 1.0
    },
    {
        "url": "https://github.com/projectdiscovery/nuclei",
        "title": "Nuclei Vulnerability Scanner",
        "content": "Nuclei est un scanner de vulnérabilités rapide et personnalisable développé par ProjectDiscovery. Il utilise des templates YAML pour détecter divers types de vulnérabilités. Les fonctionnalités incluent: scanning massif, détection interactive, sortie structurée, et intégration avec d'autres outils. Le projet dispose de milliers de templates communautaires pour: SSRF, RCE, XSS, injection SQL, et bien d'autres. C'est un outil essentiel pour les tests de sécurité automatisés.",
        "category": "tools",
        "subcategory": "scanner",
        "type": "github",
        "reliability": 0.9
    },
    {
        "url": "https://github.com/OWASP/Amass",
        "title": "OWASP Amass",
        "content": "Amass est un outil de reconnaissance et d'énumération de réseau développé par OWASP. Il effectue: découverte de sous-domaines, énumération de services, collecte d'informations passives, et mapping d'infrastructure. L'outil utilise multiples sources de données: APIs publiques, archives de certificats, enregistrements DNS, et bien d'autres. C'est l'un des outils les plus complets pour la phase de reconnaissance en sécurité.",
        "category": "tools",
        "subcategory": "reconnaissance",
        "type": "github",
        "reliability": 0.9
    }
]

def preload_data():
    """Pré-charge les données exemples dans la base de données."""
    db_path = "./cyber_resources.db"
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Créer la table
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
    
    # Insérer les données
    for resource in SAMPLE_RESOURCES:
        content_hash = hash(resource["content"])
        last_update = datetime.now().isoformat()
        
        cursor.execute('''
            INSERT OR REPLACE INTO resources 
            (url, title, content, category, subcategory, type, reliability, last_update, content_hash)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            resource["url"],
            resource["title"],
            resource["content"],
            resource["category"],
            resource["subcategory"],
            resource["type"],
            resource["reliability"],
            last_update,
            content_hash
        ))
    
    conn.commit()
    conn.close()
    
    print(f"✅ {len(SAMPLE_RESOURCES)} ressources pré-chargées avec succès!")

if __name__ == "__main__":
    preload_data()
