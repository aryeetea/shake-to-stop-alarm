interface DigitalClockProps {
  time: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isAlarm?: boolean;
  isActive?: boolean;
}

export function DigitalClock({ time, label, size = 'lg', isAlarm = false, isActive = false }: DigitalClockProps) {
  const sizeClasses = {
    sm: 'text-xl sm:text-2xl md:text-3xl px-3 py-1.5 sm:px-4 sm:py-2',
    md: 'text-2xl sm:text-3xl md:text-4xl px-4 py-2 sm:px-6 sm:py-3',
    lg: 'text-3xl sm:text-4xl md:text-5xl lg:text-6xl px-4 py-2 sm:px-6 sm:py-3 md:px-8 md:py-4',
    xl: 'text-4xl sm:text-5xl md:text-6xl lg:text-7xl px-4 py-2 sm:px-6 sm:py-3 md:px-10 md:py-6'
  };

  return (
    <div className="relative w-full flex flex-col items-center">
      {/* Digital Clock Display */}
      <div className={`
        relative
        bg-gradient-to-b from-gray-900 via-black to-gray-900
        rounded-xl sm:rounded-2xl
        ${sizeClasses[size]}
        shadow-[inset_0_2px_10px_rgba(0,0,0,0.8),0_0_20px_rgba(0,0,0,0.5)]
        border-2 sm:border-4 border-gray-800
        overflow-hidden
        w-full sm:w-auto
        max-w-full
      `}>
        {/* Inner bezel */}
        <div className="absolute inset-0 rounded-lg sm:rounded-xl border border-gray-700 pointer-events-none" />
        
        {/* Glow effect behind numbers */}
        <div className={`absolute inset-0 ${
          isActive 
            ? 'bg-gradient-to-t from-green-500/20 via-green-400/10 to-transparent'
            : isAlarm
            ? 'bg-gradient-to-t from-red-500/20 via-red-400/10 to-transparent'
            : 'bg-gradient-to-t from-cyan-500/20 via-cyan-400/10 to-transparent'
        }`} />
        
        {/* Digital time display */}
        <div 
          className={`
            relative z-10 
            font-['Orbitron'] 
            tabular-nums 
            tracking-wider
            drop-shadow-[0_0_10px_currentColor]
            text-center
            ${isActive 
              ? 'text-green-400' 
              : isAlarm 
              ? 'text-red-400' 
              : 'text-cyan-400'
            }
          `}
          style={{
            textShadow: isActive 
              ? '0 0 20px rgba(74, 222, 128, 0.8), 0 0 40px rgba(74, 222, 128, 0.4)'
              : isAlarm
              ? '0 0 20px rgba(248, 113, 113, 0.8), 0 0 40px rgba(248, 113, 113, 0.4)'
              : '0 0 20px rgba(34, 211, 238, 0.8), 0 0 40px rgba(34, 211, 238, 0.4)'
          }}
        >
          {time}
        </div>

        {/* Screen texture overlay */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-10"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.05) 2px, rgba(255,255,255,0.05) 4px)'
          }}
        />
      </div>

      {/* Label below display */}
      {label && (
        <div className="text-center mt-2">
          <span className="text-xs sm:text-sm uppercase tracking-widest text-gray-400 font-['Orbitron']">
            {label}
          </span>
        </div>
      )}

      {/* Active indicator lights */}
      {isActive && (
        <div className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 flex gap-1">
          <div className="size-2 sm:size-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(74,222,128,0.8)]" />
        </div>
      )}
    </div>
  );
}