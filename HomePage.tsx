import { useState, useEffect } from 'react';
import { AlarmClock, Plus, Trash2, Clock, BellRing, User, AlertCircle } from 'lucide-react';
import { DigitalClock } from './DigitalClock';

interface Alarm {
  id: string;
  time: string;
  isActive: boolean;
  label: string;
}

interface HomePageProps {
  user: { username: string; email: string };
  onNavigate: (page: 'home' | 'alarm' | 'profile') => void;
}

export function HomePage({ user, onNavigate }: HomePageProps) {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Load alarms from localStorage
    const savedAlarms = localStorage.getItem(`alarms_${user.email}`);
    if (savedAlarms) {
      setAlarms(JSON.parse(savedAlarms));
    }

    // Update current time
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, [user.email]);

  const saveAlarms = (newAlarms: Alarm[]) => {
    setAlarms(newAlarms);
    localStorage.setItem(`alarms_${user.email}`, JSON.stringify(newAlarms));
  };

  const addAlarm = () => {
    const newAlarm: Alarm = {
      id: Date.now().toString(),
      time: '07:00',
      isActive: false,
      label: 'New Alarm'
    };
    saveAlarms([...alarms, newAlarm]);
  };

  const deleteAlarm = (id: string) => {
    saveAlarms(alarms.filter(alarm => alarm.id !== id));
  };

  const toggleAlarm = (id: string) => {
    saveAlarms(alarms.map(alarm => 
      alarm.id === id ? { ...alarm, isActive: !alarm.isActive } : alarm
    ));
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDigitalTime = (date: Date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800">
      {/* Header */}
      <div className="bg-black bg-opacity-50 backdrop-blur-md border-b border-gray-700">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/50">
              <AlarmClock className="size-6 text-white" />
            </div>
            <div className="text-white">
              <h1 className="text-xl font-['Orbitron']">Shake Alarm</h1>
              <p className="text-sm text-cyan-400">Wake up the fun way!</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('profile')}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-cyan-400 rounded-lg transition-all duration-300 flex items-center gap-2 border border-gray-700"
            >
              <User className="size-5" />
              <span className="hidden sm:inline font-['Orbitron']">Profile</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-4 py-8">
        {/* Welcome Section with Digital Clock */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl shadow-2xl p-8 mb-6 border border-gray-700">
          <div className="flex flex-col items-center justify-center mb-6">
            <h2 className="text-2xl text-cyan-400 mb-4 font-['Orbitron']">
              Welcome back, {user.username}! 👋
            </h2>
            
            {/* Large Digital Clock Display */}
            <DigitalClock 
              time={formatDigitalTime(currentTime)} 
              label="Current Time"
              size="xl"
            />
            
            <p className="text-gray-400 mt-4 font-['Orbitron'] text-sm">Manage your shake-to-stop alarms</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-900/50 to-blue-950/50 p-4 rounded-xl border border-blue-800/50 shadow-lg">
              <div className="flex items-center gap-3">
                <Clock className="size-8 text-blue-400" />
                <div>
                  <div className="text-2xl text-blue-300 font-['Orbitron']">{alarms.length}</div>
                  <div className="text-sm text-blue-400 font-['Orbitron']">Total Alarms</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-900/50 to-green-950/50 p-4 rounded-xl border border-green-800/50 shadow-lg">
              <div className="flex items-center gap-3">
                <BellRing className="size-8 text-green-400" />
                <div>
                  <div className="text-2xl text-green-300 font-['Orbitron']">
                    {alarms.filter(a => a.isActive).length}
                  </div>
                  <div className="text-sm text-green-400 font-['Orbitron']">Active Alarms</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-900/50 to-purple-950/50 p-4 rounded-xl border border-purple-800/50 shadow-lg">
              <div className="flex items-center gap-3">
                <AlarmClock className="size-8 text-purple-400" />
                <div>
                  <div className="text-2xl text-purple-300 font-['Orbitron']">
                    {alarms.filter(a => !a.isActive).length}
                  </div>
                  <div className="text-sm text-purple-400 font-['Orbitron']">Inactive</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Alarms List */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl shadow-2xl p-8 border border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl text-cyan-400 font-['Orbitron']">Your Alarms</h3>
            <button
              onClick={addAlarm}
              className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-500 hover:to-blue-500 transition-all duration-300 flex items-center gap-2 shadow-lg shadow-cyan-500/30"
            >
              <Plus className="size-5" />
              <span className="font-['Orbitron']">Add Alarm</span>
            </button>
          </div>

          {alarms.length === 0 ? (
            <div className="text-center py-12">
              <AlarmClock className="size-16 mx-auto text-gray-600 mb-4" />
              <p className="text-gray-400 mb-4 font-['Orbitron']">No alarms yet</p>
              <button
                onClick={addAlarm}
                className="px-6 py-3 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500 transition-all duration-300 font-['Orbitron']"
              >
                Create Your First Alarm
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {alarms.map(alarm => (
                <div
                  key={alarm.id}
                  className={`p-4 border-2 rounded-xl transition-all duration-300 bg-gradient-to-r ${
                    alarm.isActive
                      ? 'border-green-500/50 from-green-900/30 to-green-950/30 shadow-lg shadow-green-500/20'
                      : 'border-gray-700/50 from-gray-800/30 to-gray-900/30'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1 w-full sm:w-auto">
                      <div className="w-full sm:w-auto">
                        <DigitalClock 
                          time={alarm.time} 
                          size="md"
                          isActive={alarm.isActive}
                        />
                      </div>
                      <div className="w-full sm:w-auto">
                        <div className="text-gray-200 font-['Orbitron']">{alarm.label}</div>
                        <div className={`text-sm font-['Orbitron'] ${alarm.isActive ? 'text-green-400' : 'text-gray-500'}`}>
                          {alarm.isActive ? '✓ Active' : '○ Inactive'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => toggleAlarm(alarm.id)}
                        className={`flex-1 sm:flex-none px-4 py-2 rounded-lg transition-all duration-300 font-['Orbitron'] text-sm sm:text-base ${
                          alarm.isActive
                            ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-500/30'
                            : 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-500/30'
                        }`}
                      >
                        {alarm.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => deleteAlarm(alarm.id)}
                        className="p-2 text-red-400 hover:bg-red-900/30 rounded-lg transition-all duration-300 border border-red-800/30"
                      >
                        <Trash2 className="size-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Action Button */}
        <div className="mt-6 text-center">
          <button
            onClick={() => onNavigate('alarm')}
            className="px-8 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-2xl shadow-lg hover:shadow-cyan-500/50 hover:from-cyan-500 hover:to-blue-500 transition-all duration-300 inline-flex items-center gap-3"
          >
            <AlarmClock className="size-6" />
            <span className="text-xl font-['Orbitron']">Open Shake Alarm Clock</span>
          </button>
        </div>
      </div>
    </div>
  );
}