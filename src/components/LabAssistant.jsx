import React, { useState, useEffect } from 'react';

const LabAssistant = ({ isGenerating, currentStep, progress }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'assistant',
      content: '👋 Je suis votre assistant IA pour la création de laboratoires de sécurité. Décrivez le lab que vous souhaitez et je le générerai pour vous!',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (isGenerating && currentStep) {
      addAssistantMessage(currentStep);
    }
  }, [currentStep, isGenerating]);

  const addAssistantMessage = (content) => {
    const newMessage = {
      id: Date.now(),
      type: 'assistant',
      content: `🔄 ${content}`,
      timestamp: new Date().toLocaleTimeString()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  return (
    <div className="glass-card p-4 h-96 flex flex-col">
      <h3 className="text-lg font-semibold text-cyber-blue mb-3">AI Security Assistant</h3>
      
      <div className="flex-1 overflow-y-auto space-y-3 mb-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`p-3 rounded-lg ${
              message.type === 'assistant'
                ? 'bg-cyber-blue/10 border border-cyber-blue/30'
                : 'bg-gray-700/50'
            }`}
          >
            <div className="flex items-start space-x-2">
              <span className="text-2xl">🤖</span>
              <div className="flex-1">
                <p className="text-sm text-gray-300">{message.content}</p>
                <span className="text-xs text-gray-500 mt-1">{message.timestamp}</span>
              </div>
            </div>
          </div>
        ))}
        
        {isGenerating && (
          <div className="flex items-center space-x-2 text-cyber-blue">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyber-blue"></div>
            <span className="text-sm">Génération en cours...</span>
          </div>
        )}
      </div>

      {/* Progress indicator */}
      {isGenerating && (
        <div className="border-t border-gray-700 pt-3">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Progression</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-cyber-blue to-cyber-purple h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="border-t border-gray-700 pt-3 mt-2">
        <div className="text-xs text-gray-400 text-center">
          💡 Je peux créer des labs sur: SQL, réseau, crypto, forensique, mobile, cloud, IoT
        </div>
      </div>
    </div>
  );
};

export default LabAssistant;
