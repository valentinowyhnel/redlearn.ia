from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pydantic_settings import BaseSettings
import asyncio
import os
from dotenv import load_dotenv
from agent import create_agent

load_dotenv()

app = FastAPI(title="Cyber Security Agent API")

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # À restreindre en production (ex: ["http://localhost:3000"])
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Modèle de données pour la requête
class ChatRequest(BaseModel):
    message: str

# État global pour l'agent
agent = None

@app.on_event("startup")
async def startup_event():
    global agent
    print("🤖 Initialisation de l'agent cyber-sécurité...")
    try:
        agent = await create_agent()
        print("✅ Agent initialisé avec succès!")
    except Exception as e:
        print(f"❌ Erreur lors de l'initialisation de l'agent: {e}")

@app.get("/")
async def root():
    return {"status": "online", "message": "Cyber Security Agent API is running"}

@app.post("/api/chat")
async def chat(request: ChatRequest):
    global agent
    if agent is None:
        raise HTTPException(status_code=503, detail="Agent is not initialized yet")
    
    try:
        # Exécuter la requête vers l'agent
        response = await agent.aquery(request.message)
        return {"response": str(response)}
    except Exception as e:
        print(f"❌ Erreur lors du traitement: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
