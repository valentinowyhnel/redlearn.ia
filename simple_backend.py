import json
import time
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer

class SimpleBackendHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        
        path = self.path
        
        if path == '/api/status':
            response = {
                'backend': 'ONLINE',
                'database': '0 MESSAGES',
                'models': '1 ACTIF',
                'timestamp': time.time()
            }
            self.wfile.write(json.dumps(response).encode())
            
        elif path == '/api/models':
            response = {
                'current_model': 'gpt-4o-mini',
                'available_models': ['gpt-4o-mini', 'gpt-3.5-turbo', 'claude-3-sonnet']
            }
            self.wfile.write(json.dumps(response).encode())
            
        elif path == '/api/health':
            response = {'status': 'healthy', 'timestamp': time.time()}
            self.wfile.write(json.dumps(response).encode())
            
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(json.dumps({'error': 'Not found'}).encode())
    
    def do_POST(self):
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        
        path = self.path
        
        if path == '/api/chat':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
            except UnicodeDecodeError:
                # Essayer avec d'autres encodages
                try:
                    data = json.loads(post_data.decode('latin-1'))
                except:
                    data = json.loads(post_data.decode('cp1252'))
            
            message = data.get('message', '')
            
            if not message:
                response = {'error': 'Message is required'}
                self.wfile.write(json.dumps(response).encode())
                return
            
            # Simuler une réponse IA
            response = f"Je suis votre assistant cybersécurité. Voici ma réponse à votre question: '{message}'. Pour plus d'informations, consultez les ressources de cybersécurité disponibles."
            
            # Ajouter des sources simulées
            sources = [
                'https://www.cisa.gov/news',
                'https://owasp.org/',
                'https://portswigger.net/web-security/'
            ]
            
            response_data = {
                'response': response,
                'sources': sources
            }
            self.wfile.write(json.dumps(response_data).encode())
            
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(json.dumps({'error': 'Not found'}).encode())

def run_server():
    server_address = ('', 8000)
    httpd = HTTPServer(server_address, SimpleBackendHandler)
    
    print("🚀 Starting CyberLab Backend Server...")
    print("📡 Server running on http://localhost:8000")
    print("🔗 Frontend should connect to http://localhost:8000/api/chat")
    print("🛡️ API Endpoints:")
    print("   - GET  /api/status - Server status")
    print("   - GET  /api/models - Available models")
    print("   - POST /api/chat - Chat endpoint")
    print("   - GET  /api/health - Health check")
    print("🎯 Backend server is ready!")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"❌ Server error: {e}")

if __name__ == '__main__':
    run_server()
