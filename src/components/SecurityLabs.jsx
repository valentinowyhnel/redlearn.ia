import React, { useState, useEffect } from 'react';

const SecurityLabs = () => {
  const [labs, setLabs] = useState([]);
  const [selectedLab, setSelectedLab] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // Categories et niveaux de difficulté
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

  // Formulaire de génération
  const [labForm, setLabForm] = useState({
    topic: '',
    skill_level: 'intermediate',
    category: '',
    custom_requirements: ''
  });

  useEffect(() => {
    fetchLabs();
  }, []);

  const fetchLabs = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/labs');
      const data = await response.json();
      setLabs(data.labs || []);
    } catch (error) {
      console.error('Error fetching labs:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateLab = async () => {
    if (!labForm.topic.trim()) {
      alert('Veuillez entrer un sujet pour le laboratoire');
      return;
    }

    setGenerating(true);
    try {
      const params = new URLSearchParams();
      params.append('topic', labForm.topic);
      params.append('skill_level', labForm.skill_level);
      if (labForm.category) params.append('category', labForm.category);
      if (labForm.custom_requirements) params.append('custom_requirements', labForm.custom_requirements);

      const response = await fetch(`http://localhost:8000/api/labs/generate?${params}`, {
        method: 'POST'
      });

      if (response.ok) {
        const newLab = await response.json();
        setSelectedLab(newLab);
        setShowGenerator(false);
        setLabForm({ topic: '', skill_level: 'intermediate', category: '', custom_requirements: '' });
      } else {
        console.error('Failed to generate lab');
      }
    } catch (error) {
      console.error('Error generating lab:', error);
    } finally {
      setGenerating(false);
    }
  };

  const selectLab = async (labId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/labs/${labId}`);
      if (response.ok) {
        const lab = await response.json();
        setSelectedLab(lab);
        setCurrentStep(0);
        setShowHint(false);
        setShowSolution(false);
      }
    } catch (error) {
      console.error('Error fetching lab:', error);
    }
  };

  const getDifficultyColor = (level) => {
    const diff = difficultyLevels.find(d => d.value === level);
    return diff ? diff.color : 'text-gray-400';
  };

  const getCategoryLabel = (category) => {
    const cat = categories.find(c => c.value === category);
    return cat ? cat.label : category;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyber-blue"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent">
            Laboratoires de Sécurité
          </h2>
          <p className="text-gray-400 mt-2">
            Entraînez-vous avec des scénarios de sécurité adaptés à votre niveau
          </p>
        </div>
        <button
          onClick={() => setShowGenerator(true)}
          className="px-4 py-2 bg-cyber-blue text-white rounded-lg hover:bg-cyber-blue/80 transition-colors"
        >
          + Créer un Lab
        </button>
      </div>

      {/* Modal de génération */}
      {showGenerator && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass-card p-6 w-full max-w-2xl">
            <h3 className="text-xl font-bold text-cyber-blue mb-4">Générer un Laboratoire</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Sujet du laboratoire *
                </label>
                <input
                  type="text"
                  value={labForm.topic}
                  onChange={(e) => setLabForm({...labForm, topic: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyber-blue focus:outline-none"
                  placeholder="Ex: Injection SQL, Analyse de malware, Pentest web..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Niveau de difficulté
                  </label>
                  <select
                    value={labForm.skill_level}
                    onChange={(e) => setLabForm({...labForm, skill_level: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyber-blue focus:outline-none"
                  >
                    {difficultyLevels.map(level => (
                      <option key={level.value} value={level.value}>{level.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Catégorie (optionnel)
                  </label>
                  <select
                    value={labForm.category}
                    onChange={(e) => setLabForm({...labForm, category: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyber-blue focus:outline-none"
                  >
                    <option value="">Toutes catégories</option>
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Requirements spécifiques (optionnel)
                </label>
                <textarea
                  value={labForm.custom_requirements}
                  onChange={(e) => setLabForm({...labForm, custom_requirements: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-cyber-blue focus:outline-none"
                  rows={3}
                  placeholder="Focus sur un aspect particulier, outils spécifiques, etc."
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowGenerator(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={generateLab}
                disabled={generating}
                className="px-4 py-2 bg-cyber-blue text-white rounded-lg hover:bg-cyber-blue/80 transition-colors disabled:opacity-50"
              >
                {generating ? 'Génération...' : 'Générer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Liste des labs ou lab sélectionné */}
      {!selectedLab ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {labs.map((lab) => (
            <div
              key={lab.id}
              className="glass-card p-4 cursor-pointer hover:border-cyber-purple/50 transition-all"
              onClick={() => selectLab(lab.id)}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-white">{lab.title}</h3>
                <span className={`text-xs px-2 py-1 rounded ${getDifficultyColor(lab.difficulty)}`}>
                  {difficultyLevels.find(d => d.value === lab.difficulty)?.label}
                </span>
              </div>
              
              <p className="text-gray-400 text-sm mb-3 line-clamp-2">{lab.description}</p>
              
              <div className="flex items-center justify-between text-xs">
                <span className="text-cyber-purple">{getCategoryLabel(lab.category)}</span>
                <span className="text-gray-500">{lab.estimated_time} min</span>
              </div>
              
              <div className="mt-3">
                <div className="flex flex-wrap gap-1">
                  {lab.tools_required.slice(0, 3).map((tool, index) => (
                    <span key={index} className="text-xs px-2 py-1 bg-gray-700 text-gray-300 rounded">
                      {tool}
                    </span>
                  ))}
                  {lab.tools_required.length > 3 && (
                    <span className="text-xs px-2 py-1 bg-gray-700 text-gray-300 rounded">
                      +{lab.tools_required.length - 3}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header du lab */}
          <div className="glass-card p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">{selectedLab.title}</h2>
                <p className="text-gray-300 mb-4">{selectedLab.description}</p>
                
                <div className="flex flex-wrap gap-4 text-sm">
                  <span className={`px-3 py-1 rounded ${getDifficultyColor(selectedLab.difficulty)}`}>
                    {difficultyLevels.find(d => d.value === selectedLab.difficulty)?.label}
                  </span>
                  <span className="px-3 py-1 bg-cyber-purple/20 text-cyber-purple rounded">
                    {getCategoryLabel(selectedLab.category)}
                  </span>
                  <span className="px-3 py-1 bg-gray-700 text-gray-300 rounded">
                    {selectedLab.estimated_time} minutes
                  </span>
                </div>
              </div>
              
              <button
                onClick={() => setSelectedLab(null)}
                className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
              >
                ← Retour
              </button>
            </div>

            {/* Objectifs d'apprentissage */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-cyber-blue mb-2">Objectifs d'apprentissage</h3>
              <ul className="list-disc list-inside text-gray-300 space-y-1">
                {selectedLab.learning_objectives.map((objective, index) => (
                  <li key={index}>{objective}</li>
                ))}
              </ul>
            </div>

            {/* Prérequis */}
            {selectedLab.prerequisites.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-cyber-blue mb-2">Prérequis</h3>
                <ul className="list-disc list-inside text-gray-300 space-y-1">
                  {selectedLab.prerequisites.map((prereq, index) => (
                    <li key={index}>{prereq}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Outils requis */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-cyber-blue mb-2">Outils requis</h3>
              <div className="flex flex-wrap gap-2">
                {selectedLab.tools_required.map((tool, index) => (
                  <span key={index} className="px-3 py-1 bg-gray-700 text-gray-300 rounded">
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Étapes du laboratoire */}
          <div className="glass-card p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-cyber-blue">Étapes du laboratoire</h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="px-3 py-1 bg-yellow-600/20 text-yellow-400 rounded hover:bg-yellow-600/30 transition-colors"
                >
                  💡 Indice
                </button>
                <button
                  onClick={() => setShowSolution(!showSolution)}
                  className="px-3 py-1 bg-red-600/20 text-red-400 rounded hover:bg-red-600/30 transition-colors"
                >
                  📋 Solution
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {selectedLab.steps.map((step, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    currentStep === index
                      ? 'bg-cyber-blue/10 border-cyber-blue'
                      : currentStep > index
                      ? 'bg-green-900/20 border-green-600'
                      : 'bg-gray-800/50 border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-white">
                      Étape {step.step}: {step.description}
                    </h4>
                    <button
                      onClick={() => setCurrentStep(index)}
                      className="px-2 py-1 text-xs bg-cyber-purple/20 text-cyber-purple rounded hover:bg-cyber-purple/30"
                    >
                      {currentStep === index ? 'Actuel' : currentStep > index ? '✓' : '→'}
                    </button>
                  </div>

                  {currentStep === index && (
                    <div className="space-y-3 mt-3">
                      {step.commands && step.commands.length > 0 && (
                        <div>
                          <h5 className="text-sm font-medium text-gray-300 mb-1">Commandes:</h5>
                          <div className="bg-black/50 p-2 rounded font-mono text-sm text-green-400">
                            {step.commands.map((cmd, cmdIndex) => (
                              <div key={cmdIndex}>{cmd}</div>
                            ))}
                          </div>
                        </div>
                      )}

                      {step.expected_output && (
                        <div>
                          <h5 className="text-sm font-medium text-gray-300 mb-1">Résultat attendu:</h5>
                          <div className="bg-black/50 p-2 rounded text-sm text-gray-300">
                            {step.expected_output}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Indices */}
            {showHint && selectedLab.hints.length > 0 && (
              <div className="mt-6 p-4 bg-yellow-900/20 border border-yellow-600/30 rounded-lg">
                <h4 className="font-medium text-yellow-400 mb-2">Indices:</h4>
                <div className="space-y-2">
                  {selectedLab.hints.map((hint, index) => (
                    <div key={index} className="text-yellow-200 text-sm">
                      {index + 1}. {hint}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Solution */}
            {showSolution && (
              <div className="mt-6 p-4 bg-red-900/20 border border-red-600/30 rounded-lg">
                <h4 className="font-medium text-red-400 mb-2">Solution:</h4>
                <div className="text-red-200 whitespace-pre-wrap">
                  {selectedLab.solution}
                </div>
              </div>
            )}
          </div>

          {/* Références */}
          {selectedLab.references.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-cyber-blue mb-3">Références</h3>
              <div className="space-y-2">
                {selectedLab.references.map((ref, index) => (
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
          )}
        </div>
      )}
    </div>
  );
};

export default SecurityLabs;
