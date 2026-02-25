import React, { useState, Suspense, lazy } from 'react';
import CyberNavbar from './CyberNavbar';

const Dashboard = lazy(() => import('./Dashboard'));
const ThreeDChat = lazy(() => import('./ThreeDChat'));
const Labs = lazy(() => import('./Labs'));
const VulnLabGenerator = lazy(() => import('./VulnLabGenerator'));
const AILabGenerator = lazy(() => import('./AILabGenerator'));
const Quiz = lazy(() => import('./Quiz'));
const Settings = lazy(() => import('./Settings'));

const CyberLayout = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const renderActiveView = () => {
    return (
      <Suspense fallback={
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyber-blue"></div>
        </div>
      }>
        {(() => {
          switch (activeView) {
            case 'dashboard':
              return <Dashboard />;
            case 'ia-chat':
              return <ThreeDChat />;
            case 'vuln-labs':
              return <VulnLabGenerator />;
            case 'ai-labs':
              return <AILabGenerator />;
            case 'old-labs':
              return <Labs />;
            case 'quiz':
              return <Quiz />;
            case 'settings':
              return <Settings />;
            default:
              return <Dashboard />;
          }
        })()}
      </Suspense>
    );
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <CyberNavbar activeView={activeView} setActiveView={setActiveView} />
      
      {/* Main Content */}
      <div className="flex h-full">
        {/* Sidebar - Optionnel latéral */}
        {sidebarOpen && (
          <div className="hidden lg:block w-80 min-h-screen bg-black/60 backdrop-blur-xl border-r border-cyber-blue/20 overflow-y-auto">
            <div className="p-6">
              <h2 className="text-lg font-semibold text-cyber-blue mb-4">Panneau de Contrôle</h2>
              
              {/* Status System */}
              <div className="space-y-4 mb-6">
                <div className="p-4 bg-black/40 border border-cyber-blue/30 rounded-lg">
                  <h3 className="text-sm font-medium text-cyber-blue mb-2">Status Système</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-400">Backend</span>
                      <span className="text-xs text-cyber-green">ONLINE</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-400">Database</span>
                      <span className="text-xs text-cyber-purple">98 RESOURCES</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-400">AI Models</span>
                      <span className="text-xs text-cyber-blue">4 ACTIFS</span>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="p-4 bg-black/40 border border-cyber-purple/30 rounded-lg">
                  <h3 className="text-sm font-medium text-cyber-purple mb-2">Actions Rapides</h3>
                  <div className="space-y-2">
                    <button 
                      onClick={() => setActiveView('dashboard')}
                      className={`w-full px-3 py-2 text-sm rounded-lg transition-all ${
                        activeView === 'dashboard'
                          ? 'bg-cyber-blue text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-cyber-blue hover:text-white'
                      }`}
                    >
                      🏠️ Dashboard
                    </button>
                    <button 
                      onClick={() => setActiveView('ia-chat')}
                      className={`w-full px-3 py-2 text-sm rounded-lg transition-all ${
                        activeView === 'ia-chat'
                          ? 'bg-cyber-blue text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-cyber-blue hover:text-white'
                      }`}
                    >
                      🤖 AI Assistant
                    </button>
                    <button 
                      onClick={() => setActiveView('vuln-labs')}
                      className={`w-full px-3 py-2 text-sm rounded-lg transition-all ${
                        activeView === 'vuln-labs'
                          ? 'bg-cyber-blue text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-cyber-blue hover:text-white'
                      }`}
                    >
                      🛡️ Vuln Labs
                    </button>
                    <button 
                      onClick={() => setActiveView('quiz')}
                      className={`w-full px-3 py-2 text-sm rounded-lg transition-all ${
                        activeView === 'quiz'
                          ? 'bg-cyber-blue text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-cyber-blue hover:text-white'
                      }`}
                    >
                      📝 Quiz
                    </button>
                  </div>
                </div>

                {/* System Info */}
                <div className="p-4 bg-black/40 border border-cyber-green/30 rounded-lg">
                  <h3 className="text-sm font-medium text-cyber-green mb-2">Informations</h3>
                  <div className="space-y-2 text-xs text-gray-400">
                    <div>Version: v2.0.1</div>
                    <div>Mode: Production</div>
                    <div>Uptime: 99.9%</div>
                    <div>Users: 1,247</div>
                    <div>Security Level: HIGH</div>
                  </div>
                </div>
              </div>

              {/* Toggle Sidebar */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="w-full px-3 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-all"
              >
                {sidebarOpen ? 'Masquer le panneau' : 'Afficher le panneau'}
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto">
            {renderActiveView()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CyberLayout;
