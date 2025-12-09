import React from 'react';
import { Scale, Target, Activity } from 'lucide-react';

const StatsRow: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {/* Weight Card */}
      <div className="bg-tork-card border border-white/5 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-tork-accentBlue/30 transition-colors">
        <div className="absolute top-0 left-0 w-1 h-full bg-tork-accentBlue opacity-80"></div>
        <div className="flex items-center gap-2 text-tork-textMuted mb-2 text-sm font-medium">
          <Scale size={16} className="text-tork-accentBlue" />
          <span>Weight</span>
        </div>
        <div>
          <span className="text-2xl font-bold text-white">98.8</span>
          <span className="text-sm text-tork-textMuted ml-1">kg</span>
        </div>
        <div className="text-xs text-tork-textMuted/60 mt-1">22.3% BF</div>
      </div>

      {/* Goals Card */}
      <div className="bg-tork-card border border-white/5 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-tork-accentGreen/30 transition-colors">
        <div className="absolute top-0 left-0 w-1 h-full bg-tork-accentGreen opacity-80"></div>
        <div className="flex items-center gap-2 text-tork-textMuted mb-2 text-sm font-medium">
          <Target size={16} className="text-tork-accentGreen" />
          <span>Goals</span>
        </div>
        <div>
          <span className="text-2xl font-bold text-white">1</span>
        </div>
        <div className="text-xs text-tork-textMuted/60 mt-1">Active</div>
      </div>

      {/* This Week Card */}
      <div className="bg-tork-card border border-white/5 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-tork-accentPurple/30 transition-colors">
        <div className="absolute top-0 left-0 w-1 h-full bg-tork-accentPurple opacity-80"></div>
        <div className="flex items-center gap-2 text-tork-textMuted mb-2 text-sm font-medium">
          <Activity size={16} className="text-tork-accentPurple" />
          <span>This Week</span>
        </div>
        <div>
          <span className="text-2xl font-bold text-white">1</span>
        </div>
        <div className="text-xs text-tork-textMuted/60 mt-1">Workouts</div>
      </div>
    </div>
  );
};

export default StatsRow;