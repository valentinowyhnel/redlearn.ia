import React, { useState, useEffect } from 'react';

const Dashboard = () => {
  const [stats, setStats] = useState([
    { label: 'Modules Completed', value: 12, total: 20, color: 'cyber-blue' },
    { label: 'Security Score', value: 85, total: 100, color: 'cyber-purple' },
    { label: 'Lab Hours', value: 24, total: 50, color: 'cyber-pink' },
    { label: 'Quiz Average', value: 92, total: 100, color: 'cyber-blue' }
  ]);

  const [progress] = useState([
    { skill: 'Network Security', level: 75, nextLevel: 'Intermediate' },
    { skill: 'Cryptography', level: 60, nextLevel: 'Advanced' },
    { skill: 'Web Security', level: 85, nextLevel: 'Expert' },
    { skill: 'Malware Analysis', level: 45, nextLevel: 'Intermediate' }
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prevStats => 
        prevStats.map(stat => ({
          ...stat,
          value: Math.min(stat.value + Math.random() * 2, stat.total)
        }))
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-4xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent mb-2">
          Dashboard
        </h2>
        <p className="text-gray-400">Welcome back! Here's your cybersecurity learning progress.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="relative z-10">
              <h3 className="text-sm font-medium text-gray-400 mb-2">{stat.label}</h3>
              <div className="text-3xl font-bold text-white mb-2">
                {Math.round(stat.value)}
                <span className="text-lg text-gray-400">/{stat.total}</span>
              </div>
              <div className="progress-bar">
                <div 
                  className={`progress-fill bg-gradient-to-r from-${stat.color} to-${stat.color}`}
                  style={{ width: `${(stat.value / stat.total) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-card p-8">
        <h3 className="text-2xl font-bold text-white mb-6">Skill Progression</h3>
        <div className="space-y-6">
          {progress.map((skill, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium text-white">{skill.skill}</span>
                <span className="text-sm text-gray-400">Next: {skill.nextLevel}</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${skill.level}%` }}
                ></div>
              </div>
              <div className="text-right text-sm text-cyber-blue">{skill.level}%</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-xl font-bold text-white mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 text-gray-300">
              <span className="text-cyber-blue">●</span>
              <span>Completed Network Security Module</span>
              <span className="text-sm text-gray-500 ml-auto">2h ago</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-300">
              <span className="text-cyber-purple">●</span>
              <span>Scored 95% on Cryptography Quiz</span>
              <span className="text-sm text-gray-500 ml-auto">5h ago</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-300">
              <span className="text-cyber-pink">●</span>
              <span>Started Malware Analysis Lab</span>
              <span className="text-sm text-gray-500 ml-auto">1d ago</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-xl font-bold text-white mb-4">Achievements</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-4xl mb-2">🏆</div>
              <div className="text-xs text-gray-400">First Steps</div>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">🛡️</div>
              <div className="text-xs text-gray-400">Security Expert</div>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">🔥</div>
              <div className="text-xs text-gray-400">7 Day Streak</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
