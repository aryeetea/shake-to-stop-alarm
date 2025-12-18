import { useState, useEffect } from 'react';
import { User, Mail, Clock, BellRing, ArrowLeft, Edit2, Save, X } from 'lucide-react';

interface ProfilePageProps {
  user: { username: string; email: string };
  onNavigate: (page: 'home' | 'alarm' | 'profile') => void;
  onUpdateUser: (username: string) => void;
}

export function ProfilePage({ user, onNavigate, onUpdateUser }: ProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newUsername, setNewUsername] = useState(user.username);
  const [stats, setStats] = useState({
    totalAlarms: 0,
    activeAlarms: 0,
    totalShakes: 0
  });

  useEffect(() => {
    // Load user stats from localStorage
    const alarms = JSON.parse(localStorage.getItem(`alarms_${user.email}`) || '[]');
    const shakes = parseInt(localStorage.getItem(`total_shakes_${user.email}`) || '0');
    
    setStats({
      totalAlarms: alarms.length,
      activeAlarms: alarms.filter((a: any) => a.isActive).length,
      totalShakes: shakes
    });
  }, [user.email]);

  const handleSave = () => {
    if (newUsername.trim()) {
      onUpdateUser(newUsername.trim());
      setIsEditing(false);
      
      // Update username in localStorage users
      const users = JSON.parse(localStorage.getItem('alarm_users') || '{}');
      if (users[user.email]) {
        users[user.email].username = newUsername.trim();
        localStorage.setItem('alarm_users', JSON.stringify(users));
      }
    }
  };

  const handleCancel = () => {
    setNewUsername(user.username);
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800">
      {/* Header */}
      <div className="bg-black bg-opacity-50 backdrop-blur-md border-b border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-cyan-400 rounded-lg transition-all duration-300 flex items-center gap-2 border border-gray-700 font-['Orbitron']"
          >
            <ArrowLeft className="size-5" />
            <span>Back to Home</span>
          </button>
          
          <h1 className="text-xl text-cyan-400 font-['Orbitron']">Profile Settings</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4 py-8">
        {/* Profile Card */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl shadow-2xl p-8 mb-6 border border-gray-700">
          {/* Profile Header */}
          <div className="flex items-start justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="size-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white text-3xl shadow-lg shadow-cyan-500/50">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      className="px-3 py-2 border-2 border-cyan-500 bg-black rounded-lg text-xl text-cyan-400 focus:outline-none font-['Orbitron']"
                      autoFocus
                    />
                    <button
                      onClick={handleSave}
                      className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-500 transition-all duration-300"
                    >
                      <Save className="size-5" />
                    </button>
                    <button
                      onClick={handleCancel}
                      className="p-2 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-all duration-300"
                    >
                      <X className="size-5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="text-3xl text-cyan-400 font-['Orbitron']">{user.username}</h2>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-2 text-cyan-400 hover:bg-cyan-900/30 rounded-lg transition-all duration-300"
                    >
                      <Edit2 className="size-5" />
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2 text-gray-400 mt-1">
                  <Mail className="size-4" />
                  <span className="font-['Orbitron'] text-sm">{user.email}</span>
                </div>
              </div>
            </div>
          </div>

          {/* User Information */}
          <div className="space-y-4">
            <h3 className="text-xl text-cyan-400 mb-4 font-['Orbitron']">Account Information</h3>
            
            <div className="flex items-center gap-3 p-4 bg-gray-900/50 rounded-xl border border-gray-700">
              <User className="size-5 text-cyan-400" />
              <div className="flex-1">
                <div className="text-sm text-gray-400 font-['Orbitron']">Username</div>
                <div className="text-gray-200 font-['Orbitron']">{user.username}</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-900/50 rounded-xl border border-gray-700">
              <Mail className="size-5 text-cyan-400" />
              <div className="flex-1">
                <div className="text-sm text-gray-400 font-['Orbitron']">Email Address</div>
                <div className="text-gray-200 font-['Orbitron']">{user.email}</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-900/50 rounded-xl border border-gray-700">
              <Clock className="size-5 text-cyan-400" />
              <div className="flex-1">
                <div className="text-sm text-gray-400 font-['Orbitron']">Member Since</div>
                <div className="text-gray-200 font-['Orbitron']">
                  {new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Card */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl shadow-2xl p-8 border border-gray-700">
          <h3 className="text-2xl text-cyan-400 mb-6 font-['Orbitron']">Your Statistics</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-900/50 to-blue-950/50 p-6 rounded-2xl border border-blue-800/50 shadow-lg">
              <Clock className="size-10 text-blue-400 mb-3" />
              <div className="text-4xl text-blue-300 mb-1 font-['Orbitron']">{stats.totalAlarms}</div>
              <div className="text-blue-400 font-['Orbitron'] text-sm">Total Alarms Created</div>
            </div>

            <div className="bg-gradient-to-br from-green-900/50 to-green-950/50 p-6 rounded-2xl border border-green-800/50 shadow-lg">
              <BellRing className="size-10 text-green-400 mb-3" />
              <div className="text-4xl text-green-300 mb-1 font-['Orbitron']">{stats.activeAlarms}</div>
              <div className="text-green-400 font-['Orbitron'] text-sm">Active Alarms</div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/50 to-purple-950/50 p-6 rounded-2xl border border-purple-800/50 shadow-lg">
              <div className="text-4xl mb-3">🤝</div>
              <div className="text-4xl text-purple-300 mb-1 font-['Orbitron']">{stats.totalShakes}</div>
              <div className="text-purple-400 font-['Orbitron'] text-sm">Total Shakes</div>
            </div>
          </div>

          {/* Achievement Section */}
          <div className="mt-8 p-6 bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border-2 border-yellow-600 rounded-2xl shadow-lg shadow-yellow-500/20">
            <h4 className="text-xl text-yellow-400 mb-4 font-['Orbitron']">🏆 Achievements</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-3 rounded-lg ${stats.totalAlarms >= 1 ? 'bg-yellow-600/50 border-2 border-yellow-500' : 'bg-gray-800/50 border-2 border-gray-700 opacity-50'}`}>
                <div className="text-2xl mb-1">⏰</div>
                <div className="text-sm font-['Orbitron'] text-gray-200">First Alarm</div>
              </div>
              <div className={`p-3 rounded-lg ${stats.totalShakes >= 15 ? 'bg-yellow-600/50 border-2 border-yellow-500' : 'bg-gray-800/50 border-2 border-gray-700 opacity-50'}`}>
                <div className="text-2xl mb-1">🤝</div>
                <div className="text-sm font-['Orbitron'] text-gray-200">Shake Master</div>
              </div>
              <div className={`p-3 rounded-lg ${stats.totalAlarms >= 5 ? 'bg-yellow-600/50 border-2 border-yellow-500' : 'bg-gray-800/50 border-2 border-gray-700 opacity-50'}`}>
                <div className="text-2xl mb-1">📅</div>
                <div className="text-sm font-['Orbitron'] text-gray-200">Organized</div>
              </div>
              <div className={`p-3 rounded-lg ${stats.totalShakes >= 100 ? 'bg-yellow-600/50 border-2 border-yellow-500' : 'bg-gray-800/50 border-2 border-gray-700 opacity-50'}`}>
                <div className="text-2xl mb-1">🎯</div>
                <div className="text-sm font-['Orbitron'] text-gray-200">Dedication</div>
              </div>
            </div>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl shadow-2xl p-8 mt-6 border border-gray-700">
          <h3 className="text-2xl text-cyan-400 mb-6 font-['Orbitron']">Preferences</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-900/50 rounded-xl border border-gray-700">
              <div>
                <div className="text-gray-200 font-['Orbitron']">Shake Sensitivity</div>
                <div className="text-sm text-gray-400 font-['Orbitron']">How sensitive the shake detection is</div>
              </div>
              <select className="px-4 py-2 border-2 border-gray-600 bg-black text-cyan-400 rounded-lg focus:outline-none focus:border-cyan-500 font-['Orbitron']">
                <option>Low</option>
                <option selected>Medium</option>
                <option>High</option>
              </select>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-900/50 rounded-xl border border-gray-700">
              <div>
                <div className="text-gray-200 font-['Orbitron']">Alarm Sound</div>
                <div className="text-sm text-gray-400 font-['Orbitron']">Default alarm sound type</div>
              </div>
              <select className="px-4 py-2 border-2 border-gray-600 bg-black text-cyan-400 rounded-lg focus:outline-none focus:border-cyan-500 font-['Orbitron']">
                <option selected>Beep</option>
                <option>Bell</option>
                <option>Chime</option>
              </select>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-900/50 rounded-xl border border-gray-700">
              <div>
                <div className="text-gray-200 font-['Orbitron']">Required Shakes</div>
                <div className="text-sm text-gray-400 font-['Orbitron']">Number of shakes to stop alarm</div>
              </div>
              <select className="px-4 py-2 border-2 border-gray-600 bg-black text-cyan-400 rounded-lg focus:outline-none focus:border-cyan-500 font-['Orbitron']">
                <option>10</option>
                <option selected>15</option>
                <option>20</option>
                <option>25</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}