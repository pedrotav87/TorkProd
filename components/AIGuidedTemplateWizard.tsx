import React, { useState, useEffect } from "react";
import { 
  Sparkles, X, ArrowRight, ArrowLeft, CheckCircle, Brain, 
  Plus, Trash2, Zap, Calendar as CalendarIcon, 
  Dumbbell, ChevronUp, ChevronDown, Folder
} from "lucide-react";
import { Card, Button, Input, Label, Badge, Modal } from "./ui/UiComponents";
import ExerciseSelector from "./ExerciseSelector";
import { analyzeWorkoutTemplate } from "../services/geminiService";

// Constants & Types
const TECHNIQUE_EXPLANATIONS: Record<string, string> = {
  rest_pause: "Perform to failure, rest 15-20s, then continue.",
  drop_set: "Perform to failure, reduce weight 20-30%, continue.",
  rir: "Stop sets with X reps in reserve.",
  mtut: "Slow, controlled reps (3-5s).",
  superset: "Perform immediately after another exercise."
};

interface WizardProps {
  onClose: () => void;
  onSaveTemplate: (data: any) => void;
  folders?: { id: string; name: string }[];
}

export default function AIGuidedTemplateWizard({ onClose, onSaveTemplate, folders = [] }: WizardProps) {
  // State
  const [step, setStep] = useState(1);
  const [templateName, setTemplateName] = useState("");
  const [selectedFolderId, setSelectedFolderId] = useState<string>(folders[0]?.id || "default");
  
  // Exercise Data
  const [templateData, setTemplateData] = useState<{default_rest_seconds: number, exercises: any[]}>({
    default_rest_seconds: 90,
    exercises: []
  });

  // UI Toggles
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  const [showAdvancedDialog, setShowAdvancedDialog] = useState(false);
  
  // Advanced Techniques
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState<number | null>(null);
  const [exerciseTechniques, setExerciseTechniques] = useState<Record<number, string>>({});
  
  // Analysis
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);

  // Set default folder if available on mount
  useEffect(() => {
    if (folders.length > 0) {
      setSelectedFolderId(folders[0].id);
    }
  }, []);

  // --- Handlers ---

  const handleExerciseSelect = (exercises: any[]) => {
    const newExercises = exercises.map(ex => ({
      ...ex,
      exercise_name: ex.name,
      target_sets: 3,
      target_reps: 10,
      rest_seconds: templateData.default_rest_seconds,
      notes: ""
    }));
    setTemplateData(prev => ({
      ...prev,
      exercises: [...prev.exercises, ...newExercises]
    }));
    setShowExerciseSelector(false);
  };

  const updateExercise = (idx: number, field: string, value: any) => {
    const updated = [...templateData.exercises];
    updated[idx] = { ...updated[idx], [field]: value };
    setTemplateData(prev => ({ ...prev, exercises: updated }));
  };

  const moveExercise = (idx: number, direction: 'up' | 'down') => {
    if (direction === 'up' && idx === 0) return;
    if (direction === 'down' && idx === templateData.exercises.length - 1) return;
    
    const newIdx = direction === 'up' ? idx - 1 : idx + 1;
    const exercises = [...templateData.exercises];
    
    // Swap
    [exercises[idx], exercises[newIdx]] = [exercises[newIdx], exercises[idx]];
    setTemplateData(prev => ({ ...prev, exercises }));
    
    // Swap techniques keys simply (naive approach for this demo)
    const t1 = exerciseTechniques[idx];
    const t2 = exerciseTechniques[newIdx];
    const newTechniques = { ...exerciseTechniques };
    if (t1) newTechniques[newIdx] = t1; else delete newTechniques[newIdx];
    if (t2) newTechniques[idx] = t2; else delete newTechniques[idx];
    setExerciseTechniques(newTechniques);
  };

  const removeExercise = (idx: number) => {
    setTemplateData(prev => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== idx)
    }));
    // Cleanup technique
    const newTechniques = { ...exerciseTechniques };
    delete newTechniques[idx];
    setExerciseTechniques(newTechniques);
  };

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    const names = templateData.exercises.map(e => e.exercise_name);
    const result = await analyzeWorkoutTemplate(templateName, names);
    setAnalysis(result);
    setIsAnalyzing(false);
  };

  const handleFinish = () => {
    const finalData = {
      name: templateName,
      folderId: selectedFolderId,
      ...templateData,
      techniques: exerciseTechniques
    };
    onSaveTemplate(finalData);
    onClose();
  };

  // --- Steps Logic ---

  const canProceed = () => {
    if (step === 1) return templateName.trim().length > 0 && selectedFolderId;
    if (step === 3) return templateData.exercises.length > 0;
    return true;
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl h-[90vh] flex flex-col bg-[#0B0E14] border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-gradient-to-br from-tork-accentBlue to-violet-600 rounded-lg shadow-lg shadow-blue-500/20">
               <Sparkles className="text-white" size={20} />
             </div>
             <div>
               <h2 className="text-xl font-bold text-white">New Template</h2>
               <p className="text-xs text-tork-textMuted">AI Guided Wizard • Step {step}/5</p>
             </div>
          </div>
          <button onClick={onClose} className="text-tork-textMuted hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="flex gap-1 px-6 pt-6">
           {[1,2,3,4,5].map(s => (
             <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-500 ${s <= step ? 'bg-gradient-to-r from-tork-accentBlue to-violet-500' : 'bg-white/10'}`} />
           ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
           
           {/* STEP 1: Name & Folder */}
           {step === 1 && (
             <div className="flex flex-col items-center justify-center h-full space-y-8 animate-in fade-in slide-in-from-bottom-4">
               <div className="text-center space-y-2">
                 <h3 className="text-3xl font-bold text-white">Name your workout</h3>
                 <p className="text-tork-textMuted">Give it a specific name like "Heavy Chest Day"</p>
               </div>
               <Input 
                 autoFocus
                 value={templateName}
                 onChange={(e) => setTemplateName(e.target.value)}
                 className="text-center text-2xl py-8 border-tork-accentBlue/50 focus:border-tork-accentBlue max-w-lg"
                 placeholder="e.g. Upper Body Power"
               />
               
               <div className="w-full max-w-lg space-y-2">
                 <p className="text-sm text-tork-textMuted text-center">Save to Folder:</p>
                 <div className="grid grid-cols-2 gap-3 max-h-[200px] overflow-y-auto pr-1 custom-scrollbar">
                    {folders.map(folder => (
                      <div 
                          key={folder.id}
                          onClick={() => setSelectedFolderId(folder.id)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                            selectedFolderId === folder.id 
                            ? 'bg-tork-accentBlue/10 border-tork-accentBlue' 
                            : 'bg-white/5 border-white/5 hover:bg-white/10'
                          }`}
                      >
                          <div className={`p-2 rounded-lg ${selectedFolderId === folder.id ? 'bg-tork-accentBlue/20 text-tork-accentBlue' : 'bg-white/5 text-gray-400'}`}>
                            <Folder size={18} />
                          </div>
                          <span className={`font-bold text-sm ${selectedFolderId === folder.id ? 'text-white' : 'text-gray-400'}`}>{folder.name}</span>
                      </div>
                    ))}
                    {folders.length === 0 && (
                      <p className="text-center text-tork-textMuted text-xs col-span-2">No folders available. Defaulting to 'Uncategorized'.</p>
                    )}
                 </div>
               </div>
             </div>
           )}

           {/* STEP 2: Rest Timer */}
           {step === 2 && (
             <div className="flex flex-col items-center h-full space-y-8 animate-in fade-in slide-in-from-right-8">
               <div className="text-center space-y-2">
                 <h3 className="text-2xl font-bold text-white">Default Rest Timer</h3>
                 <p className="text-tork-textMuted">Set a baseline rest period (can be changed per exercise)</p>
               </div>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl">
                  {[60, 90, 120, 180].map(sec => (
                    <Card 
                      key={sec}
                      onClick={() => setTemplateData({...templateData, default_rest_seconds: sec})}
                      className={`p-6 cursor-pointer flex flex-col items-center justify-center transition-all hover:scale-105 ${
                        templateData.default_rest_seconds === sec 
                          ? 'bg-gradient-to-br from-tork-accentBlue/20 to-violet-500/20 border-tork-accentBlue' 
                          : 'hover:border-white/30'
                      }`}
                    >
                      <span className="text-3xl font-bold text-white mb-1">{sec}s</span>
                      <span className="text-xs text-tork-textMuted uppercase tracking-wider">
                        {sec <= 60 ? 'Hypertrophy' : sec <= 120 ? 'Standard' : 'Strength'}
                      </span>
                    </Card>
                  ))}
               </div>
               <div className="flex items-center gap-4">
                 <Label className="mb-0">Custom (s):</Label>
                 <Input 
                   type="number" 
                   className="w-24 text-center" 
                   value={templateData.default_rest_seconds}
                   onChange={(e) => setTemplateData({...templateData, default_rest_seconds: parseInt(e.target.value) || 0})}
                 />
               </div>
             </div>
           )}

           {/* STEP 3: Exercises */}
           {step === 3 && (
             <div className="space-y-6 animate-in fade-in">
               <div className="flex justify-between items-center">
                 <h3 className="text-xl font-bold text-white">Build Routine</h3>
                 <Button onClick={() => setShowExerciseSelector(true)} className="bg-gradient-to-r from-tork-accentBlue to-blue-600">
                   <Plus size={16} className="mr-2" /> Add Exercise
                 </Button>
               </div>

               {templateData.exercises.length === 0 ? (
                 <div className="h-64 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center text-tork-textMuted">
                   <Dumbbell size={48} className="mb-4 opacity-20" />
                   <p>No exercises added yet.</p>
                 </div>
               ) : (
                 <div className="space-y-3">
                   {templateData.exercises.map((ex, idx) => (
                     <Card key={idx} className="p-4 flex flex-col gap-4 animate-in slide-in-from-bottom-2">
                       <div className="flex justify-between items-start">
                         <div>
                           <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-white/5 text-xs font-bold flex items-center justify-center text-tork-textMuted">{idx + 1}</span>
                              <h4 className="font-bold text-white">{ex.exercise_name}</h4>
                              <Badge variant="outline">{ex.muscle_group}</Badge>
                           </div>
                         </div>
                         <div className="flex gap-1">
                           <Button variant="ghost" size="icon" onClick={() => moveExercise(idx, 'up')} disabled={idx === 0}>
                             <ChevronUp size={16} />
                           </Button>
                           <Button variant="ghost" size="icon" onClick={() => moveExercise(idx, 'down')} disabled={idx === templateData.exercises.length - 1}>
                             <ChevronDown size={16} />
                           </Button>
                           <Button variant="ghost" size="icon" onClick={() => removeExercise(idx)} className="text-red-400 hover:text-red-300">
                             <Trash2 size={16} />
                           </Button>
                         </div>
                       </div>
                       
                       <div className="grid grid-cols-3 gap-3">
                         <div>
                           <Label>Sets</Label>
                           <Input 
                             type="number" 
                             value={ex.target_sets} 
                             onChange={(e) => updateExercise(idx, 'target_sets', parseInt(e.target.value))} 
                           />
                         </div>
                         <div>
                           <Label>Reps</Label>
                           <Input 
                             type="number" 
                             value={ex.target_reps} 
                             onChange={(e) => updateExercise(idx, 'target_reps', parseInt(e.target.value))} 
                           />
                         </div>
                         <div>
                           <Label>Rest (s)</Label>
                           <Input 
                             type="number" 
                             value={ex.rest_seconds} 
                             onChange={(e) => updateExercise(idx, 'rest_seconds', parseInt(e.target.value))} 
                           />
                         </div>
                       </div>
                     </Card>
                   ))}
                 </div>
               )}
             </div>
           )}

           {/* STEP 4: Techniques */}
           {step === 4 && (
             <div className="space-y-6 animate-in fade-in">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-white">Advanced Techniques</h3>
                  <p className="text-tork-textMuted text-sm">Add intensity modifiers (Optional)</p>
                </div>

                <div className="space-y-3">
                  {templateData.exercises.map((ex, idx) => {
                    const technique = exerciseTechniques[idx];
                    return (
                      <Card key={idx} className="p-4 flex justify-between items-center group">
                         <div className="flex items-center gap-3">
                            <span className="text-tork-textMuted font-mono text-xs">{idx + 1}</span>
                            <div>
                               <h4 className="font-bold text-white text-sm">{ex.exercise_name}</h4>
                               {technique ? (
                                 <Badge className="mt-1 bg-amber-500/20 text-amber-500 border-amber-500/50">
                                   {technique.toUpperCase().replace('_', ' ')}
                                 </Badge>
                               ) : (
                                 <span className="text-xs text-tork-textMuted">Standard Set</span>
                               )}
                            </div>
                         </div>
                         <div className="flex gap-2">
                           {technique ? (
                             <Button size="sm" variant="outline" className="text-red-400 border-red-900/50 hover:bg-red-900/20" onClick={() => {
                               const nt = {...exerciseTechniques};
                               delete nt[idx];
                               setExerciseTechniques(nt);
                             }}>Remove</Button>
                           ) : (
                             <Button size="sm" variant="outline" onClick={() => {
                               setCurrentExerciseIdx(idx);
                               setShowAdvancedDialog(true);
                             }}>Add Technique</Button>
                           )}
                         </div>
                      </Card>
                    )
                  })}
                </div>
             </div>
           )}

           {/* STEP 5: Review */}
           {step === 5 && (
             <div className="space-y-6 animate-in fade-in">
               <div className="text-center">
                 <h3 className="text-2xl font-bold text-white">Review & Analyze</h3>
                 <p className="text-tork-textMuted">AI Insight Check before saving</p>
               </div>
               
               <Card className="p-6 space-y-4 bg-white/5">
                  <div className="flex justify-between border-b border-white/10 pb-4">
                    <h4 className="text-xl font-bold text-tork-accentBlue">{templateName}</h4>
                    <Badge variant="outline">{templateData.exercises.length} Exercises</Badge>
                  </div>
                  
                  {!analysis ? (
                    <div className="text-center py-6">
                      <Button onClick={runAnalysis} disabled={isAnalyzing} className="w-full py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600">
                        {isAnalyzing ? (
                           <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"/> Analyzing...</span>
                        ) : (
                           <span className="flex items-center gap-2"><Brain size={18} /> Run AI Analysis</span>
                        )}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4 animate-in slide-in-from-bottom-4">
                       <div className="grid grid-cols-2 gap-4">
                          <Card className="p-3 bg-emerald-500/10 border-emerald-500/30">
                             <div className="flex items-center gap-2 mb-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                               <CheckCircle size={14} /> Pros
                             </div>
                             <ul className="text-sm text-gray-300 space-y-1 list-disc list-inside">
                               {analysis.pros?.map((p:string, i:number) => <li key={i}>{p}</li>)}
                             </ul>
                          </Card>
                          <Card className="p-3 bg-red-500/10 border-red-500/30">
                             <div className="flex items-center gap-2 mb-2 text-red-400 font-bold text-xs uppercase tracking-wider">
                               <Zap size={14} /> Cons
                             </div>
                             <ul className="text-sm text-gray-300 space-y-1 list-disc list-inside">
                               {analysis.cons?.map((p:string, i:number) => <li key={i}>{p}</li>)}
                             </ul>
                          </Card>
                       </div>
                       
                       <div className="flex justify-between items-center text-sm text-tork-textMuted pt-2">
                          <span>Est. Duration: <span className="text-white font-bold">{analysis.estimated_duration} min</span></span>
                          <span>Fatigue: <span className="text-white font-bold">{analysis.fatigue_index}/10</span></span>
                       </div>
                    </div>
                  )}
               </Card>
             </div>
           )}

        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-white/10 flex justify-between bg-[#0B0E14]">
           {step > 1 ? (
             <Button variant="ghost" onClick={() => setStep(s => s-1)}>
               <ArrowLeft size={16} className="mr-2" /> Back
             </Button>
           ) : <div />}
           
           {step < 5 ? (
             <Button onClick={() => setStep(s => s+1)} disabled={!canProceed()} className="bg-gradient-to-r from-tork-accentBlue to-blue-600 w-32">
               Next <ArrowRight size={16} className="ml-2" />
             </Button>
           ) : (
             <Button onClick={handleFinish} className="bg-gradient-to-r from-emerald-500 to-green-600 w-40 font-bold">
               Save Template
             </Button>
           )}
        </div>

      </Card>

      {/* Overlays */}
      {showExerciseSelector && (
        <ExerciseSelector onSelect={handleExerciseSelect} onClose={() => setShowExerciseSelector(false)} />
      )}

      {/* Advanced Tech Modal */}
      <Modal open={showAdvancedDialog} onOpenChange={setShowAdvancedDialog} title="Add Technique">
         <div className="space-y-3">
            {Object.entries(TECHNIQUE_EXPLANATIONS).map(([key, desc]) => (
              <Card 
                key={key} 
                className="p-3 cursor-pointer hover:border-tork-accentBlue transition-all"
                onClick={() => {
                  if (currentExerciseIdx !== null) {
                    setExerciseTechniques(prev => ({...prev, [currentExerciseIdx]: key}));
                    setShowAdvancedDialog(false);
                  }
                }}
              >
                 <h4 className="text-white font-bold capitalize">{key.replace('_', ' ')}</h4>
                 <p className="text-xs text-tork-textMuted">{desc}</p>
              </Card>
            ))}
         </div>
      </Modal>

    </div>
  );
}