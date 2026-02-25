import React, { useState, useEffect, useRef } from 'react';
import IAAvatar from './IAAvatar';
import { speakText, stopSpeaking, loadVoices } from './VoiceSynthesis';
import ModelSelector from './ModelSelector';

const IAChat = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: 'Hello! I\'m your cybersecurity AI assistant. How can I help you today?',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [currentModel, setCurrentModel] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Load voices on component mount
    loadVoices();
    
    // Check backend status
    checkBackendStatus();
    
    // Check status periodically
    const interval = setInterval(checkBackendStatus, 10000); // Every 10 seconds
    
    // Fetch current model
    fetchCurrentModel();
    
    return () => clearInterval(interval);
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

  const checkBackendStatus = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/status');
      const data = await response.json();
      
      // Update backend status
      const backendStatus = document.getElementById('backend-status');
      if (backendStatus) {
        backendStatus.textContent = 'ONLINE';
        backendStatus.className = 'text-cyber-blue font-mono';
      }
      
      // Update database status
      const dbStatus = document.getElementById('db-status');
      if (dbStatus) {
        dbStatus.textContent = `${data.database_resources} RESOURCES`;
        dbStatus.className = 'text-cyber-pink font-mono';
      }
    } catch (error) {
      // Update backend status to offline
      const backendStatus = document.getElementById('backend-status');
      if (backendStatus) {
        backendStatus.textContent = 'OFFLINE';
        backendStatus.className = 'text-red-400 font-mono';
      }
      
      const dbStatus = document.getElementById('db-status');
      if (dbStatus) {
        dbStatus.textContent = 'N/A';
        dbStatus.className = 'text-gray-400 font-mono';
      }
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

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

      // Start speaking animation and voice synthesis
      setIsSpeaking(true);

      if (voiceEnabled) {
        speakText(aiResponse.content, () => {
          setIsSpeaking(false);
        });
      } else {
        // Just animation without voice
        setTimeout(() => setIsSpeaking(false), 3000);
      }
    } catch (error) {
      console.error('Error:', error);
      let errorMessage = 'Sorry, I am having trouble connecting to the backend.';
      
      if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Backend server is not running. Please start the backend server first.';
      } else if (error.message.includes('403') || error.message.includes('401')) {
        errorMessage = 'API key issue detected. The system found resources but cannot process them with AI. You can still view the sources manually.';
      } else if (error.message.includes('500')) {
        errorMessage = 'Backend server error. The system found resources but encountered an issue processing them.';
      } else if (error.message.includes('503')) {
        errorMessage = 'Backend service is temporarily unavailable. Please try again later.';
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

  return (
    <div className="h-full flex">
      {/* AI Avatar Panel */}
      <div className="w-80 glass-card p-6 mr-6 flex flex-col">
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent mb-2">
            AI Assistant
          </h3>
          <p className="text-xs text-gray-400 font-mono">v2.0.1 • NEURAL NETWORK</p>
        </div>

        <IAAvatar isSpeaking={isSpeaking} isThinking={isTyping} />

        <div className="mt-auto space-y-3">
          <ModelSelector onModelChange={setCurrentModel} currentModel={currentModel} />
        
          <div className="glass-card p-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Status</span>
              <span className="text-cyber-blue font-mono">
                {isSpeaking ? 'SPEAKING' : isTyping ? 'PROCESSING' : 'ONLINE'}
              </span>
            </div>
          </div>

          <div className="glass-card p-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Voice</span>
              <button
                onClick={toggleVoice}
                className={`px-2 py-1 rounded text-xs font-mono transition-colors ${voiceEnabled
                    ? 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/50'
                    : 'bg-gray-700 text-gray-400 border border-gray-600'
                  }`}
              >
                {voiceEnabled ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>
          </div>

          <div className="glass-card p-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Backend Status</span>
              <span className="text-cyber-purple font-mono" id="backend-status">CHECKING...</span>
            </div>
          </div>

          <div className="glass-card p-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Database</span>
              <span className="text-cyber-pink font-mono" id="db-status">CHECKING...</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className="mb-6">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent mb-2">
            AI Security Assistant
          </h2>
          <p className="text-gray-400">Ask me anything about cybersecurity, ethical hacking, and digital protection.</p>
        </div>

        <div className="glass-card flex-1 flex flex-col p-6 mb-4">
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`${message.type === 'user'
                    ? 'chat-message-user ml-auto max-w-lg'
                    : 'chat-message-ai mr-auto max-w-lg'
                  }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="text-2xl">
                    {message.type === 'user' ? '👤' : '🤖'}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-400 mb-1">
                      {message.type === 'user' ? 'You' : 'AI Assistant'} • {message.timestamp}
                    </div>
                    <div className="text-white">
                      {message.content}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="chat-message-ai mr-auto max-w-lg">
                <div className="flex items-start space-x-3">
                  <div className="text-2xl">🤖</div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-400 mb-1">AI Assistant • typing...</div>
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-cyber-blue rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-cyber-blue rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-cyber-blue rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-dark-border pt-4">
            <div className="flex space-x-3">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask your cybersecurity question..."
                className="flex-1 bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-cyber-blue transition-colors"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                className="cyber-button disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => setInputMessage('What is phishing?')}
                className="text-xs px-3 py-1 bg-dark-bg border border-dark-border rounded-full text-gray-300 hover:border-cyber-blue transition-colors"
              >
                What is phishing?
              </button>
              <button
                onClick={() => setInputMessage('How to create strong passwords?')}
                className="text-xs px-3 py-1 bg-dark-bg border border-dark-border rounded-full text-gray-300 hover:border-cyber-blue transition-colors"
              >
                Strong passwords
              </button>
              <button
                onClick={() => setInputMessage('Explain malware types')}
                className="text-xs px-3 py-1 bg-dark-bg border border-dark-border rounded-full text-gray-300 hover:border-cyber-blue transition-colors"
              >
                Malware types
              </button>
              <button
                onClick={() => setInputMessage('Network security basics')}
                className="text-xs px-3 py-1 bg-dark-bg border border-dark-border rounded-full text-gray-300 hover:border-cyber-blue transition-colors"
              >
                Network security
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IAChat;
