import React from 'react';

const ThreeDIAAvatar = ({ isSpeaking, isThinking }) => {
  return (
    <div className="relative w-32 h-32">
      {/* 3D Container */}
      <div className="absolute inset-0 flex items-center justify-center"
           style={{
             transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)',
             transformStyle: 'preserve-3d',
             transition: 'transform 0.6s ease'
           }}>
        
        {/* Core Sphere */}
        <div className={`w-24 h-24 rounded-full relative ${
          isSpeaking 
            ? 'bg-gradient-to-r from-cyber-blue via-cyber-purple to-cyber-pink animate-pulse' 
            : isThinking 
            ? 'bg-gradient-to-r from-cyber-green via-cyber-blue to-cyber-purple animate-spin' 
            : 'bg-gradient-to-r from-cyber-blue to-cyber-purple'
        }`}
             style={{
               boxShadow: `
                 0 0 40px rgba(0, 255, 255, 0.8),
                 inset 0 0 20px rgba(255, 255, 255, 0.3),
                 0 0 60px rgba(0, 255, 255, 0.4)
               `,
               animation: isSpeaking ? 'pulse 2s infinite' : isThinking ? 'spin 3s linear' : 'none'
             }}>
          
          {/* Inner Core */}
          <div className="absolute inset-2 rounded-full bg-black/50 backdrop-blur-sm"></div>
          
          {/* Energy Rings */}
          <div className="absolute inset-0 rounded-full border-2 border-cyber-blue/50 animate-ping"></div>
          <div className="absolute inset-0 rounded-full border border-cyber-purple/30 animate-ping" style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute inset-0 rounded-full border border-cyber-pink/20 animate-ping" style={{ animationDelay: '1s' }}></div>
          
          {/* Neural Network Lines */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="neuralGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00ffff" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#ff00ff" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#00ff00" stopOpacity="0.4" />
              </linearGradient>
            </defs>
            
            {/* Neural Pathways */}
            <path
              d="M 20 50 Q 50 20 80 50"
              fill="none"
              stroke="url(#neuralGradient)"
              strokeWidth="0.5"
              opacity={isSpeaking ? 1 : 0.3}
              className={isSpeaking ? 'animate-pulse' : ''}
            />
            <path
              d="M 20 50 Q 50 80 80 50"
              fill="none"
              stroke="url(#neuralGradient)"
              strokeWidth="0.5"
              opacity={isSpeaking ? 1 : 0.3}
              className={isSpeaking ? 'animate-pulse' : ''}
              style={{ animationDelay: '0.2s' }}
            />
            <path
              d="M 50 20 L 50 80"
              fill="none"
              stroke="url(#neuralGradient)"
              strokeWidth="0.5"
              opacity={isSpeaking ? 1 : 0.3}
              className={isSpeaking ? 'animate-pulse' : ''}
              style={{ animationDelay: '0.4s' }}
            />
            <path
              d="M 20 50 L 80 50"
              fill="none"
              stroke="url(#neuralGradient)"
              strokeWidth="0.5"
              opacity={isSpeaking ? 1 : 0.3}
              className={isSpeaking ? 'animate-pulse' : ''}
              style={{ animationDelay: '0.6s' }}
            />
            
            {/* Neural Nodes */}
            {[20, 50, 80].map((x, i) => (
              <circle
                key={i}
                cx={x}
                cy={50}
                r="2"
                fill="#00ffff"
                opacity={isSpeaking ? 1 : 0.5}
                className={isSpeaking ? 'animate-ping' : ''}
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
            {[20, 50, 80].map((y, i) => (
              <circle
                key={`y-${i}`}
                cx={50}
                cy={y}
                r="2"
                fill="#ff00ff"
                opacity={isSpeaking ? 1 : 0.5}
                className={isSpeaking ? 'animate-ping' : ''}
                style={{ animationDelay: `${i * 0.2 + 0.3}s` }}
              />
            ))}
            
            {/* Center Node */}
            <circle
              cx="50"
              cy="50"
              r="4"
              fill="#ffffff"
              opacity={isSpeaking ? 1 : 0.8}
              className={isSpeaking ? 'animate-pulse' : ''}
            />
          </svg>
          
          {/* Holographic Effect */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-t from-transparent via-cyber-blue/10 to-cyber-blue/20 animate-pulse"></div>
          
          {/* Data Stream Particles */}
          {isSpeaking && (
            <div className="absolute inset-0">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-1 h-1 bg-cyber-blue rounded-full"
                  style={{
                    left: `${50 + Math.cos((i * Math.PI) / 4) * 40}%`,
                    top: `${50 + Math.sin((i * Math.PI) / 4) * 40}%`,
                    animation: `orbit 2s linear infinite`,
                    animationDelay: `${i * 0.25}s`
                  }}
                />
              ))}
            </div>
          )}
        </div>
        
        {/* Outer Glow Rings */}
        <div className="absolute -inset-4 rounded-full border border-cyber-blue/20 animate-pulse"></div>
        <div className="absolute -inset-8 rounded-full border border-cyber-purple/10 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute -inset-12 rounded-full border border-cyber-pink/5 animate-pulse" style={{ animationDelay: '1s' }}></div>
        
        {/* Floating Particles */}
        <div className="absolute inset-0">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-cyber-blue rounded-full opacity-60"
              style={{
                left: `${50 + Math.cos((i * Math.PI * 2) / 12) * 60}%`,
                top: `${50 + Math.sin((i * Math.PI * 2) / 12) * 60}%`,
                animation: `float 3s ease-in-out infinite`,
                animationDelay: `${i * 0.25}s`,
                boxShadow: '0 0 6px rgba(0, 255, 255, 0.8)'
              }}
            />
          ))}
        </div>
      </div>
      
      {/* Status Indicator */}
      <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
        <div className={`w-3 h-3 rounded-full ${
          isSpeaking 
            ? 'bg-cyber-green animate-pulse' 
            : isThinking 
            ? 'bg-cyber-yellow animate-pulse' 
            : 'bg-cyber-blue'
        }`}
             style={{
               boxShadow: `0 0 10px ${
                 isSpeaking ? '#00ff00' : 
                 isThinking ? '#ffff00' : 
                 '#00ffff'
               }`
             }}></div>
      </div>
    </div>
  );
};

export default ThreeDIAAvatar;
