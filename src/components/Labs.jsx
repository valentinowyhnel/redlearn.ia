import React, { useState } from 'react';

const Labs = () => {
  const [selectedLab, setSelectedLab] = useState(null);

  const labs = [
    {
      id: 1,
      title: 'Network Scanning',
      description: 'Learn to use Nmap for network reconnaissance and vulnerability scanning.',
      difficulty: 'Beginner',
      duration: '45 min',
      tags: ['Network', 'Reconnaissance', 'Nmap'],
      status: 'available'
    },
    {
      id: 2,
      title: 'Password Cracking',
      description: 'Understand password vulnerabilities and learn ethical cracking techniques.',
      difficulty: 'Intermediate',
      duration: '60 min',
      tags: ['Authentication', 'Security', 'Hashes'],
      status: 'available'
    },
    {
      id: 3,
      title: 'Web Application Penetration',
      description: 'Discover and exploit common web vulnerabilities like XSS and SQL injection.',
      difficulty: 'Advanced',
      duration: '90 min',
      tags: ['Web Security', 'XSS', 'SQLi'],
      status: 'locked'
    },
    {
      id: 4,
      title: 'Malware Analysis',
      description: 'Analyze malicious software in a safe sandboxed environment.',
      difficulty: 'Advanced',
      duration: '120 min',
      tags: ['Malware', 'Reverse Engineering', 'Analysis'],
      status: 'locked'
    },
    {
      id: 5,
      title: 'Cryptography Basics',
      description: 'Learn fundamental encryption and decryption techniques.',
      difficulty: 'Beginner',
      duration: '30 min',
      tags: ['Encryption', 'Keys', 'Algorithms'],
      status: 'available'
    },
    {
      id: 6,
      title: 'Social Engineering',
      description: 'Understand psychological manipulation techniques and defense strategies.',
      difficulty: 'Intermediate',
      duration: '40 min',
      tags: ['Psychology', 'Defense', 'Awareness'],
      status: 'available'
    }
  ];

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return 'text-green-400';
      case 'Intermediate': return 'text-yellow-400';
      case 'Advanced': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getDifficultyBg = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-400/20 border-green-400/50';
      case 'Intermediate': return 'bg-yellow-400/20 border-yellow-400/50';
      case 'Advanced': return 'bg-red-400/20 border-red-400/50';
      default: return 'bg-gray-400/20 border-gray-400/50';
    }
  };

  const handleLabStart = (lab) => {
    if (lab.status === 'locked') {
      alert('Complete previous labs to unlock this advanced content!');
      return;
    }
    setSelectedLab(lab);
  };

  if (selectedLab) {
    return (
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => setSelectedLab(null)}
          className="mb-6 text-cyber-blue hover:text-cyber-purple transition-colors flex items-center space-x-2"
        >
          <span>←</span>
          <span>Back to Labs</span>
        </button>
        
        <div className="glass-card p-8">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-white mb-2">{selectedLab.title}</h2>
            <div className="flex items-center space-x-4 text-sm text-gray-400">
              <span className={getDifficultyColor(selectedLab.difficulty)}>
                {selectedLab.difficulty}
              </span>
              <span>⏱ {selectedLab.duration}</span>
            </div>
          </div>
          
          <div className="mb-6">
            <p className="text-gray-300 mb-4">{selectedLab.description}</p>
            <div className="flex flex-wrap gap-2">
              {selectedLab.tags.map((tag, index) => (
                <span 
                  key={index}
                  className="px-3 py-1 bg-cyber-blue/20 border border-cyber-blue/50 rounded-full text-xs text-cyber-blue"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          
          <div className="border-t border-dark-border pt-6">
            <h3 className="text-xl font-bold text-white mb-4">Lab Environment</h3>
            <div className="bg-dark-bg rounded-lg p-6 border border-dark-border">
              <div className="flex items-center justify-center h-32">
                <div className="text-center">
                  <div className="text-4xl mb-2">🔬</div>
                  <p className="text-gray-400">Virtual lab environment ready</p>
                  <button className="cyber-button mt-4">Start Lab Session</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-4xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent mb-2">
          Security Labs
        </h2>
        <p className="text-gray-400">Hands-on cybersecurity training in safe, virtual environments.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {labs.map((lab) => (
          <div key={lab.id} className="lab-card">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-white mb-2">{lab.title}</h3>
                <div className="flex items-center space-x-2 mb-3">
                  <span className={`px-2 py-1 text-xs rounded-full border ${getDifficultyBg(lab.difficulty)} ${getDifficultyColor(lab.difficulty)}`}>
                    {lab.difficulty}
                  </span>
                  <span className="text-xs text-gray-400">⏱ {lab.duration}</span>
                </div>
              </div>
              {lab.status === 'locked' && (
                <span className="text-2xl">🔒</span>
              )}
            </div>
            
            <p className="text-gray-300 text-sm mb-4">{lab.description}</p>
            
            <div className="flex flex-wrap gap-1 mb-4">
              {lab.tags.map((tag, index) => (
                <span 
                  key={index}
                  className="px-2 py-1 bg-dark-bg border border-dark-border rounded text-xs text-gray-400"
                >
                  {tag}
                </span>
              ))}
            </div>
            
            <button
              onClick={() => handleLabStart(lab)}
              disabled={lab.status === 'locked'}
              className={`w-full py-2 rounded-lg font-medium transition-all ${
                lab.status === 'locked' 
                  ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                  : 'cyber-button'
              }`}
            >
              {lab.status === 'locked' ? 'Locked' : 'Launch Lab'}
            </button>
          </div>
        ))}
      </div>

      <div className="glass-card p-6">
        <h3 className="text-xl font-bold text-white mb-4">Lab Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-cyber-blue mb-1">12</div>
            <div className="text-sm text-gray-400">Labs Completed</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-cyber-purple mb-1">8.5h</div>
            <div className="text-sm text-gray-400">Total Lab Time</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-cyber-pink mb-1">94%</div>
            <div className="text-sm text-gray-400">Success Rate</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Labs;
