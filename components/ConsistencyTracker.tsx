import React from 'react';
import { Heart, Activity } from 'lucide-react';

const ConsistencyTracker: React.FC = () => {
  return (
    <div className="bg-tork-card border border-white/5 rounded-2xl p-6 relative overflow-hidden mb-24">
      {/* Background Glow Effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-tork-accentBlue/5 rounded-full blur-[80px]"></div>

      <div className="text-center mb-8 relative z-10">
        <h3 className="text-white font-bold text-lg flex items-center justify-center gap-2">
          Consistency Tracker
          <span className="w-2 h-2 rounded-full bg-amber-600"></span>
          <span className="text-xl">13%</span>
        </h3>
        <p className="text-xs text-tork-textMuted mt-1">Track your weekly discipline across all areas</p>
      </div>

      <div className="flex flex-col items-center relative z-10 pb-4">
        {/* Main Card (Top Stack) */}
        <div className="bg-emerald-900/20 backdrop-blur-sm border border-emerald-500/20 p-6 rounded-xl w-full max-w-sm flex flex-col items-center relative z-30 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
           {/* Decorative dots pattern */}
           <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#34D399 1px, transparent 1px)', backgroundSize: '12px 12px' }}></div>
           
           <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center mb-2 z-10">
             <Heart className="text-emerald-400" size={20} />
           </div>
           <h4 className="text-white font-bold z-10">Cardio</h4>
           <p className="text-2xl font-black text-white mt-1 z-10">0%</p>
        </div>

        {/* Second Card (Middle Stack) */}
        <div className="bg-cyan-900/20 backdrop-blur-sm border border-cyan-500/20 p-6 rounded-xl w-full max-w-[20rem] h-20 -mt-10 relative z-20 flex items-center justify-center shadow-lg">
           <Activity className="text-cyan-400/50" size={24} />
        </div>
      </div>
    </div>
  );
};

export default ConsistencyTracker;