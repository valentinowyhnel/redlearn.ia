import React, { useState, useEffect, useRef } from 'react';
import ThreeDIAAvatar from './ThreeDIAAvatar';
import { speakText, stopSpeaking, loadVoices } from './VoiceSynthesis';
import ThreeDModelSelector from './ThreeDModelSelector';
import ScrollFix from './ScrollFix';
import QuantumHeader from './QuantumHeader';

const ThreeDChat = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: 'Welcome to the future of cybersecurity AI! I am your advanced security assistant.',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [currentModel, setCurrentModel] = useState(null);
  const [hoveredMessage, setHoveredMessage] = useState(null);
  const [particles, setParticles] = useState([]);
  const [glowIntensity, setGlowIntensity] = useState(0.5);
  const messagesEndRef = useRef(null);

  // Effet 3D avec particules
  useEffect(() => {
    const newParticles = Array(50).fill(0).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      z: Math.random() * 100,
      speed: Math.random() * 0.5 + 0.1,
      size: Math.random() * 3 + 1,
      opacity: Math.random() * 0.5 + 0.2
    }));
    setParticles(newParticles);
  }, []);

  // Animation des particules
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

  // Animation de glow pulsant
  useEffect(() => {
    const interval = setInterval(() => {
      setGlowIntensity(prev => Math.sin(Date.now() * 0.002) * 0.3 + 0.7);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    loadVoices();
    fetchCurrentModel();
  }, []);

  const fetchCurrentModel = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/models');
      const data = await response.json();
      if (data.current_model) {
        setCurrentModel(data.current_model);
      }
    } catch (error) {
      console.error('Error fetching current model:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage || !inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: inputMessage }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      const aiResponse = {
        id: Date.now() + 1,
        type: 'ai',
        content: data.response,
        timestamp: new Date().toLocaleTimeString(),
        sources: data.sources || []
      };

      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);

      setIsSpeaking(true);
      if (voiceEnabled) {
        speakText(aiResponse.content, () => {
          setIsSpeaking(false);
        });
      } else {
        setTimeout(() => setIsSpeaking(false), 3000);
      }
    } catch (error) {
      console.error('Error:', error);
      let errorMessage = 'Sorry, I am having trouble connecting to the backend.';
      
      if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Backend server is not running. Please start the backend server first.';
      }
      
      const errorResponse = {
        id: Date.now() + 1,
        type: 'ai',
        content: errorMessage,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, errorResponse]);
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled(!voiceEnabled);
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    }
  };

  const getMessageClass = (message) => {
    const baseClass = 'p-4 rounded-2xl transform transition-all duration-300 hover:scale-105';
    if (message.type === 'user') {
      return baseClass + ' bg-gradient-to-r from-cyber-blue/20 to-cyber-purple/20 border border-cyber-blue/30 ml-auto max-w-70%';
    }
    return baseClass + ' bg-gradient-to-r from-cyber-green/20 to-cyber-blue/20 border border-cyber-green/30 max-w-70%';
  };

  const getBoxShadow = (intensity, inner = false) => {
    const baseIntensity = inner ? intensity * 0.1 : intensity * 0.3;
    const innerShadow = inner ? 'inset 0 0 20px rgba(0, 255, 255, ' + baseIntensity + ')' : '';
    const outerShadow = '0 0 40px rgba(0, 255, 255, ' + baseIntensity + ')';
    return inner ? innerShadow : outerShadow;
  };

  return (
    <div className="min-h-screen futuristic-bg relative">
      <ScrollFix />
      
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-cyan-900/20"></div>
        
        <div className="absolute inset-0">
          {particles.map(particle => (
            <div
              key={particle.id}
              className="absolute rounded-full bg-cyber-blue"
              style={{
                left: particle.x + '%',
                top: particle.y + '%',
                width: particle.size + 'px',
                height: particle.size + 'px',
                opacity: particle.opacity,
                transform: 'translateZ(' + particle.z + 'px)',
                boxShadow: '0 0 ' + (particle.size * 2) + 'px rgba(0, 255, 255, ' + particle.opacity + ')',
              }}
            />
          ))}
        </div>

        <div className="absolute inset-0 opacity-30">
          <div className="h-full w-full" style={{
            backgroundImage: 'linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
            transform: 'perspective(1000px) rotateX(60deg)',
          }}></div>
        </div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col overflow-y-auto">
        <div className="w-80 m-4">
          <div className="h-full bg-black/40 backdrop-blur-xl border border-cyber-blue/30 rounded-2xl p-6 shadow-2xl transform-gpu"
               style={{
                 boxShadow: getBoxShadow(glowIntensity) + ', ' + getBoxShadow(glowIntensity, true)
               }}>
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent mb-2">
                NEXUS AI
              </h1>
              <p className="text-xs text-gray-400 font-mono">v3.0.1 • NEURAL NETWORK</p>
            </div>

            <div className="flex justify-center mb-6">
              <div className="relative w-32 h-32"
                   style={{
                     transform: 'perspective(1000px) rotateY(0deg)',
                     transformStyle: 'preserve-3d',
                     transition: 'transform 0.3s ease'
                   }}>
                <div className="w-32 h-32 relative"
                     style={{
                       transform: 'translateZ(50px)',
                       boxShadow: '0 0 30px rgba(0, 255, 255, ' + glowIntensity + ')'
                     }}>
                  <ThreeDIAAvatar isSpeaking={isSpeaking} isThinking={isTyping} />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-black/30 backdrop-blur border border-cyber-blue/20 rounded-xl p-4"
                   style={{
                     boxShadow: 'inset 0 0 20px rgba(0, 255, 255, ' + (glowIntensity * 0.2) + ')'
                   }}>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-cyber-blue/70 font-mono">NEURAL STATUS</span>
                  <span className="text-cyber-green font-mono">ONLINE</span>
                </div>
              </div>

              <div className="bg-black/30 backdrop-blur border border-cyber-purple/20 rounded-xl p-4"
                   style={{
                     boxShadow: 'inset 0 0 20px rgba(255, 0, 255, ' + (glowIntensity * 0.2) + ')'
                   }}>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-cyber-purple/70 font-mono">VOICE MATRIX</span>
                  <button
                    onClick={toggleVoice}
                    className={`px-3 py-1 rounded-full text-xs font-mono transition-all transform hover:scale-105 ${
                      voiceEnabled
                        ? 'bg-cyber-purple/30 text-cyber-purple border border-cyber-purple/50'
                        : 'bg-gray-700 text-gray-400 border border-gray-600'
                    }`}
                  >
                    {voiceEnabled ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>
              </div>

              <div className="bg-black/30 backdrop-blur border border-cyber-green/20 rounded-xl p-4"
                   style={{
                     boxShadow: 'inset 0 0 20px rgba(0, 255, 0, ' + (glowIntensity * 0.2) + ')'
                   }}>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-cyber-green/70 font-mono">BACKEND LINK</span>
                  <span className="text-cyber-pink font-mono">DATABASE</span>
                </div>
              </div>

              <div className="bg-black/30 backdrop-blur border border-cyber-pink/20 rounded-xl p-4"
                   style={{
                     boxShadow: 'inset 0 0 20px rgba(255, 0, 255, ' + (glowIntensity * 0.2) + ')'
                   }}>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-cyber-pink/70 font-mono">DATABASE</span>
                  <span className="text-cyber-yellow font-mono">98 RESOURCES</span>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <ThreeDModelSelector onModelChange={setCurrentModel} currentModel={currentModel} />
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col m-4 min-h-0 overflow-y-auto">
          <div className="mb-4">
            <QuantumHeader 
              glowIntensity={glowIntensity}
              onSendMessage={handleSendMessage}
              inputMessage={inputMessage}
              setInputMessage={setInputMessage}
              isTyping={isTyping}
            />
          </div>

          <div className="flex-1 bg-black/40 backdrop-blur-xl border border-cyber-blue/30 rounded-2xl p-6 mb-4 overflow-y-auto custom-scrollbar"
               style={{
                 boxShadow: getBoxShadow(glowIntensity) + ', ' + getBoxShadow(glowIntensity, true)
               }}>
            <div className="h-full overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={getMessageClass(message)}
                  onMouseEnter={() => setHoveredMessage(message.id)}
                  onMouseLeave={() => setHoveredMessage(null)}
                  style={{
                    boxShadow: hoveredMessage === message.id 
                      ? `0 0 40px rgba(0, 255, 255, ${glowIntensity * 0.6}), inset 0 0 20px rgba(0, 255, 255, ${glowIntensity * 0.2})`
                      : `0 0 20px rgba(0, 255, 255, ${glowIntensity * 0.2})`,
                    transform: hoveredMessage === message.id
                      ? `perspective(1000px) rotateY(${message.type === 'user' ? '-10deg' : '10deg'}) rotateX(5deg) scale(1.05)`
                      : `perspective(1000px) rotateY(${message.type === 'user' ? '5deg' : '-5deg'})`
                  }}
                >
                  <div className="flex items-start space-x-3">
                    <div className="text-2xl">
                      {message.type === 'user' ? '👤' : '🤖'}
                    </div>
                    <div className="flex-1">
                      <p className="text-white text-sm leading-relaxed">{message.content}</p>
                      {message.sources && message.sources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-cyber-blue/20">
                          <p className="text-xs text-cyber-blue font-mono mb-2">🔗 SOURCES:</p>
                          {message.sources.map((source, index) => (
                            <div key={index} className="text-xs text-cyber-purple font-mono truncate">
                              {source}
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="text-xs text-gray-400 mt-2 font-mono">
                        {message.timestamp}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex items-center space-x-2 text-cyber-blue">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyber-blue"></div>
                  <span className="text-sm">AI is processing...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThreeDChat;
