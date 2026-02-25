# 📚 Architecture Complète de CyberLab AI Security Platform

## 🏗️ Vue d'Ensemble de l'Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    CYBERLAB PLATFORM                              │
├─────────────────────────────────────────────────────────────────┤
│  Frontend (React:3000)  ←→  Backend API (Python:8000)           │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐    ┌─────────────────────────────────────┐  │
│  │   CyberLayout   │    │        Backend Server                │  │
│  │   (Main Layout) │←→│  ┌─────────────────────────────────────┐ │  │
│  └─────────────────┘    │  │  API Endpoints & Logic           │ │  │
│           │             │  └─────────────────────────────────────┘ │  │
│           ▼             │                                       │  │
│  ┌─────────────────┐    │                                       │  │
│  │   CyberNavbar   │    │                                       │  │
│  │  (Navigation)   │    │                                       │  │
│  └─────────────────┘    │                                       │  │
│           │             │                                       │  │
│           ▼             │                                       │  │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                 DYNAMIC CONTENT AREA                        │  │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐        │  │
│  │  │ ThreeDChat  │ │ VulnLabGen │ │   Quiz     │        │  │
│  │  │ (AI Chat)   │ │ (Labs)      │ │ (Tests)    │        │  │
│  │  └─────────────┘ └─────────────┘ └─────────────┘        │  │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐        │  │
│  │  │ Dashboard   │ │  Settings   │ │  AILabGen  │        │  │
│  │  │ (Overview)  │ │ (Config)    │ │ (Classic)  │        │  │
│  │  └─────────────┘ └─────────────┘ └─────────────┘        │  │
│  └─────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## 🎯 Pages et Leurs Fonctionnalités

### 1. **Dashboard** (Tableau de Bord)
**Fichier** : `src/components/Dashboard.jsx`

#### 🎨 **Interface**
- **Header** : Statistiques en temps réel
- **Cards** : 4 cartes avec métriques principales
- **Graphiques** : Visualisations des données
- **Activity Feed** : Dernières activités

#### 🔧 **Fonctionnement**
```javascript
const Dashboard = () => {
  // État des métriques
  const [stats, setStats] = useState({
    totalLabs: 0,
    completedLabs: 0,
    activeUsers: 0,
    systemHealth: 100
  });

  // Rendu des cartes statistiques
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard title="Laboratoires" value={stats.totalLabs} />
      <StatCard title="Terminés" value={stats.completedLabs} />
      <StatCard title="Utilisateurs" value={stats.activeUsers} />
      <StatCard title="Santé" value={stats.systemHealth} />
    </div>
  );
};
```

#### 📊 **Données Affichées**
- **Laboratoires créés** : Nombre total de labs générés
- **Labs complétés** : Progression utilisateur
- **Utilisateurs actifs** : Sessions en cours
- **Santé système** : Status backend/API

---

### 2. **AI Assistant** (Chat IA 3D)
**Fichier** : `src/components/ThreeDChat.jsx`

#### 🎨 **Interface 3D**
- **Avatar 3D** : Sphère animée avec réseaux neuronaux
- **Particules flottantes** : 50 particules animées en arrière-plan
- **Messages 3D** : Effets de transformation au survol
- **QuantumHeader** : Header dépliable avec saisie intégrée

#### 🔧 **Fonctionnement Technique**
```javascript
const ThreeDChat = () => {
  // États principaux
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [glowIntensity, setGlowIntensity] = useState(0.5);

  // Animation des particules
  useEffect(() => {
    const interval = setInterval(() => {
      setParticles(prev => prev.map(particle => ({
        ...particle,
        y: (particle.y + particle.speed) % 100,
        opacity: Math.sin(Date.now() * 0.001 + particle.id) * 0.3 + 0.5
      })));
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Envoi de message au backend
  const handleSendMessage = async () => {
    const response = await fetch('http://localhost:8000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: inputMessage })
    });
    const data = await response.json();
    // Traitement de la réponse IA
  };
};
```

#### 🤖 **Composants Internes**
- **ThreeDIAAvatar** : Avatar 3D animé
- **QuantumHeader** : Header dépliable avec saisie
- **VoiceSynthesis** : Synthèse vocale des réponses
- **ThreeDModelSelector** : Sélecteur de modèles IA

---

### 3. **Vulnerability Labs** (Laboratoires Vulnérables)
**Fichier** : `src/components/VulnLabGenerator.jsx`

#### 🎨 **Interface**
- **Générateur IA** : Zone de saisie pour créer des labs
- **Lab Display** : Affichage du laboratoire généré
- **Command Terminal** : Terminal interactif
- **Flag System** : Système de flags à trouver

#### 🔧 **Fonctionnement**
```javascript
const VulnLabGenerator = () => {
  const [labData, setLabData] = useState(null);
  const [userCommand, setUserCommand] = useState('');
  const [foundFlag, setFoundFlag] = useState(false);

  // Génération de laboratoire par IA
  const generateLab = async (prompt) => {
    const response = await fetch('http://localhost:8000/api/generate-lab', {
      method: 'POST',
      body: JSON.stringify({ 
        vulnerability: prompt,
        difficulty: 'medium'
      })
    });
    const lab = await response.json();
    setLabData(lab);
  };

  // Validation des commandes utilisateur
  const validateCommand = (cmd) => {
    // Logique de validation des commandes
    if (cmd.includes(labData.flag)) {
      setFoundFlag(true);
      return true;
    }
    return false;
  };
};
```

#### 🛡️ **Types de Vulnérabilités**
- **SQL Injection** : Labs d'injection SQL
- **XSS** : Cross-Site Scripting
- **RCE** : Remote Code Execution
- **LFI/RFI** : File Inclusion
- **SSRF** : Server-Side Request Forgery
- **Buffer Overflow** : Dépassements de tampon

---

### 4. **Security Quiz** (Quiz de Sécurité)
**Fichier** : `src/components/Quiz.jsx`

#### 🎨 **Interface**
- **Question Display** : Affichage des questions
- **Answer Options** : 4 choix de réponses
- **Progress Bar** : Barre de progression
- **Score Display** : Score en temps réel

#### 🔧 **Fonctionnement**
```javascript
const Quiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);

  const questions = [
    {
      question: "Quelle est la meilleure pratique pour prévenir le XSS?",
      options: [
        "Input validation",
        "Output encoding", 
        "WAF rules",
        "HTTPS only"
      ],
      correct: 1
    }
  ];

  const handleAnswer = (answerIndex) => {
    setSelectedAnswer(answerIndex);
    setShowResult(true);
    
    if (answerIndex === questions[currentQuestion].correct) {
      setScore(score + 1);
    }
  };
};
```

#### 📝 **Catégories de Quiz**
- **Web Security** : XSS, CSRF, SQLi
- **Network Security** : Firewalls, IDS/IPS
- **Application Security** : OWASP Top 10
- **Cloud Security** : AWS, Azure, GCP
- **LLM Security** : Prompt injection, model poisoning

---

### 5. **Settings** (Configuration)
**Fichier** : `src/components/Settings.jsx`

#### 🎨 **Interface**
- **Tab Navigation** : 5 onglets de configuration
- **Form Controls** : Contrôles de formulaire
- **Toggle Switches** : Interrupteurs pour les options
- **Save Status** : Indicateurs de sauvegarde

#### 🔧 **Fonctionnement**
```javascript
const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    theme: 'dark',
    language: 'fr',
    notifications: true,
    voiceEnabled: true,
    autoSave: true,
    securityLevel: 'high'
  });

  const tabs = [
    { id: 'general', label: 'Général', icon: '⚙️' },
    { id: 'security', label: 'Sécurité', icon: '🔒' },
    { id: 'appearance', label: 'Apparence', icon: '🎨' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'advanced', label: 'Avancé', icon: '⚡' }
  ];

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    // Sauvegarde automatique
    localStorage.setItem('cyberlab_settings', JSON.stringify(settings));
  };
};
```

#### ⚙️ **Options de Configuration**
- **Général** : Langue, thème, sauvegarde auto
- **Sécurité** : Niveau de sécurité, authentification
- **Apparence** : Thèmes, couleurs, animations
- **Notifications** : Alertes, sons, vibrations
- **Avancé** : Mode debug, logs, export/import

---

## 🧩 Composants Techniques Détaillés

### 1. **CyberLayout** (Layout Principal)
**Fichier** : `src/components/CyberLayout.jsx`

#### 🎯 **Rôle**
- **Container principal** : Structure de l'application
- **Gestionnaire d'état** : Navigation entre les pages
- **Sidebar controller** : Gestion du panneau latéral

#### 🔧 **Architecture**
```javascript
const CyberLayout = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Router interne
  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard': return <Dashboard />;
      case 'ia-chat': return <ThreeDChat />;
      case 'vuln-labs': return <VulnLabGenerator />;
      // ... autres cas
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <CyberNavbar activeView={activeView} setActiveView={setActiveView} />
      <div className="flex h-full">
        {sidebarOpen && <Sidebar />}
        <main className="flex-1">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
};
```

---

### 2. **CyberNavbar** (Navigation)
**Fichier** : `src/components/CyberNavbar.jsx`

#### 🎯 **Rôle**
- **Navigation principale** : Menu de navigation
- **Branding** : Logo et identité visuelle
- **Responsive design** : Adaptation mobile/desktop

#### 🔧 **Fonctionnalités**
```javascript
const CyberNavbar = ({ activeView, setActiveView }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'ia-chat', label: 'AI Assistant', icon: '🤖' },
    { id: 'vuln-labs', label: 'Vuln Labs', icon: '🛡️' },
    { id: 'ai-labs', label: 'AI Lab Generator', icon: '🔬' },
    { id: 'quiz', label: 'Security Quiz', icon: '📝' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

  return (
    <nav className="bg-black/90 backdrop-blur-xl border-b border-cyber-blue/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-lg">
              <span className="text-white font-bold text-sm">CL</span>
            </div>
            <span className="ml-2 text-xl font-bold text-white">CyberLab</span>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeView === item.id
                    ? 'bg-cyber-blue text-white'
                    : 'text-gray-300 hover:text-white hover:bg-gray-700'
                }`}
              >
                <span className="mr-2">{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </div>
          
          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              ☰
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
```

---

### 3. **ThreeDIAAvatar** (Avatar 3D)
**Fichier** : `src/components/ThreeDIAAvatar.jsx`

#### 🎯 **Rôle**
- **Avatar animé** : Sphère 3D avec réseaux neuronaux
- **Indicateur d'état** : Parole, réflexion, inactivité
- **Effets visuels** : Glow, rotation, pulsation

#### 🔧 **Technologie 3D**
```javascript
const ThreeDIAAvatar = ({ isSpeaking, isThinking }) => {
  const [rotation, setRotation] = useState(0);
  const [pulse, setPulse] = useState(1);

  // Animation de rotation continue
  useEffect(() => {
    const interval = setInterval(() => {
      setRotation(prev => (prev + 1) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Animation de pulsation
  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(1 + Math.sin(Date.now() * 0.003) * 0.2);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-32 h-32">
      {/* Sphère principale */}
      <div 
        className="absolute inset-0 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-full"
        style={{
          transform: `perspective(1000px) rotateY(${rotation}deg) scale(${pulse})`,
          transformStyle: 'preserve-3d',
          boxShadow: isSpeaking 
            ? '0 0 30px rgba(0, 255, 255, 0.8)'
            : isThinking
            ? '0 0 20px rgba(255, 255, 0, 0.6)'
            : '0 0 10px rgba(0, 255, 255, 0.4)'
        }}
      >
        {/* Réseaux neuronaux */}
        <div className="absolute inset-0">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-cyber-green rounded-full"
              style={{
                top: `${50 + Math.cos(i * Math.PI / 6) * 40}%`,
                left: `${50 + Math.sin(i * Math.PI / 6) * 40}%`,
                opacity: 0.8,
                boxShadow: '0 0 5px rgba(0, 255, 0, 0.8)'
              }}
            />
          ))}
        </div>
        
        {/* Centre */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-white font-bold text-lg">AI</div>
        </div>
      </div>
      
      {/* Anneau orbital */}
      <div 
        className="absolute inset-0 rounded-full border-2 border-cyber-blue/30"
        style={{
          transform: `rotate(${-rotation * 2}deg)`,
          animation: 'spin 3s linear infinite'
        }}
      />
    </div>
  );
};
```

---

### 4. **QuantumHeader** (Header Dépliable)
**Fichier** : `src/components/QuantumHeader.jsx`

#### 🎯 **Rôle**
- **Header intelligent** : Se déplie au survol
- **Saisie intégrée** : Champ de message dans le header
- **Effets quantiques** : Animations et glow

#### 🔧 **Fonctionnement**
```javascript
const QuantumHeader = ({ glowIntensity, onSendMessage, inputMessage, setInputMessage, isTyping }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const headerRef = useRef(null);

  // Gestion du dépliage au survol
  const handleMouseEnter = () => {
    setIsExpanded(true);
    setHovered(true);
  };

  const handleMouseLeave = () => {
    setTimeout(() => {
      if (!headerRef.current?.matches(':hover')) {
        setIsExpanded(false);
        setHovered(false);
      }
    }, 300);
  };

  return (
    <div 
      ref={headerRef}
      className="relative bg-black/40 backdrop-blur-xl border border-cyber-blue/30 rounded-2xl p-6 transition-all duration-300"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: isExpanded ? 'scale(1.02)' : 'scale(1)',
        boxShadow: hovered 
          ? `0 0 40px rgba(0, 255, 255, ${glowIntensity * 0.5})`
          : `0 0 20px rgba(0, 255, 255, ${glowIntensity * 0.3})`
      }}
    >
      {/* Header compact */}
      <div className="flex items-center justify-between">
        <div className="text-cyber-blue font-bold">
          🤖 QUANTUM SECURITY ASSISTANT
        </div>
        <div className="text-xs text-gray-400">
          {isExpanded ? '▼' : '▶'}
        </div>
      </div>

      {/* Zone de saisie (dépliée) */}
      {isExpanded && (
        <div className="mt-4 space-y-4">
          <div className="relative">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && onSendMessage()}
              placeholder="Ask me about cybersecurity threats, vulnerabilities, or security best practices..."
              className="w-full px-4 py-3 bg-black/50 border border-cyber-blue/30 rounded-lg text-white placeholder-gray-400 focus:border-cyber-blue focus:outline-none"
              disabled={isTyping}
            />
            <button
              onClick={onSendMessage}
              disabled={isTyping || !inputMessage.trim()}
              className="absolute right-2 top-2 px-4 py-1 bg-cyber-blue text-white rounded-lg hover:bg-cyber-blue/80 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isTyping ? '...' : 'Send'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

## 🔌 Backend Architecture

### **API Endpoints**

#### 1. **GET /api/status**
```python
@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        backend: 'ONLINE',
        database: f'{len(messages_db)} MESSAGES',
        models: f'{len(models_db)} ACTIFS',
        timestamp: time.time()
    })
```

#### 2. **GET /api/models**
```python
@app.route('/api/models', methods=['GET'])
def get_models():
    return jsonify({
        current_model: 'gpt-4o-mini',
        available_models: ['gpt-4o-mini', 'gpt-3.5-turbo', 'claude-3-sonnet']
    })
```

#### 3. **POST /api/chat**
```python
@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.get_json()
    message = data.get('message', '')
    
    # Simulation de réponse IA
    response = f"Je suis votre assistant cybersécurité. Voici ma réponse à votre question: '{message}'."
    
    return jsonify({
        response: response,
        sources: [
            'https://www.cisa.gov/news',
            'https://owasp.org/',
            'https://portswigger.net/web-security/'
        ]
    })
```

---

## 🔄 Flux de Données Complet

### **1. Navigation Utilisateur**
```
User Click Navbar → CyberLayout.setState() → renderActiveView() → Component Render
```

### **2. Chat IA**
```
User Input → QuantumHeader → ThreeDChat.handleSendMessage() → Backend API → Response → Update Messages
```

### **3. Lab Generation**
```
User Prompt → VulnLabGenerator.generateLab() → Backend API → Lab Data → Display Lab → User Commands
```

### **4. Settings**
```
User Change → Settings.handleSettingChange() → localStorage → UI Update
```

---

## 🎨 CSS et Animations 3D

### **Variables CSS**
```css
:root {
  --cyber-blue: #00ffff;
  --cyber-purple: #ff00ff;
  --cyber-green: #00ff00;
  --cyber-pink: #ff0080;
  --cyber-yellow: #ffff00;
}
```

### **Animations 3D**
```css
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

@keyframes glow {
  0%, 100% { box-shadow: 0 0 10px rgba(0, 255, 255, 0.5); }
  50% { box-shadow: 0 0 20px rgba(0, 255, 255, 0.8); }
}
```

---

## 📱 Responsive Design

### **Desktop (≥768px)**
- Navbar complète avec tous les éléments
- Sidebar fixe à gauche
- Contenu principal optimisé

### **Mobile (<768px)**
- Menu hamburger pour la navbar
- Sidebar caché par défaut
- Navigation mobile optimisée

---

## 🚀 Performance Optimisations

### **Frontend**
- **Lazy Loading** : Chargement des composants à la demande
- **Memoization** : Mémorisation des calculs coûteux
- **Virtual Scrolling** : Pour les longues listes de messages

### **Backend**
- **Connection Pooling** : Réutilisation des connexions
- **Caching** : Mise en cache des réponses
- **Rate Limiting** : Limitation des requêtes

---

Cette architecture complète permet une expérience utilisateur fluide avec des effets 3D impressionnants tout en maintenant une structure de code maintenable et évolutive.
