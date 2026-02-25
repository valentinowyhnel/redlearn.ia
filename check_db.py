import sqlite3

conn = sqlite3.connect('./cyber_resources.db')
cursor = conn.cursor()

# Vérifier les catégories
cursor.execute('SELECT category, COUNT(*) FROM resources GROUP BY category')
categories = cursor.fetchall()
print("Catégories dans la DB:")
for cat, count in categories:
    print(f"  {cat}: {count}")

# Vérifier les ressources LLM
cursor.execute('SELECT title, url FROM resources WHERE category = "llm" LIMIT 3')
llm_resources = cursor.fetchall()
print("\nRessources LLM:")
for title, url in llm_resources:
    print(f"  - {title}")
    print(f"    {url}")

# Test de recherche
cursor.execute('SELECT title, url FROM resources WHERE content LIKE "%LLM%" OR title LIKE "%LLM%" LIMIT 3')
search_results = cursor.fetchall()
print("\nRésultats recherche 'LLM':")
for title, url in search_results:
    print(f"  - {title}")
    print(f"    {url}")

conn.close()
