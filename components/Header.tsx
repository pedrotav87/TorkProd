import React from 'react';
import { Brain, Dumbbell } from 'lucide-react';

interface HeaderProps {
  onAiToggle: () => void;
}

const Header: React.FC<HeaderProps> = ({ onAiToggle }) => {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-tork-bg/90 backdrop-blur-md z-50 flex items-center justify-between px-4 border-b border-white/5">
      {/* Left: Training Button */}
      <button className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-lg shadow-violet-900/20">
        <Dumbbell size={18} />
        <span>Training</span>
      </button>

      {/* Center: Logo */}
      <div className="absolute left-1/2 transform -translate-x-1/2 flex flex-col items-center">
        <h1 className="text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-500 to-amber-700 font-serif drop-shadow-sm">
          TORK
        </h1>
        <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-amber-600 to-transparent opacity-50"></div>
      </div>

      {/* Right: AI Brain */}
      <button 
        onClick={onAiToggle}
        className="bg-amber-600/20 hover:bg-amber-600/40 text-amber-500 p-2 rounded-lg border border-amber-600/30 transition-all shadow-[0_0_15px_rgba(245,158,11,0.15)]"
      >
        <Brain size={22} />
      </button>
    </header>
  );
};

export default Header;