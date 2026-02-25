import React, { useState, useEffect } from 'react';

const ThreeDIAAvatar = ({ isSpeaking, isThinking }) => {
  const [particles, setParticles] = useState([...Array(50)].map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    speed: Math.random() * 0.2 + 0.05,
    opacity: 0.5
  })));

  const [points] = useState([...Array(12)].map((_, i) => ({
    id: i,
    angle: (i * Math.PI * 2) / 12,
    radius: 60
  })));

  // Animation des particules avec mouvement sinusoïdal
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

  return (
    <div className="relative w-48 h-48">
      {/* 50 particules avec mouvement sinusoïdal */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map(particle => (
          <div
            key={particle.id}
            className="absolute bg-cyber-blue rounded-full"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              opacity: particle.opacity,
              boxShadow: '0 0 4px rgba(0, 255, 255, 0.5)',
              transition: 'opacity 0.05s linear'
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 flex items-center justify-center"
           style={{
             transform: 'perspective(1000px)',
             transformStyle: 'preserve-3d'
           }}>
        
        <div className={`w-32 h-32 rounded-full relative transition-all duration-1000 ${
          isSpeaking ? 'scale-110' : isThinking ? 'animate-pulse' : 'scale-100'
        }`}
             style={{
               background: 'linear-gradient(135deg, #00ffff, #bc13fe)',
               boxShadow: `0 0 40px rgba(0, 255, 255, 0.8), inset 0 0 20px rgba(0, 255, 255, 0.3)`
             }}>
          
          <div className="absolute inset-2 rounded-full bg-black/40 backdrop-blur-sm"></div>
          
          {/* Réseaux neuronaux : 12 points animés en orbite */}
          <div className="absolute inset-0 animate-spin-slow">
            {points.map((point) => (
              <div
                key={point.id}
                className="absolute w-2 h-2 bg-white rounded-full"
                style={{
                  left: `${50 + Math.cos(point.angle) * point.radius}%`,
                  top: `${50 + Math.sin(point.angle) * point.radius}%`,
                  boxShadow: '0 0 10px #ffffff',
                  opacity: 0.8
                }}
              />
            ))}
          </div>

          <div
            className="absolute -inset-4 rounded-full border border-cyber-blue/20 animate-spin-fast"
            style={{ borderStyle: 'dashed' }}
          />
        </div>
      </div>
    </div>
  );
};

export default ThreeDIAAvatar;
