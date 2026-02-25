from agent_claude import ClaudeCyberAgent

# Test direct de la recherche
agent = ClaudeCyberAgent()

# Test avec différents termes
test_terms = ["LLM", "vulnerability", "security", "cloud", "tools", "OWASP"]

for term in test_terms:
    print(f"Recherche: '{term}'")
    results = agent.search_resources(term)
    print(f"Résultats trouvés: {len(results)}")
    
    if results:
        for i, result in enumerate(results[:2]):  # Montrer les 2 premiers
            print(f"  {i+1}. {result[1]} ({result[3]})")
    
    print("---")
