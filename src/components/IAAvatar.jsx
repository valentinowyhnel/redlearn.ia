import React, { useState, useEffect } from 'react';

const IAAvatar = ({ isSpeaking, isThinking }) => {
  const [blink, setBlink] = useState(false);
  const [mouthMovement, setMouthMovement] = useState(0);

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 3000 + Math.random() * 2000);

    return () => clearInterval(blinkInterval);
  }, []);

  useEffect(() => {
    if (isSpeaking) {
      const speakInterval = setInterval(() => {
        setMouthMovement(Math.random() * 100);
      }, 100);
      return () => clearInterval(speakInterval);
    } else {
      setMouthMovement(0);
    }
  }, [isSpeaking]);

  return (
    <div className="relative w-32 h-32 mx-auto mb-6">
      {/* Glow effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-full blur-xl opacity-50 animate-pulse"></div>
      
      {/* Avatar container */}
      <div className="relative w-full h-full bg-gradient-to-br from-gray-900 to-gray-800 rounded-full border-2 border-cyber-blue/50 shadow-2xl">
        
        {/* Eyes */}
        <div className="absolute top-8 left-1/2 transform -translate-x-1/2 flex space-x-4">
          <div className={`relative w-4 h-4 bg-cyber-blue rounded-full transition-all duration-150 ${blink ? 'h-0.5' : ''}`}>
            <div className="absolute inset-0 bg-white rounded-full opacity-80 animate-pulse"></div>
          </div>
          <div className={`relative w-4 h-4 bg-cyber-blue rounded-full transition-all duration-150 ${blink ? 'h-0.5' : ''}`}>
            <div className="absolute inset-0 bg-white rounded-full opacity-80 animate-pulse"></div>
          </div>
        </div>

        {/* Mouth */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2">
          {isSpeaking ? (
            <div 
              className="w-8 h-4 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-full transition-all duration-100"
              style={{ 
                transform: `scaleY(${0.5 + mouthMovement / 200})`,
                opacity: 0.8 + mouthMovement / 500
              }}
            ></div>
          ) : (
            <div className="w-8 h-1 bg-cyber-blue/60 rounded-full"></div>
          )}
        </div>

        {/* Neural network pattern */}
        <svg className="absolute inset-0 w-full h-full rounded-full opacity-30" viewBox="0 0 100 100">
          <defs>
            <linearGradient id="neuralGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00d4ff" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
          
          {/* Neural connections */}
          <circle cx="30" cy="30" r="2" fill="url(#neuralGradient)" className="animate-pulse" />
          <circle cx="70" cy="30" r="2" fill="url(#neuralGradient)" className="animate-pulse" style={{ animationDelay: '0.5s' }} />
          <circle cx="50" cy="50" r="2" fill="url(#neuralGradient)" className="animate-pulse" style={{ animationDelay: '1s' }} />
          <circle cx="30" cy="70" r="2" fill="url(#neuralGradient)" className="animate-pulse" style={{ animationDelay: '1.5s' }} />
          <circle cx="70" cy="70" r="2" fill="url(#neuralGradient)" className="animate-pulse" style={{ animationDelay: '2s' }} />
          
          <line x1="30" y1="30" x2="70" y2="30" stroke="url(#neuralGradient)" strokeWidth="0.5" opacity="0.5" />
          <line x1="30" y1="30" x2="50" y2="50" stroke="url(#neuralGradient)" strokeWidth="0.5" opacity="0.5" />
          <line x1="70" y1="30" x2="50" y2="50" stroke="url(#neuralGradient)" strokeWidth="0.5" opacity="0.5" />
          <line x1="50" y1="50" x2="30" y2="70" stroke="url(#neuralGradient)" strokeWidth="0.5" opacity="0.5" />
          <line x1="50" y1="50" x2="70" y2="70" stroke="url(#neuralGradient)" strokeWidth="0.5" opacity="0.5" />
        </svg>

        {/* Thinking indicator */}
        {isThinking && (
          <div className="absolute -top-2 -right-2">
            <div className="w-6 h-6 bg-cyber-purple rounded-full animate-ping"></div>
            <div className="absolute top-0 right-0 w-6 h-6 bg-cyber-purple rounded-full animate-pulse"></div>
          </div>
        )}
      </div>

      {/* Status text */}
      <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-cyber-blue font-mono">
        {isSpeaking ? 'SPEAKING' : isThinking ? 'THINKING' : 'READY'}
      </div>
    </div>
  );
};

export default IAAvatar;
