from agent_claude import ClaudeCyberAgent
import sqlite3

agent = ClaudeCyberAgent()

# Vérifier les catégories disponibles
conn = sqlite3.connect(agent.db_path)
cursor = conn.cursor()

cursor.execute("SELECT DISTINCT category FROM resources")
categories = [row[0] for row in cursor.fetchall()]
print(f"Available categories: {categories}")

# Test recherche avec et sans catégorie
query = "LLM"

print(f"\nRecherche SANS catégorie pour '{query}':")
results_no_cat = agent.search_resources(query, None)
print(f"Résultats: {len(results_no_cat)}")

print(f"\nRecherche AVEC catégorie 'llm' pour '{query}':")
results_with_cat = agent.search_resources(query, 'llm')
print(f"Résultats: {len(results_with_cat)}")

# Vérifier directement en SQL
print(f"\nRecherche SQL directe dans catégorie 'llm':")
cursor.execute('''
    SELECT url, title, content, category, reliability 
    FROM resources 
    WHERE category = ? AND (LOWER(content) LIKE ? OR LOWER(title) LIKE ?)
    ORDER BY reliability DESC
    LIMIT 5
''', ('llm', f"%{query.lower()}%", f"%{query.lower()}%"))

sql_results = cursor.fetchall()
print(f"Résultats SQL: {len(sql_results)}")
for result in sql_results[:2]:
    print(f"  - {result[1]} ({result[3]})")

conn.close()
