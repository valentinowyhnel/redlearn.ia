import sqlite3

# Test de recherche dans la base de données
conn = sqlite3.connect('./cyber_resources.db')
cursor = conn.cursor()

# Test recherche LLM
cursor.execute('SELECT url, title, content, category, reliability FROM resources WHERE content LIKE "%LLM%" OR title LIKE "%LLM%" LIMIT 3')
results = cursor.fetchall()

print("Recherche 'LLM':")
for row in results:
    print(f"URL: {row[0]}")
    print(f"Title: {row[1]}")
    print(f"Category: {row[3]}")
    print("---")

# Test recherche générale
cursor.execute('SELECT url, title, content, category, reliability FROM resources WHERE content LIKE "%vulnérabilité%" OR title LIKE "%vulnérabilité%" LIMIT 3')
results = cursor.fetchall()

print("\nRecherche 'vulnérabilité':")
for row in results:
    print(f"URL: {row[0]}")
    print(f"Title: {row[1]}")
    print(f"Category: {row[3]}")
    print("---")

conn.close()
