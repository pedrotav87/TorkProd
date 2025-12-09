import React, { useState, useEffect, useRef } from "react";
import { 
  X, Timer, CheckCircle, Flame, Zap, Settings, History, 
  Minus, Plus, Home, RefreshCw, Lock, Layers, TrendingDown, 
  Clock, Activity, Repeat, Link as LinkIcon
} from "lucide-react";
import { WorkoutTemplate } from "./Workouts";
import { Modal, Button, Badge } from "./ui/UiComponents";

// --- Constants ---
const ADVANCED_TECHNIQUES = [
  {
    id: 'superset',
    title: 'Superset',
    description: 'Perform this exercise immediately followed by another exercise with no rest.',
    icon: Layers,
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20'
  },
  {
    id: 'rir',
    title: 'Reps in Reserve (RIR)',
    description: 'Reps in Reserve - stop the set when you have X reps left before failure.',
    icon: Zap,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20'
  },
  {
    id: 'drop_set',
    title: 'Drop Set',
    description: 'Perform to failure, immediately reduce weight by 20-30%, continue to failure.',
    icon: TrendingDown,
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20'
  },
  {
    id: 'rest_pause',
    title: 'Rest-Pause',
    description: 'Perform to failure, rest 15-20 seconds, then continue for more reps.',
    icon: Timer,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20'
  },
  {
    id: 'mtut',
    title: 'MTUT (Time Under Tension)',
    description: 'Muscle Time Under Tension - Focus on slow, controlled reps (3-5 seconds per rep).',
    icon: Clock,
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/20'
  },
  {
    id: 'partials',
    title: 'Partials',
    description: 'After reaching failure, perform partial range of motion reps. Adds one extra set at the same weight.',
    icon: Activity,
    color: 'text-pink-400',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/20'
  }
];

// --- Superset Type Definition (Based on User Schema) ---
interface SupersetGroup {
  id: string;
  order_index: number; // 0 for A, 1 for B
  label: string; // "A", "B", "C"
  exercise1_name: string;
  exercise2_name: string;
  exercise1_index: number;
  exercise2_index: number;
}

// --- Sub-Component: Active Exercise Card ---
interface ActiveExerciseCardProps {
  exercise: any;
  idx: number;
  isActive: boolean;
  activeTechnique?: string;
  supersetInfo?: { label: string, pairName: string, isFirst: boolean } | null;
  completedSets: any[];
  onLogSet: (data: any) => void;
  onSelect: () => void;
  onOpenTechniques: () => void;
}

const ActiveExerciseCard: React.FC<ActiveExerciseCardProps> = ({ 
  exercise, 
  idx, 
  isActive, 
  activeTechnique,
  supersetInfo,
  completedSets, 
  onLogSet,
  onSelect,
  onOpenTechniques
}) => {
  const [reps, setReps] = useState("");
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");
  
  // Auto-fill weight from previous set if available
  useEffect(() => {
    if (completedSets.length > 0 && !weight) {
      const lastSet = completedSets[completedSets.length - 1];
      setWeight(lastSet.weight);
    }
  }, [completedSets, weight, isActive]);

  const handleLog = () => {
    if (!reps || !weight) return;
    onLogSet({ reps: parseInt(reps), weight: parseFloat(weight) });
    setReps(""); 
    // Keep weight for next set convenience
  };

  const targetSets = exercise.target_sets || 3;
  
  // Get technique display info
  const techniqueInfo = activeTechnique ? ADVANCED_TECHNIQUES.find(t => t.id === activeTechnique) : null;

  return (
    <div 
      onClick={!isActive ? onSelect : undefined}
      className={`relative rounded-xl transition-all duration-300 overflow-hidden ${
        isActive 
          ? 'bg-[#151A25] border-2 border-tork-accentBlue/50 shadow-[0_0_30px_rgba(56,189,248,0.15)] z-10' 
          : 'bg-[#151A25] border border-white/5 opacity-70 hover:opacity-100 cursor-pointer'
      }`}
    >
       {/* Header */}
       <div className="p-4 flex justify-between items-start">
          <div className="flex gap-4 items-center">
             <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-lg ${
               isActive 
                 ? 'bg-tork-accentBlue text-black shadow-tork-accentBlue/20' 
                 : 'bg-[#2A303C] text-gray-400'
             }`}>
               {idx + 1}
             </div>
             <div>
               <h3 className={`font-bold text-base md:text-lg ${isActive ? 'text-white' : 'text-gray-300'}`}>
                 {exercise.exercise_name}
               </h3>
               <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <p className="text-xs text-tork-textMuted font-medium">
                    {exercise.muscle_group} • <span className={completedSets.length >= targetSets ? 'text-emerald-400' : ''}>{completedSets.length}/{targetSets}</span>
                  </p>
                  
                  {/* Superset Badge */}
                  {supersetInfo && (
                     <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded border bg-violet-500/10 text-violet-400 border-violet-500/20 font-bold uppercase">
                       <LinkIcon size={10} />
                       {supersetInfo.label} {supersetInfo.isFirst ? '(1)' : '(2)'}
                     </span>
                  )}
                  
                  {/* Other Technique Badge */}
                  {techniqueInfo && !supersetInfo && (
                     <span className={`text-[10px] px-1.5 py-0.5 rounded border ${techniqueInfo.bg} ${techniqueInfo.color} ${techniqueInfo.border} font-bold uppercase`}>
                       {techniqueInfo.title}
                     </span>
                  )}
               </div>
               
               {/* Linked Exercise Info */}
               {supersetInfo && (
                  <p className="text-[10px] text-violet-400/60 mt-1 flex items-center gap-1">
                    Pairs with: {supersetInfo.pairName}
                  </p>
               )}
             </div>
          </div>
          
          {/* Target Adjuster (Visual) */}
          {isActive && (
             <div className="flex items-center bg-[#0B0E14] rounded-lg border border-white/10 px-2 py-1 gap-3 shadow-inner">
                <button className="text-tork-textMuted hover:text-white transition-colors"><Minus size={14} /></button>
                <span className="text-sm font-bold text-white w-3 text-center">{targetSets}</span>
                <button className="text-tork-textMuted hover:text-white transition-colors"><Plus size={14} /></button>
             </div>
          )}
       </div>

       {isActive ? (
         <>
           {/* Tabs */}
           <div className="flex border-y border-white/5 bg-[#1A1F2E]">
              <button className="flex-1 py-3 flex items-center justify-center text-tork-accentBlue border-b-2 border-tork-accentBlue bg-tork-accentBlue/5 transition-colors">
                <Flame size={18} />
              </button>
              <button 
                onClick={onOpenTechniques}
                className={`flex-1 py-3 flex items-center justify-center transition-colors ${activeTechnique || supersetInfo ? 'text-amber-400 border-b-2 border-amber-400 bg-amber-400/5' : 'text-tork-textMuted hover:text-white'}`}
              >
                <Zap size={18} fill={(activeTechnique || supersetInfo) ? "currentColor" : "none"} />
              </button>
              <button className="flex-1 py-3 flex items-center justify-center text-tork-textMuted hover:text-white transition-colors">
                <Settings size={18} />
              </button>
              <button className="flex-1 py-3 flex items-center justify-center text-tork-textMuted hover:text-white transition-colors">
                <History size={18} />
              </button>
           </div>

           {/* Active Content */}
           <div className="p-4 space-y-5 bg-[#151A25]">
              
              {/* Sets List */}
              <div className="space-y-1">
                 {completedSets.map((set: any, i: number) => (
                   <div key={i} className="flex items-center gap-3 text-sm text-tork-textMuted px-2 py-1.5 rounded hover:bg-white/5 transition-colors">
                      <span className="w-6 h-6 rounded bg-[#1E2532] text-gray-400 flex items-center justify-center text-xs font-bold">{i + 1}</span>
                      <span className="text-white font-bold font-mono">{set.weight} <span className="text-xs text-gray-500 font-sans font-normal">kg</span></span>
                      <span className="text-white font-bold font-mono">x {set.reps}</span>
                      <CheckCircle size={14} className="ml-auto text-emerald-500" />
                   </div>
                 ))}
                 
                 {/* Current Set Placeholder */}
                 <div className="flex items-center gap-3 text-sm px-2 py-1.5 opacity-60">
                    <span className="w-6 h-6 rounded bg-[#1E2532] text-gray-500 flex items-center justify-center text-xs font-bold">{completedSets.length + 1}</span>
                    <span className="text-tork-textMuted italic">Not logged</span>
                 </div>
              </div>

              {/* Inputs */}
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[10px] text-tork-textMuted uppercase font-bold tracking-wider">
                       <RefreshCw size={12} className="text-tork-textMuted" /> Reps
                    </div>
                    <input 
                      type="number" 
                      placeholder="Reps"
                      value={reps}
                      onChange={(e) => setReps(e.target.value)}
                      className="w-full bg-[#0B0E14] border border-white/10 focus:border-tork-accentBlue/50 rounded-xl py-3 text-center text-xl font-bold text-white placeholder-gray-700 outline-none transition-all shadow-inner"
                    />
                 </div>
                 <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[10px] text-tork-textMuted uppercase font-bold tracking-wider">
                       <Lock size={12} className="text-tork-textMuted" /> Weight
                    </div>
                    <input 
                      type="number" 
                      placeholder="Weight"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      className="w-full bg-[#0B0E14] border border-white/10 focus:border-tork-accentBlue/50 rounded-xl py-3 text-center text-xl font-bold text-white placeholder-gray-700 outline-none transition-all shadow-inner"
                    />
                 </div>
              </div>

              {/* Log Button */}
              <button 
                onClick={handleLog}
                disabled={!reps || !weight}
                className="w-full py-4 rounded-xl font-bold text-base transition-all bg-[#38BDF8]/10 hover:bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/20 hover:border-[#38BDF8]/40 shadow-[0_0_15px_rgba(56,189,248,0.05)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Log Set {completedSets.length + 1}
              </button>

              {/* Notes */}
              <div>
                 <p className="text-[10px] text-tork-textMuted mb-2 uppercase font-bold tracking-wider">Exercise Notes</p>
                 <input 
                   value={notes}
                   onChange={(e) => setNotes(e.target.value)}
                   placeholder="Add notes..." 
                   className="w-full bg-[#0B0E14] border border-white/10 rounded-lg py-3 px-4 text-sm text-gray-300 focus:border-white/20 outline-none transition-colors"
                 />
              </div>
           </div>
         </>
       ) : (
         /* Collapsed View */
         <div className="px-4 pb-4">
            <div className="space-y-1 pl-12 border-l border-white/5 ml-8 py-1">
               {Array.from({length: targetSets}).map((_, i) => {
                  const isCompleted = i < completedSets.length;
                  const set = completedSets[i];
                  return (
                    <div key={i} className="flex items-center gap-3 text-sm py-1 pl-4">
                       <span className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold ${
                         isCompleted ? 'bg-[#1E2532] text-white' : 'bg-[#1E2532] text-gray-600'
                       }`}>
                         {i + 1}
                       </span>
                       {isCompleted ? (
                         <span className="text-gray-400 font-mono">{set.weight}kg x {set.reps}</span>
                       ) : (
                         <span className="text-gray-600">Not logged</span>
                       )}
                    </div>
                  );
               })}
            </div>
         </div>
       )}
    </div>
  );
};


// --- Main Active Workout Component ---

interface ActiveWorkoutProps {
  template: WorkoutTemplate;
  onFinish: (data: any) => void;
  onCancel: () => void;
}

export default function ActiveWorkout({ template, onFinish, onCancel }: ActiveWorkoutProps) {
  // State
  const [exercises, setExercises] = useState<any[]>(template.exercises || []);
  const [completedSets, setCompletedSets] = useState<Record<number, any[]>>({});
  const [exerciseTechniques, setExerciseTechniques] = useState<Record<number, string>>({}); 
  const [supersetGroups, setSupersetGroups] = useState<SupersetGroup[]>([]);
  
  const [elapsedTime, setElapsedTime] = useState(6); 
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  
  // UI State for Modal
  const [showTechniqueModal, setShowTechniqueModal] = useState(false);
  const [modalMode, setModalMode] = useState<'main' | 'superset_select'>('main');

  // Stats
  const currentVolume = Object.values(completedSets).flat().reduce((acc, set: any) => acc + (set.weight * set.reps), 0);
  
  // Timers
  useEffect(() => {
    const timer = setInterval(() => setElapsedTime(t => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // Helpers
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLogSet = (exerciseIdx: number, setData: any) => {
    setCompletedSets(prev => ({
      ...prev,
      [exerciseIdx]: [...(prev[exerciseIdx] || []), setData]
    }));
  };

  const handleFinish = () => {
    const summary = {
      templateName: template.name,
      duration: elapsedTime,
      totalVolume: currentVolume,
      date: new Date().toISOString(),
      supersetGroups // Include superset data in result
    };
    onFinish(summary);
  };

  const handleSelectTechnique = (techId: string) => {
    if (techId === 'superset') {
      // Switch modal to superset selection mode
      setModalMode('superset_select');
      return;
    }

    // Toggle normal technique
    setExerciseTechniques(prev => {
      const copy = { ...prev };
      if (copy[currentExerciseIndex] === techId) {
        delete copy[currentExerciseIndex];
      } else {
        copy[currentExerciseIndex] = techId;
      }
      return copy;
    });
    setShowTechniqueModal(false);
  };

  const createSuperset = (partnerIndex: number) => {
    const currentEx = exercises[currentExerciseIndex];
    const partnerEx = exercises[partnerIndex];
    
    // Determine Label (A, B, C...)
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const nextLabelIndex = supersetGroups.length % 26;
    const label = `Superset ${alphabet[nextLabelIndex]}`;

    const newGroup: SupersetGroup = {
      id: `ss-${Date.now()}`,
      order_index: nextLabelIndex,
      label: label,
      exercise1_name: currentEx.exercise_name,
      exercise2_name: partnerEx.exercise_name,
      exercise1_index: currentExerciseIndex,
      exercise2_index: partnerIndex
    };

    setSupersetGroups(prev => [...prev, newGroup]);
    
    // Mark both as having a 'superset' technique implicitly or explicitly if needed
    // We update exerciseTechniques to show the icon active
    setExerciseTechniques(prev => ({
      ...prev,
      [currentExerciseIndex]: 'superset',
      [partnerIndex]: 'superset'
    }));

    setShowTechniqueModal(false);
    setModalMode('main');
  };

  const getSupersetInfo = (exerciseIndex: number) => {
    const group = supersetGroups.find(g => g.exercise1_index === exerciseIndex || g.exercise2_index === exerciseIndex);
    if (!group) return null;
    
    const isFirst = group.exercise1_index === exerciseIndex;
    return {
      label: group.label,
      pairName: isFirst ? group.exercise2_name : group.exercise1_name,
      isFirst
    };
  };

  // Close modal handler to reset mode
  const handleCloseModal = () => {
    setShowTechniqueModal(false);
    setTimeout(() => setModalMode('main'), 300); // Reset after animation
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0E14] flex flex-col overflow-hidden font-sans">
      
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-4 bg-[#0B0E14]">
        <div className="flex items-center gap-4">
           <button 
             onClick={onCancel}
             className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-2 rounded-full transition-colors"
           >
             <X size={20} />
           </button>
           
           <div className="flex items-center gap-2 text-white font-bold font-mono">
              <Timer size={16} className="text-tork-accentBlue" />
              {formatTime(elapsedTime)}
           </div>

           <h2 className="text-white font-bold text-sm md:text-base truncate max-w-[150px] md:max-w-xs">
             {template.name}
           </h2>
        </div>

        <div className="flex items-center gap-3">
           <button 
             onClick={onCancel}
             className="p-2 rounded-lg bg-[#151A25] border border-white/10 text-tork-accentBlue hover:bg-white/5 transition-colors"
           >
             <Home size={18} />
           </button>
           <button 
             onClick={handleFinish}
             className="p-2 rounded-lg bg-[#34D399]/20 border border-[#34D399]/30 text-[#34D399] hover:bg-[#34D399]/30 transition-colors"
           >
             <CheckCircle size={18} fill="currentColor" className="text-[#34D399] bg-transparent" />
           </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="px-4 grid grid-cols-2 gap-3 mb-4">
         <div className="bg-[#151A25] border border-white/5 rounded-xl p-3">
            <p className="text-[10px] text-tork-textMuted uppercase tracking-wider mb-1">Current</p>
            <p className="text-xl font-bold text-tork-accentBlue">{currentVolume.toLocaleString()}</p>
         </div>
         <div className="bg-[#151A25] border border-white/5 rounded-xl p-3">
            <p className="text-[10px] text-tork-textMuted uppercase tracking-wider mb-1">Previous</p>
            <p className="text-xl font-bold text-gray-500">0</p>
         </div>
      </div>

      {/* Exercise List */}
      <div className="flex-1 overflow-y-auto px-4 pb-20 custom-scrollbar space-y-4">
        {exercises.map((ex, idx) => (
          <ActiveExerciseCard 
            key={idx}
            idx={idx}
            exercise={ex}
            isActive={idx === currentExerciseIndex}
            activeTechnique={exerciseTechniques[idx]}
            supersetInfo={getSupersetInfo(idx)}
            completedSets={completedSets[idx] || []}
            onLogSet={(data) => handleLogSet(idx, data)}
            onSelect={() => setCurrentExerciseIndex(idx)}
            onOpenTechniques={() => {
              setModalMode('main');
              setShowTechniqueModal(true);
            }}
          />
        ))}
        
        <div className="h-20" /> {/* Spacer */}
      </div>

      {/* Advanced Techniques Modal */}
      <Modal 
        open={showTechniqueModal} 
        onOpenChange={handleCloseModal} 
        title={
          <div className="flex items-center gap-2 text-violet-400">
            <Zap size={20} fill="currentColor" /> 
            {modalMode === 'main' ? 'Advanced Techniques' : 'Create Superset'}
          </div>
        }
      >
        <div className="space-y-4 pb-2">
          
          {modalMode === 'main' ? (
            <>
              <p className="text-sm text-tork-textMuted">Select an advanced technique for this exercise</p>
              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 custom-scrollbar">
                {ADVANCED_TECHNIQUES.map((tech) => {
                   const Icon = tech.icon;
                   // Logic: if current exercise is part of a superset group, 'superset' is selected
                   const isSuperset = tech.id === 'superset' && !!getSupersetInfo(currentExerciseIndex);
                   const isSelected = isSuperset || exerciseTechniques[currentExerciseIndex] === tech.id;
                   
                   return (
                     <div 
                       key={tech.id}
                       onClick={() => handleSelectTechnique(isSelected ? '' : tech.id)} 
                       className={`
                         p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-4
                         ${isSelected 
                           ? 'bg-violet-500/20 border-violet-500 shadow-lg shadow-violet-900/20' 
                           : 'bg-[#1A1F2E] border-white/5 hover:border-white/20 hover:bg-[#252A3B]'
                         }
                       `}
                     >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tech.bg} ${tech.color}`}>
                           <Icon size={20} />
                        </div>
                        <div>
                           <h4 className={`font-bold text-base mb-1 ${isSelected ? 'text-white' : 'text-gray-200'}`}>
                             {tech.title}
                           </h4>
                           <p className="text-xs text-tork-textMuted leading-relaxed">
                             {tech.description}
                           </p>
                        </div>
                     </div>
                   );
                })}
              </div>
            </>
          ) : (
            /* Superset Selection Mode */
            <div className="animate-in slide-in-from-right-4 duration-300">
               <div className="flex items-center gap-2 mb-4">
                  <button onClick={() => setModalMode('main')} className="text-xs text-tork-textMuted hover:text-white flex items-center gap-1">
                     <LinkIcon size={12} /> Back to list
                  </button>
               </div>
               <p className="text-sm text-white font-bold mb-2">Pair <span className="text-violet-400">{exercises[currentExerciseIndex].exercise_name}</span> with:</p>
               
               <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
                  {exercises.map((ex, idx) => {
                    if (idx === currentExerciseIndex) return null;
                    // Check if already in a group
                    const existingGroup = getSupersetInfo(idx);
                    const disabled = !!existingGroup;
                    
                    return (
                      <button
                        key={idx}
                        disabled={disabled}
                        onClick={() => createSuperset(idx)}
                        className={`w-full p-3 rounded-lg border flex items-center justify-between transition-colors ${
                          disabled 
                            ? 'bg-white/5 border-transparent opacity-50 cursor-not-allowed' 
                            : 'bg-[#1A1F2E] border-white/5 hover:border-violet-500 hover:bg-[#252A3B]'
                        }`}
                      >
                         <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded bg-[#0B0E14] text-xs flex items-center justify-center text-gray-500 font-mono">{idx + 1}</span>
                            <div className="text-left">
                               <p className="text-sm font-bold text-white">{ex.exercise_name}</p>
                               <p className="text-xs text-tork-textMuted">{ex.muscle_group}</p>
                            </div>
                         </div>
                         {disabled && <span className="text-[10px] text-gray-500">Already grouped</span>}
                      </button>
                    )
                  })}
               </div>
            </div>
          )}
        </div>
      </Modal>

    </div>
  );
}
