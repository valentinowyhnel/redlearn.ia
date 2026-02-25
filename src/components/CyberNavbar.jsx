import React, { useState, useMemo } from 'react';

const CyberNavbar = ({ activeView, setActiveView }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = useMemo(() => [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠️', description: 'Vue d\'ensemble et statistiques' },
    { id: 'ia-chat', label: 'AI Assistant', icon: '🤖', description: 'Chat IA avec header dépliable' },
    { id: 'vuln-labs', label: 'Vulnerability Labs', icon: '🛡️', description: 'Laboratoires vulnérables réalistes' },
    { id: 'ai-labs', label: 'AI Lab Generator', icon: '🔬', description: 'Générateur de labs classiques' },
    { id: 'quiz', label: 'Security Quiz', icon: '📝', description: 'Tests de connaissances' },
    { id: 'settings', label: 'Settings', icon: '⚙️', description: 'Configuration système' }
  ], []);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <nav className="bg-black/80 backdrop-blur-xl border-b border-cyber-blue/30 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">CL</span>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent">
                  CyberLab
                </h1>
                <p className="text-xs text-gray-400 hidden sm:block">
                  Plateforme de cybersécurité avancée
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeView === item.id
                    ? 'bg-gradient-to-r from-cyber-blue to-cyber-purple text-white'
                    : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                }`}
                title={item.description}
              >
                <span className="mr-2">{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700/50 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7m-7 6h7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-black/90 backdrop-blur-xl border-b border-cyber-blue/30">
            <div className="px-2 py-3 space-y-1">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeView === item.id
                      ? 'bg-gradient-to-r from-cyber-blue to-cyber-purple text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  }`}
                >
                  <span className="mr-3">{item.icon}</span>
                  <div>
                    <div className="font-medium">{item.label}</div>
                    <div className="text-xs text-gray-400">{item.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default CyberNavbar;
