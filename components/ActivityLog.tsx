import React from 'react';
import { Scale, Heart } from 'lucide-react';

const ActivityLog: React.FC = () => {
  return (
    <div className="mb-8">
      <h3 className="text-white font-bold mb-4 text-lg">Log Activity</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Weight Log Button */}
        <button className="bg-tork-card border border-white/5 hover:border-tork-accentBlue/50 hover:bg-tork-cardHover p-8 rounded-xl flex flex-col items-center justify-center transition-all group">
          <div className="w-12 h-12 rounded-full bg-tork-accentBlue/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Scale className="text-tork-accentBlue" size={24} />
          </div>
          <span className="text-white font-bold mb-1">Weight</span>
          <span className="text-xs text-tork-textMuted">Track your progress</span>
        </button>

        {/* Cardio Log Button */}
        <button className="bg-tork-card border border-white/5 hover:border-tork-accentGreen/50 hover:bg-tork-cardHover p-8 rounded-xl flex flex-col items-center justify-center transition-all group">
          <div className="w-12 h-12 rounded-full bg-tork-accentGreen/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Heart className="text-tork-accentGreen" size={24} />
          </div>
          <span className="text-white font-bold mb-1">Cardio</span>
          <span className="text-xs text-tork-textMuted">Log cardio session</span>
        </button>
      </div>
    </div>
  );
};

export default ActivityLog;