import React, { useState, useEffect, useRef } from "react";
import { 
  X, Timer, CheckCircle, Flame, Zap, Settings, History, 
  Minus, Plus, Home, RefreshCw, Lock, Layers, TrendingDown, 
  Clock, Activity, Repeat, Link as LinkIcon, AlertCircle,
  Sparkles, Trash2, PenTool, Dumbbell
} from "lucide-react";
import { WorkoutTemplate } from "./Workouts";
import { Modal, Button, Badge, Input, Label, Card } from "./ui/UiComponents";
import ExerciseSelector from "./ExerciseSelector";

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

// --- Superset Type Definition ---
interface SupersetGroup {
  id: string;
  order_index: number;
  label: string;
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
  activeTechnique?: string | { type: string, config?: any };
  supersetInfo?: { label: string, pairName: string, isFirst: boolean } | null;
  completedSets: any[];
  activeDropSet?: { currentDrop: number, totalDrops: number } | null;
  onLogSet: (data: any) => void;
  onSelect: () => void;
  onOpenTechniques: () => void;
  onOpenSettings: () => void;
  onUpdateTargetSets: (newVal: number) => void;
}

const ActiveExerciseCard: React.FC<ActiveExerciseCardProps> = ({ 
  exercise, 
  idx, 
  isActive, 
  activeTechnique,
  supersetInfo,
  completedSets, 
  activeDropSet,
  onLogSet,
  onSelect,
  onOpenTechniques,
  onOpenSettings,
  onUpdateTargetSets
}) => {
  const [reps, setReps] = useState("");
  const [weight, setWeight] = useState("");
  const [innerTab, setInnerTab] = useState<'log' | 'history'>('log');
  
  // Auto-fill weight logic
  useEffect(() => {
    // If drop set is active, autofill reduced weight
    if (activeDropSet && weight) {
       // Reduce by ~25%
       const currentWeight = parseFloat(weight);
       const reduced = Math.round((currentWeight * 0.75) / 2.5) * 2.5; // round to nearest 2.5
       setWeight(reduced.toString());
       setReps(""); // Clear reps for next effort
       return;
    }

    // Normal auto-fill from previous set
    if (completedSets.length > 0 && !weight && !activeDropSet) {
      const lastSet = completedSets[completedSets.length - 1];
      // Only auto-fill if last set wasn't a drop set (unless we want to start next set heavy again)
      // Usually next main set goes back to heavy weight
      if (!lastSet.isDrop) {
         setWeight(lastSet.weight);
      } else {
         // Find last main set
         const lastMain = [...completedSets].reverse().find(s => !s.isDrop);
         if (lastMain) setWeight(lastMain.weight);
      }
    }
  }, [completedSets.length, activeDropSet]); 

  const handleLog = () => {
    if (!reps || !weight) return;
    onLogSet({ reps: parseInt(reps), weight: parseFloat(weight) });
    setReps(""); 
    // Keep weight for next set convenience
  };

  const targetSets = exercise.target_sets || 3;
  
  const techId = typeof activeTechnique === 'string' ? activeTechnique : activeTechnique?.type;
  const techniqueInfo = techId ? ADVANCED_TECHNIQUES.find(t => t.id === techId) : null;

  return (
    <div 
      id={`card-${idx}`}
      onClick={!isActive ? onSelect : undefined}
      className={`relative rounded-xl transition-all duration-300 overflow-hidden ${
        isActive 
          ? 'bg-[#151A25] border-2 rgb-border-animate z-10' 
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
                    {exercise.muscle_group} • <span className={completedSets.filter(s=>!s.isDrop).length >= targetSets ? 'text-emerald-400' : ''}>{completedSets.filter(s=>!s.isDrop).length}/{targetSets}</span>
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
          
          {/* Target Adjuster */}
          {isActive && (
             <div className="flex items-center bg-[#0B0E14] rounded-lg border border-white/10 px-2 py-1 gap-3 shadow-inner">
                <button 
                  onClick={(e) => { e.stopPropagation(); onUpdateTargetSets(targetSets - 1); }}
                  className="text-tork-textMuted hover:text-white transition-colors p-1"
                >
                  <Minus size={14} />
                </button>
                <span className="text-sm font-bold text-white w-3 text-center">{targetSets}</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); onUpdateTargetSets(targetSets + 1); }}
                  className="text-tork-textMuted hover:text-white transition-colors p-1"
                >
                  <Plus size={14} />
                </button>
             </div>
          )}
       </div>

       {isActive ? (
         <>
           {/* Tabs */}
           <div className="flex border-y border-white/5 bg-[#1A1F2E]">
              <button 
                onClick={() => setInnerTab('log')}
                className={`flex-1 py-3 flex items-center justify-center transition-colors ${
                  innerTab === 'log' 
                    ? 'text-tork-accentBlue border-b-2 border-tork-accentBlue bg-tork-accentBlue/5' 
                    : 'text-tork-textMuted hover:text-white'
                }`}>
                <Flame size={18} />
              </button>
              <button 
                onClick={onOpenTechniques}
                className={`flex-1 py-3 flex items-center justify-center transition-colors ${techId || supersetInfo ? 'text-amber-400 border-b-2 border-amber-400 bg-amber-400/5' : 'text-tork-textMuted hover:text-white'}`}
              >
                <Zap size={18} fill={(techId || supersetInfo) ? "currentColor" : "none"} />
              </button>
              <button 
                onClick={onOpenSettings}
                className="flex-1 py-3 flex items-center justify-center text-tork-textMuted hover:text-white transition-colors"
              >
                <Settings size={18} />
              </button>
              <button 
                onClick={() => setInnerTab('history')}
                className={`flex-1 py-3 flex items-center justify-center transition-colors ${
                  innerTab === 'history'
                    ? 'bg-purple-600 text-white border-b-2 border-purple-500'
                    : 'text-tork-textMuted hover:text-white'
                }`}
              >
                <History size={18} />
              </button>
           </div>

           {/* Active Content */}
           <div className="p-4 space-y-5 bg-[#151A25]">
              
              {innerTab === 'log' ? (
                <>
                  {/* Sets List */}
                  <div className="space-y-1">
                     {/* Render Completed Sets */}
                     {completedSets.map((set: any, i: number) => {
                       const setNumber = set.isDrop ? null : completedSets.slice(0, i + 1).filter(s => !s.isDrop).length;
                       
                       return (
                         <div key={i} className={`flex items-center gap-3 text-sm px-2 py-1.5 rounded hover:bg-white/5 transition-colors ${set.isDrop ? 'bg-orange-500/10 border-l-2 border-orange-500 ml-4' : 'text-tork-textMuted'}`}>
                            <span className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold ${set.isDrop ? 'text-orange-500' : 'bg-[#1E2532] text-gray-400'}`}>
                              {set.isDrop ? <TrendingDown size={12} /> : setNumber}
                            </span>
                            <span className="text-white font-bold font-mono">{set.weight} <span className="text-xs text-gray-500 font-sans font-normal">kg</span></span>
                            <span className="text-white font-bold font-mono">x {set.reps}</span>
                            
                            {set.extras && (
                              <span className="text-[10px] text-tork-textMuted ml-2 border border-white/10 px-1 rounded">
                                {set.extras}
                              </span>
                            )}

                            <CheckCircle size={14} className="ml-auto text-emerald-500" />
                         </div>
                       );
                     })}

                     {/* Render Remaining (Not Logged) Target Sets */}
                     {Array.from({ length: Math.max(0, targetSets - completedSets.filter(s => !s.isDrop).length) }).map((_, i) => {
                        const nextSetNum = completedSets.filter(s => !s.isDrop).length + i + 1;
                        return (
                           <div key={`pending-${i}`} className="flex items-center gap-3 text-sm px-2 py-1.5 rounded">
                              <span className="w-6 h-6 rounded flex items-center justify-center text-xs font-bold bg-[#1E2532] text-gray-600">
                                 {nextSetNum}
                              </span>
                              <span className="text-tork-textMuted italic opacity-50">Not logged</span>
                           </div>
                        );
                     })}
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
                    className={`w-full py-4 rounded-xl font-bold text-base transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                      activeDropSet 
                        ? 'bg-orange-500/10 text-orange-500 border border-orange-500/30 hover:bg-orange-500/20'
                        : 'bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/20 hover:bg-[#38BDF8]/20'
                    }`}
                  >
                    {activeDropSet 
                      ? `Log Drop ${activeDropSet.currentDrop} / ${activeDropSet.totalDrops}` 
                      : `Log Set ${completedSets.filter(s=>!s.isDrop).length + 1}`
                    }
                  </button>
                </>
              ) : (
                /* History / Previous Session View */
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="flex items-center gap-2 text-white font-bold">
                        <History size={16} className="text-purple-400" />
                        <h3>Previous Session</h3>
                    </div>
                    
                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-[#0B0E14] p-3 rounded-lg border border-white/5">
                            <p className="text-xs text-tork-textMuted">Total Sets</p>
                            <p className="text-xl font-bold text-white">3</p>
                        </div>
                        <div className="bg-[#0B0E14] p-3 rounded-lg border border-white/5">
                            <p className="text-xs text-tork-textMuted">Avg RPE</p>
                            <p className="text-xl font-bold text-tork-accentBlue">8.2</p>
                        </div>
                    </div>

                    {/* Set Breakdown */}
                    <div className="space-y-2">
                        <p className="text-xs text-tork-textMuted font-bold uppercase tracking-wider">Set Breakdown:</p>
                        {[
                            { set: 1, reps: 10, weight: 80, rpe: 8.5 },
                            { set: 2, reps: 10, weight: 80, rpe: 8 },
                            { set: 3, reps: 9, weight: 80, rpe: null }
                        ].map((s) => (
                            <div key={s.set} className="flex items-center justify-between p-3 bg-[#0B0E14] rounded-lg border border-white/5">
                                <span className="text-sm text-tork-textMuted">Set {s.set}</span>
                                <span className="text-sm font-bold text-white">{s.reps} reps × {s.weight} lbs</span>
                                <div className="bg-[#1A1F2E] px-2 py-1 rounded border border-white/5">
                                    <span className="text-[10px] font-mono text-gray-400">RPE {s.rpe ?? '—'}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
              )}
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


// --- Helper Components for Settings Menu ---
const ActionButton = ({ icon: Icon, color, title, desc, onClick }: any) => (
  <button 
    onClick={onClick}
    className="w-full p-4 rounded-xl border border-white/5 bg-[#1A1F2E] hover:bg-[#252A3B] hover:border-white/10 flex items-center gap-4 transition-all group text-left"
  >
     <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform ${color.replace('text-', 'bg-').replace('400', '500')}/20`}>
        <Icon className={color} size={20} />
     </div>
     <div>
        <h4 className="font-bold text-white text-sm">{title}</h4>
        <p className="text-xs text-tork-textMuted">{desc}</p>
     </div>
  </button>
);


// --- Main Active Workout Component ---

interface ActiveWorkoutProps {
  template: WorkoutTemplate;
  onFinish: (data: any) => void;
  onCancel: () => void;
}

export default function ActiveWorkout({ template, onFinish, onCancel }: ActiveWorkoutProps) {
  const [exercises, setExercises] = useState<any[]>(template.exercises || []);
  const [completedSets, setCompletedSets] = useState<Record<number, any[]>>({});
  const [exerciseTechniques, setExerciseTechniques] = useState<Record<number, string | {type: string, config: any}>>({}); 
  const [supersetGroups, setSupersetGroups] = useState<SupersetGroup[]>([]);
  
  const [elapsedTime, setElapsedTime] = useState(0); 
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  
  // UI State
  const [showTechniqueModal, setShowTechniqueModal] = useState(false);
  const [modalMode, setModalMode] = useState<'main' | 'superset_select'>('main');
  
  // Exercise Actions (Settings) State
  const [settingsExerciseIdx, setSettingsExerciseIdx] = useState<number | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  const [selectorMode, setSelectorMode] = useState<'add' | 'replace'>('add');
  const [showManualAdd, setShowManualAdd] = useState(false);
  
  // Manual Exercise Input
  const [manualExerciseName, setManualExerciseName] = useState("");
  const [manualExerciseSets, setManualExerciseSets] = useState("3");

  // Interaction State for Special Techniques
  const [pendingSet, setPendingSet] = useState<{exerciseIdx: number, data: any, type: string} | null>(null);
  const [activeDropSets, setActiveDropSets] = useState<Record<number, {currentDrop: number, totalDrops: number}>>({});

  const [rirValue, setRirValue] = useState("");
  const [dropSetCount, setDropSetCount] = useState(3);
  const [restPauseReps, setRestPauseReps] = useState("");
  
  // Stats
  const currentVolume = Object.values(completedSets).flat().reduce((acc, set: any) => acc + (set.weight * set.reps), 0);
  
  // Timers
  useEffect(() => {
    const timer = setInterval(() => setElapsedTime(t => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- Handlers for Techniques ---

  const handleLogSet = (exerciseIdx: number, setData: any) => {
    const technique = exerciseTechniques[exerciseIdx];
    const techType = typeof technique === 'string' ? technique : technique?.type;

    // 1. Check for Active Drop Set
    if (activeDropSets[exerciseIdx]) {
       // We are logging a drop set
       commitSet(exerciseIdx, { ...setData, isDrop: true });
       
       setActiveDropSets(prev => {
         const current = prev[exerciseIdx];
         if (current.currentDrop < current.totalDrops) {
           // Advance drop
           return { ...prev, [exerciseIdx]: { ...current, currentDrop: current.currentDrop + 1 } };
         } else {
           // Finished drops
           const next = { ...prev };
           delete next[exerciseIdx];
           return next;
         }
       });
       return;
    }

    // 2. Intercept for Techniques
    if (techType === 'rir') {
       setPendingSet({ exerciseIdx, data: setData, type: 'rir' });
       return;
    }
    
    if (techType === 'rest_pause' || techType === 'partials') {
       setPendingSet({ exerciseIdx, data: setData, type: techType });
       return;
    }

    // 3. Start Drop Set Chain
    if (techType === 'drop_set') {
       // Log the main set
       commitSet(exerciseIdx, setData);
       
       // Initialize drop set state
       const config = (technique as any).config || { drops: 1 };
       setActiveDropSets(prev => ({
         ...prev,
         [exerciseIdx]: { currentDrop: 1, totalDrops: config.drops }
       }));
       return;
    }

    // 4. Standard Log
    commitSet(exerciseIdx, setData);
  };

  const commitSet = (exerciseIdx: number, setData: any) => {
    setCompletedSets(prev => ({
      ...prev,
      [exerciseIdx]: [...(prev[exerciseIdx] || []), setData]
    }));

    // Auto-advance logic (Simplified)
    const superset = getSupersetInfo(exerciseIdx);
    if (superset) {
       const partnerIdx = superset.pairIndex;
       const partnerSets = completedSets[partnerIdx]?.length || 0;
       const mySets = (completedSets[exerciseIdx]?.length || 0) + 1; // +1 because state update is async
       
       if (partnerSets < mySets) {
          // Switch to partner
          setTimeout(() => {
             setCurrentExerciseIndex(partnerIdx);
             const el = document.getElementById(`card-${partnerIdx}`);
             el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 500);
       }
    }
  };

  const finalizePendingSet = (extras: any) => {
    if (!pendingSet) return;
    
    const finalData = { 
      ...pendingSet.data, 
      ...extras 
    };
    
    commitSet(pendingSet.exerciseIdx, finalData);
    setPendingSet(null);
    setRirValue("");
    setRestPauseReps("");
  };

  // --- Technique Selection ---

  const handleSelectTechnique = (techId: string) => {
    if (techId === 'superset') {
      setModalMode('superset_select');
      return;
    }

    if (techId === 'drop_set') {
       setExerciseTechniques(prev => {
         const existing = prev[currentExerciseIndex];
         if (existing && (typeof existing === 'object' ? existing.type : existing) === 'drop_set') {
            const next = {...prev}; delete next[currentExerciseIndex]; return next;
         }
         return { ...prev, [currentExerciseIndex]: { type: 'drop_set', config: { drops: 3 } } };
       });
       setShowTechniqueModal(false);
       return;
    }

    setExerciseTechniques(prev => {
      const copy = { ...prev };
      const current = copy[currentExerciseIndex];
      const currentId = typeof current === 'string' ? current : current?.type;
      
      if (currentId === techId) {
        delete copy[currentExerciseIndex];
      } else {
        copy[currentExerciseIndex] = techId;
      }
      return copy;
    });
    setShowTechniqueModal(false);
  };

  // --- Exercise Actions (Settings) Handlers ---

  const handleExerciseSelectorSelect = (selected: any[]) => {
    if (selected.length === 0) return;

    if (selectorMode === 'add') {
      // Add new exercises to end of list
      const newExercises = selected.map(ex => ({
        exercise_name: ex.name,
        muscle_group: ex.muscle,
        target_sets: 3,
      }));
      setExercises(prev => [...prev, ...newExercises]);
    } else if (selectorMode === 'replace' && settingsExerciseIdx !== null) {
      // Replace existing exercise
      const replacement = selected[0];
      setExercises(prev => {
        const next = [...prev];
        next[settingsExerciseIdx] = {
          ...next[settingsExerciseIdx],
          exercise_name: replacement.name,
          muscle_group: replacement.muscle,
        };
        return next;
      });
      // Clear logs for this index as it's a new exercise
      setCompletedSets(prev => {
        const next = {...prev};
        delete next[settingsExerciseIdx];
        return next;
      });
    }
    
    setShowExerciseSelector(false);
    setShowSettingsModal(false);
  };

  const handleManualAddSubmit = () => {
    if (!manualExerciseName) return;
    const newEx = {
      exercise_name: manualExerciseName,
      muscle_group: "Custom",
      target_sets: parseInt(manualExerciseSets) || 3
    };
    setExercises(prev => [...prev, newEx]);
    setShowManualAdd(false);
    setShowSettingsModal(false);
    setManualExerciseName("");
  };

  const handleDeleteExercise = () => {
    if (settingsExerciseIdx === null) return;
    
    // Remove exercise at index and shift everything else down
    const idxToRemove = settingsExerciseIdx;
    
    // 1. Remove from exercises array
    setExercises(prev => prev.filter((_, i) => i !== idxToRemove));
    
    // 2. Re-index completed sets
    setCompletedSets(prev => {
      const next: Record<number, any[]> = {};
      Object.keys(prev).forEach(key => {
        const k = parseInt(key);
        if (k < idxToRemove) next[k] = prev[k];
        if (k > idxToRemove) next[k - 1] = prev[k];
      });
      return next;
    });

    // 3. Re-index techniques
    setExerciseTechniques(prev => {
      const next: Record<number, any> = {};
      Object.keys(prev).forEach(key => {
        const k = parseInt(key);
        if (k < idxToRemove) next[k] = prev[k];
        if (k > idxToRemove) next[k - 1] = prev[k];
      });
      return next;
    });

    // 4. Clean up supersets involving this index
    setSupersetGroups(prev => {
      // Remove groups containing the deleted exercise
      const filtered = prev.filter(ss => ss.exercise1_index !== idxToRemove && ss.exercise2_index !== idxToRemove);
      // Adjust indices for remaining groups
      return filtered.map(ss => ({
        ...ss,
        exercise1_index: ss.exercise1_index > idxToRemove ? ss.exercise1_index - 1 : ss.exercise1_index,
        exercise2_index: ss.exercise2_index > idxToRemove ? ss.exercise2_index - 1 : ss.exercise2_index
      }));
    });

    // 5. Adjust current index if needed
    if (currentExerciseIndex >= idxToRemove && currentExerciseIndex > 0) {
      setCurrentExerciseIndex(c => c - 1);
    }

    setShowSettingsModal(false);
  };

  // --- Superset Logic ---

  const createSuperset = (partnerIndex: number) => {
    const currentEx = exercises[currentExerciseIndex];
    const partnerEx = exercises[partnerIndex];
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
    
    // Mark both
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
      pairIndex: isFirst ? group.exercise2_index : group.exercise1_index,
      isFirst
    };
  };

  // --- Rendering ---

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleUpdateTargetSets = (idx: number, newAmount: number) => {
    if (newAmount < 1) return;
    setExercises(prev => {
      const next = [...prev];
      next[idx] = { ...next[idx], target_sets: newAmount };
      return next;
    });
  };

  const handleCloseModal = (open: boolean) => {
    setShowTechniqueModal(open);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0E14] flex flex-col overflow-hidden font-sans">
      <style>{`
        @keyframes rgb-border-pulse {
          0% { border-color: #38BDF8; box-shadow: 0 0 20px rgba(56,189,248,0.2); }
          33% { border-color: #A78BFA; box-shadow: 0 0 20px rgba(167,139,250,0.2); }
          66% { border-color: #34D399; box-shadow: 0 0 20px rgba(52,211,153,0.2); }
          100% { border-color: #38BDF8; box-shadow: 0 0 20px rgba(56,189,248,0.2); }
        }
        .rgb-border-animate {
          animation: rgb-border-pulse 4s infinite linear;
        }
      `}</style>

      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-4 bg-[#0B0E14]">
        <div className="flex items-center gap-4">
           <button onClick={onCancel} className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-2 rounded-full transition-colors">
             <X size={20} />
           </button>
           <div className="flex items-center gap-2 text-white font-bold font-mono">
              <Timer size={16} className="text-tork-accentBlue" />
              {formatTime(elapsedTime)}
           </div>
           <h2 className="text-white font-bold text-sm md:text-base truncate max-w-[150px] md:max-w-xs">{template.name}</h2>
        </div>
        <div className="flex items-center gap-3">
           <button onClick={onCancel} className="p-2 rounded-lg bg-[#151A25] border border-white/10 text-tork-accentBlue hover:bg-white/5 transition-colors">
             <Home size={18} />
           </button>
           <button onClick={() => onFinish({ templateName: template.name, duration: elapsedTime, totalVolume: currentVolume, date: new Date().toISOString() })} className="p-2 rounded-lg bg-[#34D399]/20 border border-[#34D399]/30 text-[#34D399] hover:bg-[#34D399]/30 transition-colors">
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
            activeDropSet={activeDropSets[idx]}
            onLogSet={(data) => handleLogSet(idx, data)}
            onSelect={() => setCurrentExerciseIndex(idx)}
            onUpdateTargetSets={(val) => handleUpdateTargetSets(idx, val)}
            onOpenTechniques={() => {
              setModalMode('main');
              setShowTechniqueModal(true);
            }}
            onOpenSettings={() => {
              setSettingsExerciseIdx(idx);
              setShowSettingsModal(true);
            }}
          />
        ))}
        <div className="h-20" />
      </div>

      {/* Exercise Actions (Settings) Modal */}
      <Modal 
        open={showSettingsModal} 
        onOpenChange={setShowSettingsModal}
        title="Exercise Actions"
      >
        <div className="space-y-3">
          <p className="text-sm text-tork-textMuted -mt-2 mb-2">Manage this exercise</p>
          
          <ActionButton 
            icon={Sparkles} color="text-cyan-400" 
            title="AI Exercise Swap" desc="AI will find an alternative"
            onClick={() => {
               // Placeholder for AI swap logic - reuses replace mode for now
               setSelectorMode('replace');
               setShowExerciseSelector(true);
            }}
          />
          <ActionButton 
            icon={RefreshCw} color="text-violet-400" 
            title="Replace from Library" desc="Choose from database"
            onClick={() => {
               setSelectorMode('replace');
               setShowExerciseSelector(true);
            }}
          />
          <ActionButton 
            icon={Plus} color="text-emerald-400" 
            title="Add from Library" desc="Add another exercise"
            onClick={() => {
               setSelectorMode('add');
               setShowExerciseSelector(true);
            }}
          />
          <ActionButton 
            icon={Plus} color="text-amber-400" 
            title="Add Manually" desc="Create custom exercise"
            onClick={() => {
               setShowManualAdd(true);
            }}
          />
          
          <div className="pt-2">
              <button 
                onClick={handleDeleteExercise}
                className="w-full p-4 rounded-xl border border-red-900/30 bg-red-900/10 hover:bg-red-900/20 flex items-center gap-4 transition-all group text-left"
              >
                 <div className="w-10 h-10 rounded-lg bg-red-900/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Trash2 className="text-red-500" size={20} />
                 </div>
                 <div>
                    <h4 className="font-bold text-red-400">Delete Exercise</h4>
                    <p className="text-xs text-red-400/60">Remove from workout</p>
                 </div>
              </button>
          </div>
        </div>
      </Modal>

      {/* Manual Add Modal */}
      <Modal open={showManualAdd} onOpenChange={setShowManualAdd} title="Custom Exercise">
         <div className="space-y-4">
            <div>
               <Label>Exercise Name</Label>
               <Input value={manualExerciseName} onChange={e => setManualExerciseName(e.target.value)} placeholder="e.g. Weighted Planks" />
            </div>
            <div>
               <Label>Target Sets</Label>
               <Input type="number" value={manualExerciseSets} onChange={e => setManualExerciseSets(e.target.value)} />
            </div>
            <Button onClick={handleManualAddSubmit} className="w-full">Add to Workout</Button>
         </div>
      </Modal>

      {/* Exercise Selector */}
      {showExerciseSelector && (
         <ExerciseSelector 
            onClose={() => setShowExerciseSelector(false)}
            onSelect={handleExerciseSelectorSelect}
         />
      )}

      {/* Advanced Techniques Selection Modal */}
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
                   const currentTech = exerciseTechniques[currentExerciseIndex];
                   const currentTechId = typeof currentTech === 'string' ? currentTech : currentTech?.type;
                   const isSuperset = tech.id === 'superset' && !!getSupersetInfo(currentExerciseIndex);
                   const isSelected = isSuperset || currentTechId === tech.id;
                   
                   return (
                     <div 
                       key={tech.id}
                       onClick={() => handleSelectTechnique(isSelected ? '' : tech.id)} 
                       className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-4 ${isSelected ? 'bg-violet-500/20 border-violet-500 shadow-lg shadow-violet-900/20' : 'bg-[#1A1F2E] border-white/5 hover:border-white/20 hover:bg-[#252A3B]'}`}
                     >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tech.bg} ${tech.color}`}>
                           <Icon size={20} />
                        </div>
                        <div>
                           <h4 className={`font-bold text-base mb-1 ${isSelected ? 'text-white' : 'text-gray-200'}`}>{tech.title}</h4>
                           <p className="text-xs text-tork-textMuted leading-relaxed">{tech.description}</p>
                        </div>
                     </div>
                   );
                })}
              </div>
            </>
          ) : (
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
                    const existingGroup = getSupersetInfo(idx);
                    const disabled = !!existingGroup;
                    return (
                      <button key={idx} disabled={disabled} onClick={() => createSuperset(idx)} className={`w-full p-3 rounded-lg border flex items-center justify-between transition-colors ${disabled ? 'bg-white/5 border-transparent opacity-50 cursor-not-allowed' : 'bg-[#1A1F2E] border-white/5 hover:border-violet-500 hover:bg-[#252A3B]'}`}>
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

      {/* RIR Input Modal */}
      <Modal open={pendingSet?.type === 'rir'} onOpenChange={() => setPendingSet(null)} title="Reps in Reserve">
         <div className="space-y-4">
            <p className="text-sm text-tork-textMuted">How many more reps could you have done?</p>
            <div className="grid grid-cols-3 gap-3">
               {[0,1,2,3,4,5].map(val => (
                 <button key={val} onClick={() => finalizePendingSet({ extras: `RIR: ${val}` })} className="py-4 rounded-xl bg-[#1A1F2E] border border-white/5 hover:border-blue-500 hover:bg-blue-500/10 text-white font-bold text-xl transition-all">
                    {val}
                 </button>
               ))}
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-lg flex gap-3 items-center">
               <Zap size={16} className="text-blue-400 shrink-0" />
               <p className="text-xs text-blue-200">0 means you went to absolute failure.</p>
            </div>
         </div>
      </Modal>

      {/* Rest Pause / Partials Modal */}
      <Modal open={pendingSet?.type === 'rest_pause' || pendingSet?.type === 'partials'} onOpenChange={() => setPendingSet(null)} title={pendingSet?.type === 'partials' ? "Partial Reps" : "Rest-Pause Reps"}>
         <div className="space-y-4">
            <p className="text-sm text-tork-textMuted">
               {pendingSet?.type === 'partials' 
                 ? "How many partial reps did you squeeze out after failure?" 
                 : "After resting 15s, how many extra reps did you get?"}
            </p>
            <Input 
               type="number" 
               placeholder="Extra Reps" 
               value={restPauseReps} 
               onChange={e => setRestPauseReps(e.target.value)} 
               className="text-center text-3xl h-16 font-bold"
               autoFocus
            />
            <Button onClick={() => finalizePendingSet({ extras: `+${restPauseReps} ${pendingSet?.type === 'partials' ? 'partials' : 'RP'}` })} disabled={!restPauseReps} className="w-full h-12 text-lg">
               Save Log
            </Button>
         </div>
      </Modal>

    </div>
  );
}