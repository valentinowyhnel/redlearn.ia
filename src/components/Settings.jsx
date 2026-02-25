import React, { useState, useEffect } from 'react';

const Settings = () => {
  const [settings, setSettings] = useState(() => {
    const savedSettings = localStorage.getItem('cyberlab_settings');
    return savedSettings ? JSON.parse(savedSettings) : {
      theme: 'dark',
      language: 'fr',
      notifications: true,
      autoSave: true,
      voiceEnabled: true,
      securityLevel: 'high'
    };
  });

  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    localStorage.setItem('cyberlab_settings', JSON.stringify(settings));
  }, [settings]);

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const tabs = [
    { id: 'general', label: 'Général', icon: '⚙️' },
    { id: 'security', label: 'Sécurité', icon: '🔒' },
    { id: 'appearance', label: 'Apparence', icon: '🎨' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'advanced', label: 'Avancé', icon: '⚡' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="space-y-6">
            <div className="bg-black/40 backdrop-blur-xl border border-cyber-blue/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-cyber-blue mb-4">Paramètres Généraux</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Langue</label>
                  <select
                    value={settings.language}
                    onChange={(e) => handleSettingChange('language', e.target.value)}
                    className="w-full px-3 py-2 bg-black/50 border border-gray-600 rounded-lg text-white focus:border-cyber-blue focus:outline-none"
                  >
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                    <option value="es">Español</option>
                    <option value="de">Deutsch</option>
                    <option value="it">Italiano</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Thème</label>
                  <select
                    value={settings.theme}
                    onChange={(e) => handleSettingChange('theme', e.target.value)}
                    className="w-full px-3 py-2 bg-black/50 border border-gray-600 rounded-lg text-white focus:border-cyber-blue focus:outline-none"
                  >
                    <option value="dark">Sombre</option>
                    <option value="light">Clair</option>
                    <option value="auto">Auto</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-300">Notifications</label>
                    <p className="text-xs text-gray-500">Recevoir des alertes système</p>
                  </div>
                  <button
                    onClick={() => handleSettingChange('notifications', !settings.notifications)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.notifications
                        ? 'bg-cyber-blue text-white'
                        : 'bg-gray-600 text-gray-300'
                    }`}
                  >
                    <span className="sr-only">Toggle notifications</span>
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white transform transition-transform ${
                        settings.notifications ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    >
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="h-2 w-0.5 bg-white rounded-full"></span>
                      </span>
                    </span>
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-300">Sauvegarde automatique</label>
                    <p className="text-xs text-gray-500">Sauvegarde automatique du travail</p>
                  </div>
                  <button
                    onClick={() => handleSettingChange('autoSave', !settings.autoSave)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.autoSave
                        ? 'bg-cyber-blue text-white'
                        : 'bg-gray-600 text-gray-300'
                    }`}
                  >
                    <span className="sr-only">Toggle auto save</span>
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white transform transition-transform ${
                        settings.autoSave ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    >
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="h-2 w-0.5 bg-white rounded-full"></span>
                      </span>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-6">
            <div className="bg-black/40 backdrop-blur-xl border border-cyber-blue/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-cyber-blue mb-4">Paramètres de Sécurité</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Niveau de Sécurité</label>
                  <select
                    value={settings.securityLevel}
                    onChange={(e) => handleSettingChange('securityLevel', e.target.value)}
                    className="w-full px-3 py-2 bg-black/50 border border-gray-600 rounded-lg text-white focus:border-cyber-blue focus:outline-none"
                  >
                    <option value="low">Basique</option>
                    <option value="medium">Moyen</option>
                    <option value="high">Élevé</option>
                    <option value="critical">Critique</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-red-400 mb-4">⚠️ Zone de Sécurité</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-red-900/30 border border-red-600/50 rounded">
                  <span className="text-sm text-red-300">Mode Actuel</span>
                  <span className="text-sm text-red-400 font-mono">{settings.securityLevel.toUpperCase()}</span>
                </div>
                <div className="text-sm text-red-300">
                  <p>⚠️ Les paramètres de sécurité affectent la protection de votre système.</p>
                  <p>🔒 Modifiez-les uniquement si vous comprenez les implications.</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'appearance':
        return (
          <div className="space-y-6">
            <div className="bg-black/40 backdrop-blur-xl border border-cyber-blue/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-cyber-blue mb-4">Apparence</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Mode</label>
                  <div className="flex space-x-4">
                    <button
                      onClick={() => handleSettingChange('theme', 'light')}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        settings.theme === 'light'
                          ? 'bg-white text-black border border-gray-300'
                          : 'bg-gray-800 text-white border-gray-600'
                      }`}
                    >
                      ☀️ Clair
                    </button>
                    <button
                      onClick={() => handleSettingChange('theme', 'dark')}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        settings.theme === 'dark'
                          ? 'bg-gray-800 text-white border-gray-600'
                          : 'bg-gray-800 text-white border-gray-600'
                      }`}
                    >
                      🌙️ Sombre
                    </button>
                    <button
                      onClick={() => handleSettingChange('theme', 'auto')}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        settings.theme === 'auto'
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white border border-blue-400'
                          : 'bg-gray-800 text-white border-gray-600'
                      }`}
                    >
                      🔄 Auto
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6">
            <div className="bg-black/40 backdrop-blur-xl border border-cyber-blue/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-cyber-blue mb-4">Notifications</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-300">Notifications Push</label>
                    <p className="text-xs text-gray-500">Alertes système et mises à jour</p>
                  </div>
                  <button
                    onClick={() => handleSettingChange('notifications', !settings.notifications)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.notifications
                        ? 'bg-cyber-blue text-white'
                        : 'bg-gray-600 text-gray-300'
                    }`}
                  >
                    <span className="sr-only">Toggle notifications</span>
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white transform transition-transform ${
                        settings.notifications ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    >
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="h-2 w-0.5 bg-white rounded-full"></span>
                      </span>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'advanced':
        return (
          <div className="space-y-6">
            <div className="bg-black/40 backdrop-blur-xl border border-cyber-blue/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-cyber-blue mb-4">Paramètres Avancés</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Mode Débogage</label>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => handleSettingChange('debugMode', !settings.debugMode)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        settings.debugMode
                          ? 'bg-cyber-blue text-white'
                          : 'bg-gray-600 text-gray-300'
                      }`}
                    >
                      {settings.debugMode ? '🐛️ Actif' : '🔒 Inactif'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-yellow-400 mb-4">⚠️ Zone Avancée</h3>
              <div className="text-sm text-yellow-300">
                <p>⚠️ Ces paramètres sont destinés aux utilisateurs avancés.</p>
                <p>⚠️ Modifiez-les uniquement si vous comprenez les implications techniques.</p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-4 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-cyber-blue text-white'
                  : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default Settings;
