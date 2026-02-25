import React from 'react';

const Sidebar = ({ activeView, setActiveView }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'ia-chat', label: 'IA Chat', icon: '🤖' },
    { id: 'labs', label: 'Vuln Labs', icon: '🛡️' },
    { id: 'ai-labs', label: 'AI Lab Generator', icon: '🔬' },
    { id: 'quiz', label: 'Quiz', icon: '📝' },
  ];

  return (
    <aside className="w-64 glass-card m-4 h-fit relative z-20">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent mb-8">
          CyberLab
        </h1>
        
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`sidebar-item ${activeView === item.id ? 'active' : ''}`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
