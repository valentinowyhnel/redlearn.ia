import React, { useState, useEffect } from 'react';

const ModelSelector = ({ onModelChange, currentModel }) => {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/models');
      const data = await response.json();
      setModels(data.available_models || []);
    } catch (error) {
      console.error('Error fetching models:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModelSwitch = async (modelKey) => {
    setSwitching(true);
    try {
      const response = await fetch('http://localhost:8000/api/models/switch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ model_key: modelKey }),
      });

      if (response.ok) {
        const data = await response.json();
        onModelChange(data.current_model);
      } else {
        console.error('Failed to switch model');
      }
    } catch (error) {
      console.error('Error switching model:', error);
    } finally {
      setSwitching(false);
    }
  };

  if (loading) {
    return (
      <div className="glass-card p-4">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyber-blue"></div>
          <span className="text-gray-400">Chargement des modèles...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-4">
      <h3 className="text-lg font-semibold text-cyber-blue mb-4">Modèle IA Actuel</h3>
      
      {currentModel && (
        <div className="mb-4 p-3 bg-cyber-blue/10 rounded-lg border border-cyber-blue/30">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-white">{currentModel.name}</div>
              <div className="text-sm text-gray-400">{currentModel.provider}</div>
              <div className="text-xs text-cyber-purple">{currentModel.type}</div>
            </div>
            <div className="text-cyber-green">
              <div className="w-2 h-2 bg-cyber-green rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-400">Modèles Disponibles:</h4>
        {models.map((model) => (
          <div
            key={model.key}
            className={`p-3 rounded-lg border cursor-pointer transition-all ${
              model.is_current
                ? 'bg-cyber-blue/20 border-cyber-blue'
                : 'bg-gray-800/50 border-gray-700 hover:border-cyber-purple/50'
            }`}
            onClick={() => !model.is_current && handleModelSwitch(model.key)}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="font-medium text-white">{model.name}</div>
                <div className="text-xs text-gray-400">{model.provider}</div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {model.strengths.slice(0, 2).map((strength, index) => (
                    <span
                      key={index}
                      className="text-xs px-2 py-1 bg-cyber-purple/20 text-cyber-purple rounded"
                    >
                      {strength}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {model.is_current ? (
                  <span className="text-cyber-green text-sm">Actif</span>
                ) : (
                  <button
                    className={`px-3 py-1 text-xs rounded border ${
                      switching
                        ? 'bg-gray-700 text-gray-400 border-gray-600'
                        : 'bg-cyber-purple/20 text-cyber-purple border-cyber-purple hover:bg-cyber-purple/30'
                    }`}
                    disabled={switching}
                  >
                    {switching ? 'Changement...' : 'Choisir'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {models.length === 0 && (
        <div className="text-center py-4 text-gray-400">
          Aucun modèle IA disponible
        </div>
      )}
    </div>
  );
};

export default ModelSelector;
