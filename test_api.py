import requests
import json

# Test simple
url = "http://localhost:8000/api/chat"
headers = {"Content-Type": "application/json"}
data = {"message": "LLM", "category": "llm"}

try:
    response = requests.post(url, headers=headers, json=data)
    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Response: {result}")
except Exception as e:
    print(f"Error: {e}")
