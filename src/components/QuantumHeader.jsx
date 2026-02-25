import React, { useState, useRef, useEffect } from 'react';

const QuantumHeader = ({ glowIntensity, onSendMessage, inputMessage = '', setInputMessage, isTyping = false }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [localInput, setLocalInput] = useState(inputMessage || '');
  const headerRef = useRef(null);
  const timeoutRef = useRef(null);

  // Synchroniser avec le input parent
  useEffect(() => {
    setLocalInput(inputMessage || '');
  }, [inputMessage]);

  // Effet de suivi de la souris
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (headerRef.current) {
        const rect = headerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Vérifier si la souris est dans le composant
        if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
          setMousePosition({ x, y });
          setIsHovered(true);
          setIsExpanded(true);
          
          // Annuler le timeout existant
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }
        } else {
          setIsHovered(false);
          // Délai avant de rétracter
          timeoutRef.current = setTimeout(() => {
            setIsExpanded(false);
          }, 300);
        }
      }
    };

    const handleMouseLeave = () => {
      setIsHovered(false);
      timeoutRef.current = setTimeout(() => {
        setIsExpanded(false);
      }, 300);
    };

    const handleMouseEnter = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setIsHovered(true);
      setIsExpanded(true);
    };

    document.addEventListener('mousemove', handleMouseMove);
    
    if (headerRef.current) {
      headerRef.current.addEventListener('mouseenter', handleMouseEnter);
      headerRef.current.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (headerRef.current) {
        headerRef.current.removeEventListener('mouseenter', handleMouseEnter);
        headerRef.current.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, []);

  // Gérer l'envoi du message
  const handleSendMessage = () => {
    const message = localInput || '';
    if (message.trim && !isTyping) {
      setInputMessage(message);
      setLocalInput('');
      if (onSendMessage) {
        onSendMessage(message);
      }
    }
  };

  // Gérer les touches
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Effet de particules au survol
  const particles = Array(30).fill(0).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    speed: Math.random() * 0.5 + 0.1
  }));

  return (
    <div 
      ref={headerRef}
      className="relative overflow-hidden transition-all duration-500 ease-out"
      style={{
        width: isExpanded ? '100%' : 'auto',
        maxWidth: isExpanded ? '100%' : '800px',
        margin: isExpanded ? '0 auto' : '0',
        transform: `perspective(1000px) rotateX(${isExpanded ? '0deg' : '5deg'})`,
        transformStyle: 'preserve-3d'
      }}
    >
      {/* Header Principal */}
      <div 
        className="bg-black/40 backdrop-blur-xl border border-cyber-blue/30 rounded-2xl shadow-2xl transition-all duration-500 cursor-pointer"
        style={{
          boxShadow: `
            0 0 40px rgba(0, 255, 255, ${glowIntensity * 0.3}),
            inset 0 0 20px rgba(0, 255, 255, ${glowIntensity * 0.1}),
            ${isExpanded ? '0 0 60px rgba(0, 255, 255, 0.5)' : ''}
          `
        }}
      >
        {/* Contenu Compact */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Logo 3D */}
            <div className="relative w-12 h-12">
              <div 
                className="absolute inset-0 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-full animate-spin"
                style={{
                  animationDuration: '4s',
                  boxShadow: `0 0 20px rgba(0, 255, 255, ${glowIntensity})`
                }}
              >
                <div className="w-full h-full flex items-center justify-center text-white font-bold text-xs">
                  QSA
                </div>
              </div>
              {/* Anneau orbital */}
              <div 
                className="absolute inset-0 rounded-full border border-cyber-blue/30"
                style={{
                  transform: 'rotate(-45deg)',
                  animation: 'spin 3s linear infinite'
                }}
              ></div>
            </div>
            
            {/* Titre */}
            <div>
              <h2 
                className="text-2xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent transition-all duration-300"
                style={{
                  textShadow: `0 0 20px rgba(0, 255, 255, ${glowIntensity})`,
                  fontSize: isExpanded ? '2.5rem' : '2rem'
                }}
              >
                QUANTUM SECURITY ASSISTANT
              </h2>
              <p 
                className="text-gray-300 transition-all duration-300"
                style={{
                  opacity: isExpanded ? 1 : 0.8,
                  fontSize: isExpanded ? '1.1rem' : '1rem'
                }}
              >
                Advanced AI-powered cybersecurity analysis and threat detection
              </p>
            </div>
          </div>

          {/* Indicateur d'état */}
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-cyber-green rounded-full animate-pulse"></div>
              <span className="text-cyber-green text-sm font-mono">ACTIVE</span>
            </div>
            {isExpanded && (
              <div className="text-cyber-blue text-sm font-mono">
                EXPANDED
              </div>
            )}
          </div>
        </div>

        {/* Zone de saisie intégrée (visible quand développé) */}
        <div 
          className="overflow-hidden transition-all duration-500"
          style={{
            maxHeight: isExpanded ? '600px' : '0px',
            opacity: isExpanded ? 1 : 0
          }}
        >
          <div className="pt-6 border-t border-cyber-blue/20">
            {/* Zone de saisie principale */}
            <div className="mb-6">
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={localInput}
                  onChange={(e) => {
                    setLocalInput(e.target.value);
                    setInputMessage(e.target.value);
                  }}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me about cybersecurity threats, vulnerabilities, or security best practices..."
                  className="flex-1 bg-black/50 border border-cyber-blue/30 rounded-xl px-4 py-3 text-white placeholder-cyber-blue/50 focus:outline-none focus:border-cyber-blue focus:bg-black/30 transition-all"
                  style={{
                    boxShadow: `inset 0 0 20px rgba(0, 255, 255, ${glowIntensity * 0.1})`
                  }}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!localInput.trim() || isTyping}
                  className="px-6 py-3 bg-gradient-to-r from-cyber-blue to-cyber-purple text-white rounded-xl font-semibold hover:from-cyber-blue/80 hover:to-cyber-purple/80 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  style={{
                    boxShadow: `0 0 20px rgba(0, 255, 255, ${glowIntensity * 0.5})`
                  }}
                >
                  {isTyping ? 'PROCESSING...' : 'SEND'}
                </button>
              </div>
            </div>

            {/* Stats en temps réel */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-black/30 backdrop-blur border border-cyber-blue/20 rounded-xl p-4">
                <div className="text-cyber-blue text-xs font-mono mb-1">NEURAL STATUS</div>
                <div className="text-white text-lg font-bold">ONLINE</div>
                <div className="text-cyber-green text-xs">Processing requests...</div>
              </div>
              
              <div className="bg-black/30 backdrop-blur border border-cyber-purple/20 rounded-xl p-4">
                <div className="text-cyber-purple text-xs font-mono mb-1">THREAT LEVEL</div>
                <div className="text-white text-lg font-bold">LOW</div>
                <div className="text-cyber-yellow text-xs">Monitoring active...</div>
              </div>
              
              <div className="bg-black/30 backdrop-blur border border-cyber-green/20 rounded-xl p-4">
                <div className="text-cyber-green text-xs font-mono mb-1">PROTECTION</div>
                <div className="text-white text-lg font-bold">ACTIVE</div>
                <div className="text-cyber-blue text-xs">All systems operational</div>
              </div>
            </div>

            {/* Fonctionnalités rapides */}
            <div className="space-y-3">
              <h3 className="text-cyber-blue font-semibold mb-3">QUICK ACTIONS:</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { icon: '🔍', label: 'Scan Network', color: 'cyber-blue' },
                  { icon: '🛡️', label: 'Security Audit', color: 'cyber-green' },
                  { icon: '🔐', label: 'Encryption', color: 'cyber-purple' },
                  { icon: '📊', label: 'Analytics', color: 'cyber-pink' }
                ].map((action, index) => (
                  <button
                    key={index}
                    className={`bg-black/30 backdrop-blur border border-${action.color}/20 rounded-xl p-3 text-${action.color} hover:bg-${action.color}/10 transition-all transform hover:scale-105`}
                  >
                    <div className="text-2xl mb-1">{action.icon}</div>
                    <div className="text-xs font-mono">{action.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Status détaillé */}
            <div className="mt-6 p-4 bg-black/30 backdrop-blur border border-cyber-blue/20 rounded-xl">
              <h3 className="text-cyber-blue font-semibold mb-3">SYSTEM STATUS:</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Firewall Status:</span>
                  <span className="text-cyber-green text-sm font-mono">ACTIVE</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Threat Detection:</span>
                  <span className="text-cyber-green text-sm font-mono">MONITORING</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">AI Model:</span>
                  <span className="text-cyber-blue text-sm font-mono">CLAUDE-3</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Response Time:</span>
                  <span className="text-cyber-purple text-sm font-mono">1.2s</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Effet de particules au survol */}
      {isHovered && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute rounded-full bg-cyber-blue"
              style={{
                left: `${mousePosition.x + (Math.random() - 0.5) * 150}px`,
                top: `${mousePosition.y + (Math.random() - 0.5) * 150}px`,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                opacity: 0.6,
                transform: 'translateZ(10px)',
                boxShadow: `0 0 ${particle.size * 3}px rgba(0, 255, 255, 0.8)`,
                animation: `float ${2 + particle.speed}s ease-in-out infinite`
              }}
            />
          ))}
        </div>
      )}

      {/* Effet de glow au survol */}
      {isHovered && (
        <div 
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(0, 255, 255, 0.2) 0%, transparent 70%)`
          }}
        />
      )}

      {/* Styles CSS */}
      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) translateX(0px);
          }
          25% {
            transform: translateY(-10px) translateX(5px);
          }
          50% {
            transform: translateY(0px) translateX(-5px);
          }
          75% {
            transform: translateY(10px) translateX(5px);
          }
        }
      `}</style>
    </div>
  );
};

export default QuantumHeader;
