import { useState, useEffect, useRef } from 'react';
import { AlarmClock, BellRing, Clock, Smartphone, ArrowLeft } from 'lucide-react';
import { DigitalClock } from './DigitalClock';

interface AlarmPageProps {
  user: { username: string; email: string };
  onNavigate: (page: 'home' | 'alarm' | 'profile') => void;
}

export function AlarmPage({ user, onNavigate }: AlarmPageProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [alarmTime, setAlarmTime] = useState('07:00');
  const [isAlarmSet, setIsAlarmSet] = useState(false);
  const [isRinging, setIsRinging] = useState(false);
  const [shakeProgress, setShakeProgress] = useState(0);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [needsPermission, setNeedsPermission] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const shakeCountRef = useRef(0);
  const lastShakeTimeRef = useRef(0);
  const isPlayingRef = useRef(false); // Add ref to track playing state
  const beepIntervalRef = useRef<number | null>(null); // Add ref for interval

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Check if alarm should ring
  useEffect(() => {
    if (!isAlarmSet || isRinging) return;

    const currentHours = currentTime.getHours().toString().padStart(2, '0');
    const currentMinutes = currentTime.getMinutes().toString().padStart(2, '0');
    const currentTimeStr = `${currentHours}:${currentMinutes}`;

    if (currentTimeStr === alarmTime) {
      setIsRinging(true);
      playAlarm();
    }
  }, [currentTime, alarmTime, isAlarmSet, isRinging]);

  // Device motion detection for shake
  useEffect(() => {
    if (!isRinging) {
      setShakeProgress(0);
      shakeCountRef.current = 0;
      return;
    }

    const handleMotion = (event: DeviceMotionEvent) => {
      const acceleration = event.accelerationIncludingGravity;
      if (!acceleration) return;

      const { x, y, z } = acceleration;
      if (x === null || y === null || z === null) return;

      const totalAcceleration = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();

      // Detect significant shake (threshold around 20-25)
      if (totalAcceleration > 20) {
        // Only count shakes that are at least 200ms apart
        if (now - lastShakeTimeRef.current > 200) {
          shakeCountRef.current += 1;
          lastShakeTimeRef.current = now;
          
          // Update progress (need 15 shakes to stop alarm)
          const progress = Math.min((shakeCountRef.current / 15) * 100, 100);
          setShakeProgress(progress);

          // Stop alarm when enough shakes detected
          if (shakeCountRef.current >= 15) {
            stopAlarm();
            // Track total shakes for stats
            const totalShakes = parseInt(localStorage.getItem(`total_shakes_${user.email}`) || '0');
            localStorage.setItem(`total_shakes_${user.email}`, (totalShakes + 15).toString());
          }
        }
      }
    };

    // Check if we need to request permission (iOS 13+)
    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      setNeedsPermission(true);
    } else {
      // Add event listener for non-iOS devices
      window.addEventListener('devicemotion', handleMotion);
      setPermissionGranted(true);
    }

    // Cleanup only when isRinging becomes false
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [isRinging, user.email]);

  const requestMotionPermission = async () => {
    try {
      const permission = await (DeviceMotionEvent as any).requestPermission();
      if (permission === 'granted') {
        setPermissionGranted(true);
        setNeedsPermission(false);
        
        // Add event listener after permission granted
        const handleMotion = (event: DeviceMotionEvent) => {
          const acceleration = event.accelerationIncludingGravity;
          if (!acceleration) return;

          const { x, y, z } = acceleration;
          if (x === null || y === null || z === null) return;

          const totalAcceleration = Math.sqrt(x * x + y * y + z * z);
          const now = Date.now();

          if (totalAcceleration > 20) {
            if (now - lastShakeTimeRef.current > 200) {
              shakeCountRef.current += 1;
              lastShakeTimeRef.current = now;
              
              const progress = Math.min((shakeCountRef.current / 15) * 100, 100);
              setShakeProgress(progress);

              if (shakeCountRef.current >= 15) {
                stopAlarm();
                const totalShakes = parseInt(localStorage.getItem(`total_shakes_${user.email}`) || '0');
                localStorage.setItem(`total_shakes_${user.email}`, (totalShakes + 15).toString());
              }
            }
          }
        };
        
        window.addEventListener('devicemotion', handleMotion);
      }
    } catch (error) {
      console.error('Permission denied:', error);
    }
  };

  const playAlarm = () => {
    // Set flag to start playing
    isPlayingRef.current = true;
    
    // Create audio context and oscillator for alarm sound
    audioContextRef.current = new AudioContext();
    gainNodeRef.current = audioContextRef.current.createGain();
    gainNodeRef.current.connect(audioContextRef.current.destination);
    gainNodeRef.current.gain.value = 0.3;

    const playBeep = () => {
      // Check ref instead of state to get current value
      if (!isPlayingRef.current || !audioContextRef.current || !gainNodeRef.current) return;
      
      try {
        // Create a two-tone alarm sound (high-low pattern)
        const context = audioContextRef.current;
        const gain = gainNodeRef.current;
        
        // High tone
        const osc1 = context.createOscillator();
        osc1.connect(gain);
        osc1.frequency.value = 880; // A5 note
        osc1.type = 'sine';
        osc1.start();
        osc1.stop(context.currentTime + 0.3);
        
        // Low tone (slightly delayed)
        setTimeout(() => {
          if (!isPlayingRef.current) return;
          const osc2 = context.createOscillator();
          osc2.connect(gain);
          osc2.frequency.value = 659; // E5 note
          osc2.type = 'sine';
          osc2.start();
          osc2.stop(context.currentTime + 0.3);
        }, 350);
      } catch (e) {
        console.error('Error playing beep:', e);
      }
    };

    // Play the two-tone pattern repeatedly
    beepIntervalRef.current = window.setInterval(playBeep, 1000);
  };

  const stopAlarm = () => {
    // Stop the beep interval
    isPlayingRef.current = false;
    if (beepIntervalRef.current !== null) {
      clearInterval(beepIntervalRef.current);
      beepIntervalRef.current = null;
    }
    
    setIsRinging(false);
    setShakeProgress(0);
    shakeCountRef.current = 0;
    setIsAlarmSet(false);
    
    if (oscillatorRef.current) {
      try {
        oscillatorRef.current.stop();
      } catch (e) {
        // Oscillator may already be stopped
      }
      oscillatorRef.current = null;
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  const toggleAlarm = () => {
    if (isAlarmSet) {
      setIsAlarmSet(false);
      if (isRinging) {
        stopAlarm();
      }
    } else {
      setIsAlarmSet(true);
    }
  };

  const testAlarm = () => {
    setIsRinging(true);
    playAlarm();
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
      {!isRinging && (
        <div className="bg-black bg-opacity-50 backdrop-blur-md border-b border-gray-700">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <button
              onClick={() => onNavigate('home')}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-cyan-400 rounded-lg transition-all duration-300 flex items-center gap-2 border border-gray-700 font-['Orbitron']"
            >
              <ArrowLeft className="size-5" />
              <span>Back to Home</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex items-center justify-center p-4 min-h-[calc(100vh-80px)]">
        <div className="w-full max-w-md">
          {/* Main Card - Looks like a physical alarm clock */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-8 border-2 sm:border-4 border-gray-700 relative">
            {/* Top decorative elements - speaker grilles */}
            <div className="absolute top-3 sm:top-4 left-1/2 -translate-x-1/2 flex gap-0.5 sm:gap-1">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="w-0.5 sm:w-1 h-2 sm:h-3 bg-gray-700 rounded-full" />
              ))}
            </div>

            {/* Current Time Display */}
            <div className="text-center mb-6 sm:mb-8 mt-4">
              <div className="flex items-center justify-center gap-2 mb-3 sm:mb-4">
                <Clock className="size-4 sm:size-5 text-cyan-400" />
                <span className="text-cyan-400 text-xs sm:text-sm font-['Orbitron'] uppercase tracking-wider">Current Time</span>
              </div>
              
              {/* Large Digital Clock Display */}
              <DigitalClock 
                time={formatDigitalTime(currentTime)} 
                size="xl"
              />
            </div>

            {/* Alarm Status */}
            {!isRinging ? (
              <div className="space-y-4 sm:space-y-6">
                {/* Alarm Time Picker */}
                <div>
                  <label className="block text-cyan-400 mb-2 sm:mb-3 text-center font-['Orbitron'] uppercase tracking-wider text-xs sm:text-sm">
                    Set Alarm Time
                  </label>
                  <input
                    type="time"
                    value={alarmTime}
                    onChange={(e) => setAlarmTime(e.target.value)}
                    disabled={isAlarmSet}
                    className="w-full p-3 sm:p-4 bg-black border-2 border-gray-700 rounded-xl text-center text-xl sm:text-2xl text-cyan-400 disabled:bg-gray-900 disabled:cursor-not-allowed focus:outline-none focus:border-cyan-500 font-['Orbitron'] shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]"
                  />
                </div>

                {/* Toggle Alarm Button */}
                <button
                  onClick={toggleAlarm}
                  className={`w-full py-3 sm:py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 sm:gap-3 font-['Orbitron'] shadow-lg text-base sm:text-xl ${
                    isAlarmSet
                      ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-red-500/30'
                      : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-cyan-500/30'
                  }`}
                >
                  <AlarmClock className="size-5 sm:size-6" />
                  <span>
                    {isAlarmSet ? 'Cancel Alarm' : 'Set Alarm'}
                  </span>
                </button>

                {/* Alarm Set Indicator */}
                {isAlarmSet && (
                  <div className="bg-gradient-to-r from-green-900/50 to-green-950/50 border-2 border-green-500 rounded-xl p-3 sm:p-4 text-center shadow-lg shadow-green-500/20">
                    <div className="flex items-center justify-center gap-2 text-green-400 font-['Orbitron'] text-sm sm:text-base">
                      <BellRing className="size-4 sm:size-5 animate-pulse" />
                      <span>Alarm set for {alarmTime}</span>
                    </div>
                  </div>
                )}

                {/* Test Alarm Button */}
                {!isAlarmSet && (
                  <button
                    onClick={testAlarm}
                    className="w-full py-2.5 sm:py-3 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-500 hover:to-orange-600 text-white rounded-xl transition-all duration-300 flex items-center justify-center gap-2 font-['Orbitron'] shadow-lg shadow-orange-500/30 text-sm sm:text-base"
                  >
                    <BellRing className="size-4 sm:size-5" />
                    <span>Test Alarm & Shake Detection</span>
                  </button>
                )}
              </div>
            ) : (
              /* Ringing State */
              <div className="space-y-4 sm:space-y-6">
                <div className="text-center">
                  <BellRing className="size-20 sm:size-24 mx-auto text-red-500 mb-3 sm:mb-4 animate-bounce drop-shadow-[0_0_20px_rgba(239,68,68,0.8)]" />
                  <h2 className="text-3xl sm:text-4xl text-red-500 mb-3 sm:mb-4 font-['Orbitron'] drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]">ALARM!</h2>
                  <DigitalClock 
                    time={alarmTime} 
                    size="lg"
                    isAlarm={true}
                  />
                </div>

                {/* Permission Request for iOS */}
                {needsPermission && !permissionGranted && (
                  <button
                    onClick={requestMotionPermission}
                    className="w-full py-3 sm:py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white rounded-xl transition-all duration-300 font-['Orbitron'] shadow-lg shadow-blue-500/30 text-sm sm:text-base"
                  >
                    Enable Shake Detection
                  </button>
                )}

                {/* Shake Instructions */}
                <div className="bg-gradient-to-r from-yellow-900/50 to-yellow-950/50 border-2 border-yellow-500 rounded-xl p-4 sm:p-6 text-center shadow-lg shadow-yellow-500/20">
                  <Smartphone className="size-10 sm:size-12 mx-auto mb-2 sm:mb-3 text-yellow-400 animate-bounce" />
                  <p className="text-lg sm:text-xl text-yellow-300 mb-3 sm:mb-4 font-['Orbitron']">
                    Shake your phone to stop!
                  </p>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-gray-900 rounded-full h-5 sm:h-6 overflow-hidden border-2 border-gray-700 shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]">
                    <div
                      className="bg-gradient-to-r from-yellow-500 via-green-500 to-green-400 h-full transition-all duration-300 rounded-full shadow-[0_0_10px_rgba(74,222,128,0.8)]"
                      style={{ width: `${shakeProgress}%` }}
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-yellow-300 mt-2 sm:mt-3 font-['Orbitron']">
                    {Math.round(shakeProgress)}% - Keep shaking!
                  </p>
                </div>

                {/* Manual Stop Button (emergency) */}
                <button
                  onClick={stopAlarm}
                  className="w-full py-2.5 sm:py-3 bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 text-gray-300 rounded-xl transition-all duration-300 text-xs sm:text-sm font-['Orbitron'] border border-gray-600"
                >
                  Stop Without Shaking (Emergency)
                </button>
              </div>
            )}
            
            {/* Bottom decorative elements - control buttons */}
            <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-3">
              <div className="w-6 sm:w-8 h-1.5 sm:h-2 bg-gray-700 rounded-full" />
              <div className="w-6 sm:w-8 h-1.5 sm:h-2 bg-gray-700 rounded-full" />
            </div>
          </div>

          {/* Info Footer */}
          <div className="mt-4 text-center text-cyan-400 text-xs sm:text-sm bg-black bg-opacity-40 rounded-xl p-2.5 sm:p-3 border border-gray-700 backdrop-blur-sm">
            {isRinging ? (
              <p className="font-['Orbitron']">🔊 Alarm is ringing! Shake your device!</p>
            ) : isAlarmSet ? (
              <p className="font-['Orbitron']">⏰ Alarm is active and will ring at {alarmTime}</p>
            ) : (
              <p className="font-['Orbitron']">💤 No alarm set. Set an alarm to get started!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}