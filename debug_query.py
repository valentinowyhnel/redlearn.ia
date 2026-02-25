from agent_claude import ClaudeCyberAgent

# Test direct de la méthode query
agent = ClaudeCyberAgent()

# Test avec une question simple
question = "What are LLM vulnerabilities?"
print(f"Question: {question}")

# Vérifier la catégorisation
question_lower = question.lower()
category = None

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

print(f"Category detected: {category}")

# Test de recherche avec cette catégorie
results = agent.search_resources(question, category)
print(f"Search results: {len(results)}")

# Test de la méthode query complète
try:
    response = agent.query(question, category)
    print(f"Query response length: {len(response)}")
    print(f"First 200 chars: {response[:200]}...")
except Exception as e:
    print(f"Query error: {e}")
