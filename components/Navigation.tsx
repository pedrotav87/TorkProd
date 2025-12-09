import React from 'react';
import { User, Target, TrendingUp, LayoutGrid, Dumbbell, Utensils, BookOpen, PlayCircle, PlusSquare, History, Calendar, Brain } from 'lucide-react';
import { Tab } from '../types';

interface NavigationProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  const isWorkoutTab = activeTab === Tab.WORKOUT;
  const isNutritionTab = activeTab === Tab.NUTRITION;

  const handleWorkoutAction = (action: string) => {
    // Dispatch event for Workouts component to catch
    const event = new CustomEvent('workout-action', { detail: { action } });
    window.dispatchEvent(event);
  };
  
  const handleNutritionAction = (action: string) => {
    const event = new CustomEvent('nutrition-action', { detail: { action } });
    window.dispatchEvent(event);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#0B0E14] border-t border-white/5">
      {/* Tier 1: Contextual Actions (Floating above footer) */}
      <div className="grid grid-cols-3 gap-1 px-4 py-2 bg-[#151A25] rounded-t-2xl mx-2 border border-white/5 -mt-16 relative z-50 shadow-lg shadow-black/50">
        
        {isWorkoutTab ? (
          // --- Workout Specific Actions ---
          <>
            <button 
              onClick={() => handleWorkoutAction('startEmptyWorkout')}
              className="flex flex-col items-center py-2 text-tork-accentBlue hover:bg-white/5 rounded-lg transition-colors group"
            >
              <PlayCircle size={18} className="mb-1 group-active:scale-95 transition-transform" />
              <span className="text-[10px] font-bold">Start</span>
            </button>
            <button 
              onClick={() => handleWorkoutAction('createTemplate')}
              className="flex flex-col items-center py-2 text-tork-accentGreen hover:bg-white/5 rounded-lg transition-colors group"
            >
              <PlusSquare size={18} className="mb-1 group-active:scale-95 transition-transform" />
              <span className="text-[10px] font-bold">Template</span>
            </button>
            <button 
              onClick={() => handleWorkoutAction('showWorkoutHistory')}
              className="flex flex-col items-center py-2 text-tork-accentPurple hover:bg-white/5 rounded-lg transition-colors group"
            >
              <History size={18} className="mb-1 group-active:scale-95 transition-transform" />
              <span className="text-[10px] font-bold leading-tight">History</span>
            </button>
          </>
        ) : isNutritionTab ? (
          // --- Nutrition Specific Actions (Matching User Request) ---
          <>
            <button 
              onClick={() => handleNutritionAction('library')}
              className="flex flex-col items-center py-2 text-violet-400 hover:bg-white/5 rounded-lg transition-colors group"
            >
              <BookOpen size={18} className="mb-1 group-active:scale-95 transition-transform" />
              <span className="text-[10px] font-bold">Library</span>
            </button>
            <button 
              onClick={() => handleNutritionAction('assign')}
              className="flex flex-col items-center py-2 text-emerald-400 hover:bg-white/5 rounded-lg transition-colors group"
            >
              <Calendar size={18} className="mb-1 group-active:scale-95 transition-transform" />
              <span className="text-[10px] font-bold">Assign Meals</span>
            </button>
            <button 
              onClick={() => handleNutritionAction('ai')}
              className="flex flex-col items-center py-2 text-pink-400 hover:bg-white/5 rounded-lg transition-colors group"
            >
              <Brain size={18} className="mb-1 group-active:scale-95 transition-transform" />
              <span className="text-[10px] font-bold">AI Meals</span>
            </button>
          </>
        ) : (
          // --- Default Actions (Profile/Dashboard) ---
          <>
            <button 
              onClick={() => onTabChange(Tab.PROFILE)}
              className={`flex flex-col items-center py-2 hover:bg-white/5 rounded-lg transition-colors ${activeTab === Tab.PROFILE ? 'text-white bg-white/5' : 'text-tork-accentBlue'}`}
            >
              <User size={18} className="mb-1" />
              <span className="text-[10px] font-medium">Profile</span>
            </button>
            <button className="flex flex-col items-center py-2 text-tork-accentGreen hover:bg-white/5 rounded-lg transition-colors">
              <Target size={18} className="mb-1" />
              <span className="text-[10px] font-medium">Goals</span>
            </button>
            <button className="flex flex-col items-center py-2 text-tork-accentPurple hover:bg-white/5 rounded-lg transition-colors">
              <TrendingUp size={18} className="mb-1" />
              <span className="text-[10px] font-medium">Analytics</span>
            </button>
          </>
        )}
      </div>

      {/* Tier 2: Main Navigation */}
      <div className="flex justify-between items-center px-6 py-4 pb-6">
        <button 
          onClick={() => onTabChange(Tab.CORTEX)}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === Tab.CORTEX ? 'text-amber-500' : 'text-tork-textMuted hover:text-white'}`}
        >
          <LayoutGrid size={20} />
          <span className="text-[10px] font-medium tracking-wide">Cortex</span>
        </button>

        <button 
          onClick={() => onTabChange(Tab.WORKOUT)}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === Tab.WORKOUT ? 'text-tork-accentBlue' : 'text-tork-textMuted hover:text-white'}`}
        >
          <Dumbbell size={20} />
          <span className="text-[10px] font-medium tracking-wide">Workout</span>
        </button>

        <button 
          onClick={() => onTabChange(Tab.NUTRITION)}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === Tab.NUTRITION ? 'text-tork-accentGreen' : 'text-tork-textMuted hover:text-white'}`}
        >
          <Utensils size={20} />
          <span className="text-[10px] font-medium tracking-wide">Nutrition</span>
        </button>

        <button 
          onClick={() => onTabChange(Tab.LIBRARY)}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === Tab.LIBRARY ? 'text-tork-accentPurple' : 'text-tork-textMuted hover:text-white'}`}
        >
          <BookOpen size={20} />
          <span className="text-[10px] font-medium tracking-wide">Library</span>
        </button>
      </div>
    </div>
  );
};

export default Navigation;