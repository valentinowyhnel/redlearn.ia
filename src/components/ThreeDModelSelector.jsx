import React, { useState, useEffect } from 'react';

const ThreeDModelSelector = ({ onModelChange, currentModel }) => {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);
  const [hoveredModel, setHoveredModel] = useState(null);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    fetchModels();
    const interval = setInterval(() => {
      setRotation(prev => (prev + 1) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const fetchModels = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/models');
      const data = await response.json();
      // Transformer les modèles en objets avec les propriétés nécessaires
      const transformedModels = (data.available_models || []).map((modelName, index) => ({
        key: modelName,
        name: modelName,
        is_current: modelName === data.current_model,
        type: 'neural'
      }));
      setModels(transformedModels);
    } catch (error) {
      console.error('Error fetching models:', error);
      // En cas d'erreur, utiliser des modèles par défaut
      setModels([
        { key: 'gpt-4o-mini', name: 'gpt-4o-mini', is_current: true, type: 'neural' },
        { key: 'gpt-3.5-turbo', name: 'gpt-3.5-turbo', is_current: false, type: 'neural' },
        { key: 'claude-3-sonnet', name: 'claude-3-sonnet', is_current: false, type: 'neural' }
      ]);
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
      <div className="bg-black/40 backdrop-blur-xl border border-cyber-blue/30 rounded-2xl p-6"
           style={{
             boxShadow: `
               0 0 30px rgba(0, 255, 255, 0.3),
               inset 0 0 15px rgba(0, 255, 255, 0.1)
             `
           }}>
        <div className="flex items-center justify-center h-32">
          <div className="flex flex-col items-center space-y-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyber-blue"></div>
            <span className="text-cyber-blue text-sm">Loading models...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black/40 backdrop-blur-xl border border-cyber-blue/30 rounded-2xl p-6"
         style={{
           boxShadow: `
             0 0 30px rgba(0, 255, 255, 0.3),
             inset 0 0 15px rgba(0, 255, 255, 0.1)
           `
         }}>
      {/* 3D Header */}
      <div className="text-center mb-6">
        <h3 className="text-lg font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent mb-2">
          NEURAL CORE
        </h3>
        <div className="w-full h-1 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-full"></div>
      </div>

      {/* Current Model Display */}
      {currentModel && (
        <div className="mb-6 p-4 bg-black/30 backdrop-blur rounded-xl border border-cyber-blue/20"
             style={{
               boxShadow: `inset 0 0 20px rgba(0, 255, 255, 0.2)`
             }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {/* 3D Model Icon */}
              <div className="relative w-10 h-10">
                <div className="absolute inset-0 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-full"
                     style={{
                       transform: `perspective(100px) rotateY(${rotation}deg)`,
                       transformStyle: 'preserve-3d',
                       boxShadow: `0 0 15px rgba(0, 255, 255, 0.5)`
                     }}>
                  <div className="w-full h-full flex items-center justify-center text-white font-bold text-xs">
                    AI
                  </div>
                </div>
                {/* Orbit Ring */}
                <div className="absolute inset-0 rounded-full border border-cyber-blue/30"
                     style={{
                       transform: `rotate(${-rotation * 2}deg)`,
                       animation: 'spin 3s linear infinite'
                     }}></div>
              </div>
              
              <div>
                <div className="font-medium text-white">{currentModel.name || 'Unknown'}</div>
                <div className="text-xs text-cyber-blue">{currentModel.provider || 'Local'}</div>
                <div className="text-xs text-cyber-purple">{currentModel.type || 'neural'}</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-cyber-green rounded-full animate-pulse"></div>
              <span className="text-cyber-green text-xs font-mono">ACTIVE</span>
            </div>
          </div>
        </div>
      )}

      {/* Model List */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-cyber-blue/70">AVAILABLE NEURAL NETWORKS:</h4>
        {models.map((model, index) => (
          <div
            key={model.key}
            className={`p-4 rounded-xl border transition-all duration-300 transform hover:scale-105 cursor-pointer ${
              model.is_current
                ? 'bg-gradient-to-r from-cyber-blue/20 to-cyber-purple/20 border-cyber-blue/50'
                : 'bg-black/30 backdrop-blur border-gray-700/50 hover:border-cyber-purple/50'
            }`}
            onMouseEnter={() => setHoveredModel(model.key)}
            onMouseLeave={() => setHoveredModel(null)}
            onClick={() => !model.is_current && handleModelSwitch(model.key)}
            style={{
              boxShadow: hoveredModel === model.key 
                ? `0 0 25px rgba(255, 0, 255, 0.5), inset 0 0 15px rgba(255, 0, 255, 0.2)`
                : model.is_current 
                ? `0 0 15px rgba(0, 255, 255, 0.3), inset 0 0 10px rgba(0, 255, 255, 0.1)`
                : 'inset 0 0 10px rgba(0, 0, 0, 0.3)'
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {/* 3D Model Icon */}
                <div className="relative w-8 h-8">
                  <div className={`absolute inset-0 rounded-full ${
                    model.is_current 
                      ? 'bg-gradient-to-r from-cyber-blue to-cyber-purple' 
                      : 'bg-gradient-to-r from-gray-600 to-gray-700'
                  }`}
                       style={{
                         transform: `perspective(100px) rotateY(${rotation + index * 45}deg)`,
                         transformStyle: 'preserve-3d',
                         boxShadow: model.is_current 
                           ? `0 0 10px rgba(0, 255, 255, 0.5)`
                           : 'none'
                       }}>
                    <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                      {model.name ? model.name.charAt(0).toUpperCase() : 'M'}
                    </div>
                  </div>
                  {/* Orbit Ring */}
                  <div className="absolute inset-0 rounded-full border border-cyber-blue/20"
                       style={{
                         transform: `rotate(${-rotation * 2}deg)`,
                         animation: `spin ${3 + index * 0.5}s linear infinite`
                       }}></div>
                </div>
                
                <div className="flex-1">
                  <div className="font-medium text-white text-sm">{model.name || 'Unknown Model'}</div>
                  <div className="text-xs text-gray-400">{model.provider || 'Local'}</div>
                  <div className="text-xs text-cyber-purple mt-1">{model.type || 'neural'}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {model.strengths ? model.strengths.slice(0, 2).join(', ') : 'Basic capabilities'}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {model.is_current ? (
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-cyber-green rounded-full animate-pulse"></div>
                    <span className="text-cyber-green text-xs font-mono">ACTIVE</span>
                  </div>
                ) : (
                  <button
                    className={`px-3 py-1 text-xs rounded-full border transition-all transform hover:scale-105 ${
                      switching
                        ? 'bg-gray-700 text-gray-400 border-gray-600'
                        : 'bg-cyber-purple/20 text-cyber-purple border-cyber-purple/50 hover:bg-cyber-purple/30'
                    }`}
                    style={{
                      boxShadow: !switching && hoveredModel === model.key 
                        ? `0 0 15px rgba(255, 0, 255, 0.5)` 
                        : 'none'
                    }}
                  >
                    {switching ? 'SWITCHING...' : 'ACTIVATE'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {models.length === 0 && (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-700/50 rounded-full flex items-center justify-center">
            <span className="text-2xl">🤖</span>
          </div>
          <p className="text-gray-400 text-sm">No neural networks available</p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-cyber-blue/20">
        <div className="text-center">
          <div className="text-xs text-cyber-blue/70 font-mono">QUANTUM NEURAL INTERFACE</div>
          <div className="text-xs text-gray-500 mt-1">v3.0.1 • ENHANCED AI CORE</div>
        </div>
      </div>
    </div>
  );
};

export default ThreeDModelSelector;
