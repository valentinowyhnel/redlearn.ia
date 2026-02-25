import React, { useState, useMemo } from 'react';
import { FixedSizeList as List } from 'react-window';

const getDifficultyColor = (difficulty) => {
  switch (difficulty) {
    case 'Beginner': return 'text-green-400';
    case 'Intermediate': return 'text-yellow-400';
    case 'Advanced': return 'text-red-400';
    default: return 'text-gray-400';
  }
};

const Row = ({ index, style, data }) => {
  const { labs, handleLabStart } = data;
  const lab = labs[index];
  return (
    <div style={style} className="pr-4 pb-4">
      <div className="lab-card h-full bg-black/40 backdrop-blur border border-cyber-blue/30 rounded-xl p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-white">{lab.title}</h3>
          {lab.status === 'locked' && <span>🔒</span>}
        </div>
        <p className="text-gray-300 text-xs mb-3 truncate">{lab.description}</p>
        <div className="flex justify-between items-center">
          <span className={`text-xs ${getDifficultyColor(lab.difficulty)}`}>{lab.difficulty}</span>
          <button
            onClick={() => handleLabStart(lab)}
            className="px-3 py-1 bg-cyber-blue/20 text-cyber-blue rounded text-xs hover:bg-cyber-blue/30"
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
};

const Labs = () => {
  const [selectedLab, setSelectedLab] = useState(null);

  const labs = useMemo(() => [
    { id: 1, title: 'Network Scanning', description: 'Learn to use Nmap for network reconnaissance.', difficulty: 'Beginner', duration: '45 min', tags: ['Network', 'Nmap'], status: 'available' },
    { id: 2, title: 'Password Cracking', description: 'Understand password vulnerabilities.', difficulty: 'Intermediate', duration: '60 min', tags: ['Security', 'Hashes'], status: 'available' },
    { id: 3, title: 'Web App Pentesting', description: 'Discover and exploit web vulnerabilities.', difficulty: 'Advanced', duration: '90 min', tags: ['Web Security', 'XSS'], status: 'locked' },
    { id: 4, title: 'Malware Analysis', description: 'Analyze malicious software in a sandbox.', difficulty: 'Advanced', duration: '120 min', tags: ['Malware', 'Analysis'], status: 'locked' },
    { id: 5, title: 'Cryptography Basics', description: 'Learn fundamental encryption techniques.', difficulty: 'Beginner', duration: '30 min', tags: ['Encryption', 'Algorithms'], status: 'available' },
    { id: 6, title: 'Social Engineering', description: 'Understand manipulation techniques.', difficulty: 'Intermediate', duration: '40 min', tags: ['Psychology', 'Defense'], status: 'available' },
    ...Array(100).fill(0).map((_, i) => ({
      id: i + 7,
      title: `Advanced Lab #${i + 1}`,
      description: 'Advanced automated security training module.',
      difficulty: 'Advanced',
      duration: '60 min',
      tags: ['Automated', 'Training'],
      status: 'locked'
    }))
  ], []);

  const handleLabStart = (lab) => {
    if (lab.status === 'locked') {
      alert('Complete previous labs to unlock this advanced content!');
      return;
    }
    setSelectedLab(lab);
  };

  if (selectedLab) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <button onClick={() => setSelectedLab(null)} className="mb-6 text-cyber-blue flex items-center space-x-2">
          <span>← Back to Labs</span>
        </button>
        <div className="glass-card p-8 bg-black/40 backdrop-blur border border-cyber-blue/30 rounded-2xl">
          <h2 className="text-3xl font-bold text-white mb-2">{selectedLab.title}</h2>
          <p className="text-gray-300 mb-6">{selectedLab.description}</p>
          <button className="cyber-button px-6 py-2 bg-cyber-blue text-white rounded">Launch Environment</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 h-full flex flex-col p-6">
      <div className="mb-4">
        <h2 className="text-4xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent">
          Security Labs
        </h2>
        <p className="text-gray-400">Virtual Scrolling implemented with react-window.</p>
      </div>

      <div className="flex-1 min-h-[500px]">
        <List
          height={500}
          itemCount={labs.length}
          itemSize={120}
          width="100%"
          itemData={{ labs, handleLabStart }}
        >
          {Row}
        </List>
      </div>
    </div>
  );
};

export default Labs;
