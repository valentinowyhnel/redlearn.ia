import React, { useState, useEffect } from 'react';
import LabAssistant from './LabAssistant';

const AILabGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedLab, setGeneratedLab] = useState(null);
  const [showBinary, setShowBinary] = useState(false);
  const [binaryText, setBinaryText] = useState('');
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');

  const categories = [
    { value: 'web_security', label: 'Sécurité Web' },
    { value: 'network_security', label: 'Sécurité Réseau' },
    { value: 'cryptography', label: 'Cryptographie' },
    { value: 'forensics', label: 'Forensique' },
    { value: 'reverse_engineering', label: 'Reverse Engineering' },
    { value: 'mobile_security', label: 'Sécurité Mobile' },
    { value: 'cloud_security', label: 'Sécurité Cloud' },
    { value: 'iot_security', label: 'Sécurité IoT' }
  ];

  const difficultyLevels = [
    { value: 'beginner', label: 'Débutant', color: 'text-green-400' },
    { value: 'intermediate', label: 'Intermédiaire', color: 'text-yellow-400' },
    { value: 'advanced', label: 'Avancé', color: 'text-orange-400' },
    { value: 'expert', label: 'Expert', color: 'text-red-400' }
  ];

  // Effet d'animation binaire
  useEffect(() => {
    if (showBinary) {
      const interval = setInterval(() => {
        const binary = Array(100).fill(0).map(() => Math.random() > 0.5 ? '1' : '0').join('');
        setBinaryText(binary);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [showBinary]);

  // Simulation de génération avec étapes
  const generateLab = async () => {
    if (!prompt.trim()) {
      alert('Veuillez décrire le laboratoire que vous souhaitez créer');
      return;
    }

    setIsGenerating(true);
    setShowBinary(true);
    setProgress(0);
    setGeneratedLab(null);

    const steps = [
      { text: 'Analyse du prompt...', duration: 2000 },
      { text: 'Génération du scénario...', duration: 3000 },
      { text: 'Création des étapes...', duration: 2500 },
      { text: 'Ajout des indices...', duration: 2000 },
      { text: 'Préparation de la solution...', duration: 3000 },
      { text: 'Finalisation du laboratoire...', duration: 2000 }
    ];

    let currentProgress = 0;
    for (const step of steps) {
      setCurrentStep(step.text);
      await new Promise(resolve => setTimeout(resolve, step.duration));
      currentProgress += 100 / steps.length;
      setProgress(Math.min(currentProgress, 95));
    }

    // Appel au backend pour générer le laboratoire
    try {
      setCurrentStep('Génération par l\'IA du backend...');
      const response = await fetch('http://localhost:8000/api/labs/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: prompt,
          skill_level: 'intermediate'
        })
      });

      if (!response.ok) throw new Error('Erreur backend');
      const data = await response.json();

      // Adaptation des données pour le frontend (le backend renvoie déjà la structure SecurityLab)
      const lab = {
        ...data,
        id: data.lab_id || `generated-${Date.now()}`,
        generated_at: new Date().toISOString()
      };

      setCurrentStep('Laboratoire créé avec succès!');
      await new Promise(resolve => setTimeout(resolve, 1000));

      setGeneratedLab(lab);
      setProgress(100);
      setShowBinary(false);
      setIsGenerating(false);
      setCurrentStep('');
    } catch (error) {
      console.error('Error generating lab:', error);
      alert('Erreur lors de la génération du lab par le backend. Utilisation du mode local.');

      const lab = createGeneratedLab(prompt);
      setGeneratedLab(lab);
      setProgress(100);
      setShowBinary(false);
      setIsGenerating(false);
      setCurrentStep('');
    }
  };

  const createGeneratedLab = (userPrompt) => {
    // Simuler la génération basée sur le prompt
    const promptLower = userPrompt.toLowerCase();
    
    let category = 'web_security';
    let difficulty = 'intermediate';
    let title = `Laboratoire: ${userPrompt}`;
    let description = `Laboratoire personnalisé basé sur: ${userPrompt}`;
    
    // Détection automatique de catégorie
    if (promptLower.includes('réseau') || promptLower.includes('network')) {
      category = 'network_security';
      title = `Lab Réseau: ${userPrompt}`;
    } else if (promptLower.includes('crypto') || promptLower.includes('chiffrement')) {
      category = 'cryptography';
      title = `Lab Crypto: ${userPrompt}`;
    } else if (promptLower.includes('forensique') || promptLower.includes('forensics')) {
      category = 'forensics';
      title = `Lab Forensique: ${userPrompt}`;
    } else if (promptLower.includes('mobile')) {
      category = 'mobile_security';
      title = `Lab Mobile: ${userPrompt}`;
    } else if (promptLower.includes('cloud')) {
      category = 'cloud_security';
      title = `Lab Cloud: ${userPrompt}`;
    } else if (promptLower.includes('iot')) {
      category = 'iot_security';
      title = `Lab IoT: ${userPrompt}`;
    }

    // Détection de difficulté
    if (promptLower.includes('débutant') || promptLower.includes('simple') || promptLower.includes('basic')) {
      difficulty = 'beginner';
    } else if (promptLower.includes('expert') || promptLower.includes('avancé') || promptLower.includes('complexe')) {
      difficulty = 'advanced';
    }

    return {
      id: `generated-${Date.now()}`,
      title,
      description,
      category,
      difficulty,
      estimated_time: difficulty === 'beginner' ? 30 : difficulty === 'expert' ? 90 : 60,
      learning_objectives: [
        `Comprendre les concepts de ${userPrompt}`,
        `Maîtriser les techniques associées`,
        `Appliquer les meilleures pratiques`
      ],
      prerequisites: [
        'Notions de base en cybersécurité',
        'Environnement de test configuré'
      ],
      tools_required: getToolsForCategory(category),
      steps: generateSteps(category, userPrompt),
      hints: [
        'Commencez par analyser l\'environnement',
        'Utilisez les outils recommandés',
        'Documentez chaque étape',
        'Vérifiez vos résultats'
      ],
      solution: `Solution détaillée pour le laboratoire sur ${userPrompt}. Cette solution inclut les commandes spécifiques, les résultats attendus et les explications techniques nécessaires.`,
      references: [
        'https://owasp.org/',
        'https://portswigger.net/',
        'Documentation technique spécifique au domaine'
      ],
      generated_at: new Date().toISOString()
    };
  };

  const getToolsForCategory = (category) => {
    const tools = {
      web_security: ['Navigateur web', 'Burp Suite', 'OWASP ZAP'],
      network_security: ['Wireshark', 'Nmap', 'tcpdump'],
      cryptography: ['OpenSSL', 'GnuPG', 'John the Ripper'],
      forensics: ['Autopsy', 'Volatility', 'ExifTool'],
      reverse_engineering: ['Ghidra', 'IDA Pro', 'x64dbg'],
      mobile_security: ['ADB', 'Frida', 'MobSF'],
      cloud_security: ['AWS CLI', 'Azure CLI', 'Terraform'],
      iot_security: ['Wireshark', 'Firmware Analysis Tools', 'Bus Pirate']
    };
    return tools[category] || ['Terminal', 'Éditeur de texte'];
  };

  const generateSteps = (category, prompt) => {
    const baseSteps = [
      {
        step: 1,
        description: 'Préparation de l\'environnement',
        commands: ['# Configuration initiale', '# Vérification des outils'],
        expected_output: 'Environnement prêt pour l\'analyse'
      },
      {
        step: 2,
        description: `Analyse de ${prompt}`,
        commands: ['# Commandes d\'analyse spécifiques', '# Collecte d\'informations'],
        expected_output: 'Données collectées avec succès'
      },
      {
        step: 3,
        description: 'Exploitation et test',
        commands: ['# Tests de sécurité', '# Validation des résultats'],
        expected_output: 'Tests complétés, résultats documentés'
      }
    ];

    return baseSteps;
  };

  const resetGenerator = () => {
    setPrompt('');
    setGeneratedLab(null);
    setShowBinary(false);
    setProgress(0);
    setCurrentStep('');
  };

  const getDifficultyColor = (level) => {
    const diff = difficultyLevels.find(d => d.value === level);
    return diff ? diff.color : 'text-gray-400';
  };

  const getCategoryLabel = (category) => {
    const cat = categories.find(c => c.value === category);
    return cat ? cat.label : category;
  };

  return (
    <div className="min-h-screen futuristic-bg p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent mb-2">
            AI Security Lab Generator
          </h1>
          <p className="text-gray-300 text-lg">
            Décrivez votre laboratoire de sécurité et laissez l'IA le créer pour vous
          </p>
        </div>

        {/* Zone de génération */}
        {!generatedLab && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Zone principale */}
            <div className="lg:col-span-2">
              <div className="glass-card p-8">
                {/* Zone de prompt */}
                <div className="mb-6">
                  <label className="block text-cyber-blue font-semibold mb-3">
                    Décrivez le laboratoire que vous souhaitez créer
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full h-32 px-4 py-3 bg-gray-900/50 border border-cyber-purple/30 rounded-lg text-white placeholder-gray-400 focus:border-cyber-purple focus:outline-none resize-none"
                    placeholder="Ex: Je veux un lab sur l'injection SQL avec une base de données MySQL, niveau intermédiaire..."
                    disabled={isGenerating}
                  />
                </div>

                {/* Options rapides */}
                <div className="mb-6">
                  <p className="text-cyber-blue font-semibold mb-3">Suggestions rapides:</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      'Injection SQL basique',
                      'Analyse de paquets réseau',
                      'Scan de vulnérabilités web',
                      'Forensique de fichiers',
                      'Configuration SSH sécurisée',
                      'Audit de configuration cloud',
                      'Analyse de malware Android',
                      'Test de pénétration IoT'
                    ].map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => setPrompt(suggestion)}
                        disabled={isGenerating}
                        className="px-3 py-2 bg-cyber-purple/20 text-cyber-purple rounded-lg hover:bg-cyber-purple/30 transition-colors text-sm disabled:opacity-50"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bouton de génération */}
                <button
                  onClick={generateLab}
                  disabled={isGenerating || !prompt.trim()}
                  className="w-full py-4 bg-gradient-to-r from-cyber-blue to-cyber-purple text-white font-semibold rounded-lg hover:from-cyber-blue/80 hover:to-cyber-purple/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGenerating ? 'Génération en cours...' : '🚀 Générer le Laboratoire'}
                </button>
              </div>

              {/* Animation binaire pendant la génération */}
              {showBinary && (
                <div className="glass-card p-8 mt-6">
                  <div className="text-center">
                    <div className="mb-4">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-cyber-blue"></div>
                    </div>
                    <h3 className="text-cyber-blue font-semibold mb-2">{currentStep}</h3>
                    <div className="w-full bg-gray-700 rounded-full h-2 mb-4">
                      <div 
                        className="bg-gradient-to-r from-cyber-blue to-cyber-purple h-2 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <div className="font-mono text-xs text-cyber-green opacity-80 h-4">
                      {binaryText}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Assistant IA */}
            <div className="lg:col-span-1">
              <LabAssistant 
                isGenerating={isGenerating}
                currentStep={currentStep}
                progress={progress}
              />
            </div>
          </div>
        )}

      {/* Laboratoire généré */}
        {generatedLab && (
          <div className="max-w-6xl mx-auto">
            {/* Header du lab */}
            <div className="glass-card p-6 mb-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">{generatedLab.title}</h2>
                  <p className="text-gray-300 mb-4">{generatedLab.description}</p>
                  
                  <div className="flex flex-wrap gap-4 text-sm">
                    <span className={`px-3 py-1 rounded ${getDifficultyColor(generatedLab.difficulty)}`}>
                      {difficultyLevels.find(d => d.value === generatedLab.difficulty)?.label}
                    </span>
                    <span className="px-3 py-1 bg-cyber-purple/20 text-cyber-purple rounded">
                      {getCategoryLabel(generatedLab.category)}
                    </span>
                    <span className="px-3 py-1 bg-gray-700 text-gray-300 rounded">
                      {generatedLab.estimated_time} minutes
                    </span>
                    <span className="px-3 py-1 bg-green-600/20 text-green-400 rounded">
                      🤖 Généré par IA
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={resetGenerator}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  ← Nouveau Lab
                </button>
              </div>

              {/* Objectifs et prérequis */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-cyber-blue mb-2">Objectifs d'apprentissage</h3>
                  <ul className="list-disc list-inside text-gray-300 space-y-1">
                    {generatedLab.learning_objectives.map((objective, index) => (
                      <li key={index}>{objective}</li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-cyber-blue mb-2">Prérequis</h3>
                  <ul className="list-disc list-inside text-gray-300 space-y-1">
                    {generatedLab.prerequisites.map((prereq, index) => (
                      <li key={index}>{prereq}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Outils requis */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-cyber-blue mb-2">Outils requis</h3>
                <div className="flex flex-wrap gap-2">
                  {generatedLab.tools_required.map((tool, index) => (
                    <span key={index} className="px-3 py-1 bg-gray-700 text-gray-300 rounded">
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Étapes du laboratoire */}
            <div className="glass-card p-6">
              <h3 className="text-xl font-semibold text-cyber-blue mb-4">Étapes du laboratoire</h3>
              <div className="space-y-4">
                {generatedLab.steps.map((step, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border border-gray-700 bg-gray-800/30"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-white">
                        Étape {step.step}: {step.description}
                      </h4>
                      <span className="text-cyber-green text-sm">✓ À compléter</span>
                    </div>

                    {step.commands && (
                      <div className="mt-3">
                        <h5 className="text-sm font-medium text-gray-300 mb-1">Commandes:</h5>
                        <div className="bg-black/50 p-2 rounded font-mono text-sm text-green-400">
                          {step.commands.map((cmd, cmdIndex) => (
                            <div key={cmdIndex}>{cmd}</div>
                          ))}
                        </div>
                      </div>
                    )}

                    {step.expected_output && (
                      <div className="mt-3">
                        <h5 className="text-sm font-medium text-gray-300 mb-1">Résultat attendu:</h5>
                        <div className="bg-black/50 p-2 rounded text-sm text-gray-300">
                          {step.expected_output}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Indices et solution */}
            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-cyber-blue mb-3">💡 Indices</h3>
                <div className="space-y-2">
                  {generatedLab.hints.map((hint, index) => (
                    <div key={index} className="text-yellow-200 text-sm">
                      {index + 1}. {hint}
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-cyber-blue mb-3">📋 Solution</h3>
                <div className="text-gray-300 text-sm">
                  {generatedLab.solution}
                </div>
              </div>
            </div>

            {/* Références */}
            <div className="glass-card p-6 mt-6">
              <h3 className="text-lg font-semibold text-cyber-blue mb-3">🔗 Références</h3>
              <div className="space-y-2">
                {generatedLab.references.map((ref, index) => (
                  <a
                    key={index}
                    href={ref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-cyber-purple hover:text-cyber-blue transition-colors"
                  >
                    🔗 {ref}
                  </a>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="text-center mt-8 text-gray-400 text-sm">
              Laboratoire généré le {new Date(generatedLab.generated_at).toLocaleString()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AILabGenerator;
