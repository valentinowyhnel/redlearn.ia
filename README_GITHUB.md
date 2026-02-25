# 🔒 CyberLab AI Security Platform

Une plateforme complète d'apprentissage de la cybersécurité avec interface 3D, chat IA et laboratoires vulnérables interactifs.

## 🚀 Fonctionnalités Principales

### 🎨 Interface 3D Moderne
- **Navbar professionnelle** : Navigation fluide avec branding CyberLab
- **Avatar 3D animé** : Sphère avec réseaux neuronaux et effets néon
- **Particules flottantes** : 50 particules animées en 3D
- **Glow pulsant** : Effets lumineux dynamiques
- **Design responsive** : Adaptation mobile et desktop

### 🤖 Assistant IA Cybersécurité
- **Chat temps réel** : Communication avec le backend
- **QuantumHeader** : Header dépliable avec saisie intégrée
- **Synthèse vocale** : Lecture des réponses IA
- **Sources citées** : Liens OWASP, CISA, PortSwigger
- **Multi-modèles** : Support de différents modèles IA

### 🛡️ Laboratoires Vulnérables
- **Génération IA** : Labs vulnérables réalistes
- **Flags et commandes** : Challenges complets
- **Scénarios pédagogiques** : Apprentissage pratique
- **Multiple vulns** : SQLi, XSS, RCE, LFI, SSRF, Buffer Overflow
- **AI Lab Generator** : Création automatique de labs

### 📝 Quiz et Évaluation
- **Security Quiz** : Tests de connaissances
- **Questions interactives** : Format QCM
- **Score tracking** : Progression utilisateur
- **Thèmes variés** : Bug bounty, cloud, LLM security

### ⚙️ Configuration Système
- **Settings complets** : Général, sécurité, apparence
- **Modèles IA** : Sélection et switching
- **Notifications** : Alertes système
- **Thèmes** : Personnalisation visuelle

## 🏗️ Architecture Technique

### Frontend (React)
- **React 18** : Hooks et composants fonctionnels
- **TailwindCSS** : Styling moderne et responsive
- **CSS 3D** : Animations et transformations
- **WebSocket** : Communication temps réel

### Backend (Python)
- **Flask/HTTP Server** : API REST simple
- **CORS** : Support cross-origin
- **JSON** : Format de données standard
- **Multi-endpoints** : Status, models, chat, health

### 📁 Structure du Projet

```
tété/
├── src/
│   ├── components/          # Composants React
│   │   ├── CyberLayout.jsx    # Layout principal
│   │   ├── CyberNavbar.jsx   # Navigation
│   │   ├── ThreeDChat.jsx     # Chat IA 3D
│   │   ├── VulnLabGenerator.jsx # Labs vulnérables
│   │   └── ...
│   ├── styles/              # CSS 3D et animations
│   └── index.js            # Point d'entrée
├── simple_backend.py       # Backend Python
├── test_connection.html     # Tests de connexion
└── README.md              # Documentation
```

## 🚀 Démarrage Rapide

### Prérequis
- Node.js 16+
- Python 3.8+
- npm ou yarn

### Installation
```bash
# Installer les dépendances frontend
npm install

# Installer les dépendances backend
pip install flask flask-cors
```

### Lancement
```bash
# Démarrer le backend
python simple_backend.py

# Démarrer le frontend
npm start
```

### Accès
- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:8000
- **Tests** : test_connection.html

## 🎯 Utilisation

### 1. Navigation
- Utilisez la navbar pour naviguer entre les sections
- Dashboard pour la vue d'ensemble
- AI Assistant pour le chat cybersécurité
- Vuln Labs pour les laboratoires

### 2. Chat IA
- Tapez vos questions sur la cybersécurité
- L'avatar 3D réagit aux réponses
- Sources citées pour approfondir

### 3. Laboratoires
- Générez des labs vulnérables avec l'IA
- Résolvez les challenges et trouvez les flags
- Apprenez les techniques offensives

### 4. Configuration
- Personnalisez l'interface dans Settings
- Changez les modèles IA disponibles
- Activez/désactive les notifications

## 🔧 API Endpoints

### GET /api/status
Statut du serveur backend
```json
{
  "backend": "ONLINE",
  "database": "0 MESSAGES",
  "models": "1 ACTIF"
}
```

### GET /api/models
Modèles IA disponibles
```json
{
  "current_model": "gpt-4o-mini",
  "available_models": ["gpt-4o-mini", "gpt-3.5-turbo", "claude-3-sonnet"]
}
```

### POST /api/chat
Chat avec l'assistant IA
```json
{
  "message": "Votre question ici"
}
```

## 🎨 Personnalisation

### Thèmes et Couleurs
- Modifiez `src/index.css` pour les couleurs
- Personnalisez les variables CSS
- Adaptez les effets néon

### Avatar 3D
- Customisez `ThreeDIAAvatar.jsx`
- Changez les animations
- Modifiez les effets de glow

### Backend
- Étendez `simple_backend.py`
- Ajoutez de nouveaux endpoints
- Intégrez de vrais modèles IA

## 🤝 Contribution

1. Fork le projet
2. Créez une branche feature
3. Commitez vos changements
4. Push vers la branche
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier LICENSE pour les détails.

## 🙏 Remerciements

- **React** : Framework frontend
- **TailwindCSS** : Framework CSS
- **Flask** : Backend Python
- **OWASP** : Ressources cybersécurité
- **CISA** : Informations sur les vulnérabilités

---

**🔒 CyberLab - Votre plateforme d'apprentissage cybersécurité 3D**
