from flask import Flask, jsonify, request
from flask_cors import CORS
import os
from dotenv import load_dotenv
import json
import time
import uuid

load_dotenv()

app = Flask(__name__)

# Configuration CORS
CORS(app, origins=['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000'])

# Base de données simulée
messages_db = []
models_db = []

@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        backend: 'ONLINE',
        database: f'{len(messages_db)} MESSAGES',
        models: f'{len(models_db)} ACTIFS',
        timestamp: time.time()
    })

@app.route('/api/models', methods=['GET'])
def get_models():
    return jsonify({
        current_model: 'gpt-4o-mini',
        available_models: ['gpt-4o-mini', 'gpt-3.5-turbo', 'claude-3-sonnet']
    })

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json()
        message = data.get('message', '')
        
        if not message:
            return jsonify({'error': 'Message is required'}), 400
        
        # Simuler une réponse IA
        response = f"Je suis votre assistant cybersécurité. Voici ma réponse à votre question: '{message}'. Pour plus d'informations, consultez les ressources de cybersécurité disponibles."
        
        # Ajouter des sources simulées
        sources = [
            'https://www.cisa.gov/news',
            'https://owasp.org/',
            'https://portswigger.net/web-security/'
        ]
        
        # Créer le message utilisateur
        user_message = {
            id: str(uuid.uuid4()),
            type: 'user',
            content: message,
            timestamp: time.strftime('%H:%M:%S')
        }
        messages_db.append(user_message)
        
        # Créer la réponse IA
        ai_response = {
            id: str(uuid.uuid4()),
            type: 'ai',
            content: response,
            timestamp: time.strftime('%H:%M:%S'),
            sources: sources
        }
        messages_db.append(ai_response)
        
        return jsonify({
            response: response,
            sources: sources
        })
        
    except Exception as e:
        print(f"Error in chat: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'timestamp': time.time()})

@app.route('/api/models/switch', methods=['POST'])
def switch_model():
    try:
        data = request.get_json()
        model = data.get('model')
        
        if model in ['gpt-4o-mini', 'gpt-3.5-turbo', 'claude-3-sonnet']:
            models_db.append({
                'model': model,
                'timestamp': time.strftime('%H:%M:%S')
            })
            return jsonify({'message': f'Model switched to {model}'})
        else:
            return jsonify({'error': 'Invalid model'}), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/messages', methods=['GET'])
def get_messages():
    return jsonify({
        messages: messages_db[-10:],  # Derniers 10 messages
        total: len(messages_db)
    })

@app.route('/api/messages/clear', methods=['POST'])
def clear_messages():
    global messages_db
    messages_db = []
    return jsonify({'message': 'Messages cleared'})

if __name__ == '__main__':
    print("🚀 Starting CyberLab Backend Server...")
    print("📡 Server will run on http://localhost:8000")
    print("🔗 Frontend should connect to http://localhost:8000/api/chat")
    print("🛡️ API Endpoints:")
    print("   - GET  /api/status - Server status")
    print("   - GET  /api/models - Available models")
    print("   - POST /api/chat - Chat endpoint")
    print("   - GET  /api/health - Health check")
    print("   - POST /api/models/switch - Switch model")
    print("   - GET  /api/messages - Get messages")
    print("   - POST /api/messages/clear - Clear messages")
    app.run(host='0.0.0.0', port=8000, debug=True)
