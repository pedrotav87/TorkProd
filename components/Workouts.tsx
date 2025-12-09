import React, { useState, useEffect } from 'react';
import { Calendar, FileText, Target, Plus, Play, ChevronRight, Folder, ChevronDown, Trash2, MoreVertical, ArrowRight } from 'lucide-react';
import { Card, Button, TabButton, Modal, Input } from './ui/UiComponents';
import AIGuidedTemplateWizard from './AIGuidedTemplateWizard';
import WorkoutHistory from './WorkoutHistory';
import ActiveWorkout from './ActiveWorkout';

// --- Types ---
interface WorkoutFolder {
  id: string;
  name: string;
  isOpen: boolean;
}

export interface WorkoutExercise {
  exercise_name: string;
  muscle_group: string;
  target_sets: number;
  target_reps: number;
  rest_seconds: number;
  notes?: string;
  equipment?: string;
}

export interface WorkoutTemplate {
  id: string;
  folderId: string;
  name: string;
  type: string;
  lastPerformed: string;
  exercises_count: number;
  exercises: WorkoutExercise[];
}

// --- Mock Initial Data ---
const INITIAL_FOLDERS: WorkoutFolder[] = [
  { id: 'f1', name: 'Hypertrophy', isOpen: true },
  { id: 'f2', name: 'Strength & Power', isOpen: false },
  { id: 'f3', name: 'Cardio & Conditioning', isOpen: false },
];

const INITIAL_TEMPLATES: WorkoutTemplate[] = [
  { 
    id: 't1', 
    folderId: 'f2', 
    name: "Upper Body Power", 
    type: "Strength", 
    lastPerformed: "2 days ago", 
    exercises_count: 3,
    exercises: [
      { exercise_name: "Bench Press", muscle_group: "Chest", target_sets: 3, target_reps: 5, rest_seconds: 180, equipment: "Barbell" },
      { exercise_name: "Overhead Press", muscle_group: "Shoulders", target_sets: 3, target_reps: 6, rest_seconds: 120, equipment: "Barbell" },
      { exercise_name: "Barbell Row", muscle_group: "Back", target_sets: 3, target_reps: 8, rest_seconds: 120, equipment: "Barbell" }
    ]
  },
  { 
    id: 't2', 
    folderId: 'f1', 
    name: "Leg Day Hypertrophy", 
    type: "Hypertrophy", 
    lastPerformed: "5 days ago", 
    exercises_count: 3,
    exercises: [
      { exercise_name: "Squat", muscle_group: "Legs", target_sets: 4, target_reps: 10, rest_seconds: 120, equipment: "Barbell" },
      { exercise_name: "Leg Extension", muscle_group: "Legs", target_sets: 3, target_reps: 15, rest_seconds: 60, equipment: "Machine" },
      { exercise_name: "Romanian Deadlift", muscle_group: "Legs", target_sets: 3, target_reps: 12, rest_seconds: 90, equipment: "Barbell" }
    ]
  },
  { 
    id: 't3', 
    folderId: 'f3', 
    name: "Full Body Circuit", 
    type: "Cardio", 
    lastPerformed: "1 week ago", 
    exercises_count: 4,
    exercises: [
      { exercise_name: "Burpees", muscle_group: "Full Body", target_sets: 3, target_reps: 20, rest_seconds: 30, equipment: "Bodyweight" },
      { exercise_name: "Jump Squats", muscle_group: "Legs", target_sets: 3, target_reps: 20, rest_seconds: 30, equipment: "Bodyweight" },
      { exercise_name: "Push-Ups", muscle_group: "Chest", target_sets: 3, target_reps: 20, rest_seconds: 30, equipment: "Bodyweight" },
      { exercise_name: "Mountain Climbers", muscle_group: "Core", target_sets: 3, target_reps: 40, rest_seconds: 60, equipment: "Bodyweight" }
    ]
  }
];

const mockPrograms = [
  { id: 1, name: "PPL 6-Day Split", weeks: 8, currentWeek: 3, progress: 35 },
  { id: 2, name: "Strength Starting Phase", weeks: 12, currentWeek: 1, progress: 0 }
];

// --- Sub-components ---

const CalendarView = () => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-white">December 2025</h3>
          <div className="flex gap-2 items-center">
             <span className="w-2 h-2 rounded-full bg-tork-accentBlue"></span>
             <span className="text-xs text-tork-textMuted">Workout</span>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-2 text-center mb-2">
          {days.map(d => <span key={d} className="text-xs text-tork-textMuted font-bold">{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-2">
           {Array.from({length: 31}).map((_, i) => {
             const day = i + 1;
             const isWorkout = [2, 5, 9, 12, 16, 19, 23, 26].includes(day); // Mock data
             const isToday = day === 9; // Mock today
             return (
               <div key={i} className={`
                 aspect-square rounded-lg flex flex-col items-center justify-center relative
                 ${isToday ? 'border border-amber-500 bg-amber-500/10' : 'border border-white/5 bg-white/5'}
               `}>
                 <span className={`text-xs ${isToday ? 'text-amber-500 font-bold' : 'text-gray-400'}`}>{day}</span>
                 {isWorkout && <div className="mt-1 w-1.5 h-1.5 rounded-full bg-tork-accentBlue shadow-[0_0_8px_rgba(56,189,248,0.8)]"></div>}
               </div>
             )
           })}
        </div>
      </Card>
      
      <div className="space-y-2">
        <h4 className="text-sm font-bold text-white">Recent Activity</h4>
        <Card className="p-4 flex justify-between items-center hover:bg-white/5 transition-colors cursor-pointer border-white/5">
           <div className="flex flex-col">
             <span className="font-bold text-white">Upper Body Power</span>
             <span className="text-xs text-tork-textMuted">Dec 9 • 1h 15m • 12,400 lbs</span>
           </div>
           <ChevronRight className="text-tork-textMuted" size={16} />
        </Card>
      </div>
    </div>
  );
};

// --- Templates View Component ---

interface TemplatesViewProps {
  folders: WorkoutFolder[];
  templates: WorkoutTemplate[];
  onStartWorkout: (template: WorkoutTemplate) => void;
  onNewTemplate: () => void;
  onToggleFolder: (id: string) => void;
  onCreateFolder: () => void;
  onDeleteTemplate: (id: string) => void;
}

const TemplatesView: React.FC<TemplatesViewProps> = ({ 
  folders, 
  templates, 
  onStartWorkout, 
  onNewTemplate, 
  onToggleFolder,
  onCreateFolder,
  onDeleteTemplate
}) => {
  return (
    <div className="space-y-4">
      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button onClick={onNewTemplate} className="flex-1 bg-gradient-to-r from-tork-accentBlue to-blue-600">
          <Plus size={16} className="mr-2" /> New Template
        </Button>
        <Button onClick={onCreateFolder} variant="outline" className="flex-1">
          <Folder size={16} className="mr-2" /> New Folder
        </Button>
      </div>

      {/* Folder Structure */}
      <div className="space-y-3">
        {folders.map(folder => {
          const folderTemplates = templates.filter(t => t.folderId === folder.id);
          
          return (
            <div key={folder.id} className="space-y-1">
              {/* Folder Header */}
              <div 
                onClick={() => onToggleFolder(folder.id)}
                className="flex items-center justify-between p-3 rounded-xl bg-[#151A25] border border-white/5 cursor-pointer hover:bg-[#1E2532] transition-colors group select-none"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg transition-colors ${folder.isOpen ? 'bg-amber-500/20 text-amber-500' : 'bg-white/5 text-tork-textMuted group-hover:text-white'}`}>
                    <Folder size={18} fill={folder.isOpen ? "currentColor" : "none"} />
                  </div>
                  <span className="font-bold text-white text-sm">{folder.name}</span>
                  <span className="text-xs text-tork-textMuted bg-white/5 px-2 py-0.5 rounded-full">
                    {folderTemplates.length}
                  </span>
                </div>
                <div className="text-tork-textMuted">
                  {folder.isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </div>
              </div>

              {/* Templates List */}
              {folder.isOpen && (
                <div className="space-y-2 pl-4 border-l-2 border-white/5 ml-4 pt-1 pb-2">
                  {folderTemplates.length === 0 ? (
                    <div className="p-3 text-xs text-tork-textMuted italic">No templates in this folder</div>
                  ) : (
                    folderTemplates.map(template => (
                      <Card 
                        key={template.id} 
                        className="p-3 flex justify-between items-center hover:border-tork-accentBlue/30 transition-all group cursor-pointer border-white/5 bg-[#0B0E14]"
                      >
                        <div className="flex items-center gap-3">
                           <div className="w-1 h-8 rounded-full bg-tork-accentBlue/50 group-hover:bg-tork-accentBlue transition-colors"></div>
                           <div>
                              <h4 className="font-bold text-white text-sm group-hover:text-tork-accentBlue transition-colors">{template.name}</h4>
                              <p className="text-[10px] text-tork-textMuted">{template.type} • {template.exercises_count} exercises</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-2">
                           <Button 
                             onClick={(e) => { e.stopPropagation(); onDeleteTemplate(template.id); }}
                             variant="ghost" 
                             size="icon" 
                             className="w-8 h-8 text-tork-textMuted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                           >
                             <Trash2 size={14} />
                           </Button>
                           <Button 
                             onClick={(e) => { e.stopPropagation(); onStartWorkout(template); }}
                             className="h-8 px-3 rounded-full bg-tork-accentBlue hover:bg-blue-400 text-white flex items-center gap-1 shadow-lg shadow-blue-500/20"
                           >
                             <span className="text-[10px] font-bold uppercase tracking-wider">Start</span>
                             <Play size={10} fill="currentColor" />
                           </Button>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  );
};

const ProgramsView = () => (
  <div className="space-y-4">
    <h3 className="text-lg font-bold text-white">Active Programs</h3>
    {mockPrograms.map(prog => (
      <Card key={prog.id} className="p-4 space-y-3 border-white/5">
        <div className="flex justify-between items-start">
           <div>
             <h4 className="font-bold text-white text-lg">{prog.name}</h4>
             <p className="text-xs text-tork-textMuted">Week {prog.currentWeek} of {prog.weeks}</p>
           </div>
           {prog.progress > 0 ? (
             <span className="text-xs font-bold text-tork-accentGreen bg-tork-accentGreen/10 px-2 py-1 rounded border border-tork-accentGreen/20">Active</span>
           ) : (
             <Button variant="outline" className="text-xs h-8">Start</Button>
           )}
        </div>
        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
           <div className="h-full bg-tork-accentGreen" style={{ width: `${prog.progress}%` }}></div>
        </div>
      </Card>
    ))}
  </div>
);

// --- Main Component ---

export default function Workouts() {
  const [activeTab, setActiveTab] = useState("calendar");
  const [showSourceSelector, setShowSourceSelector] = useState(false);
  const [showAIWizard, setShowAIWizard] = useState(false);
  
  // Active Workout State
  const [activeWorkoutTemplate, setActiveWorkoutTemplate] = useState<WorkoutTemplate | null>(null);
  
  // State for Folders and Templates (Lazy load from localStorage)
  const [folders, setFolders] = useState<WorkoutFolder[]>(() => {
    const saved = localStorage.getItem('tork_folders');
    return saved ? JSON.parse(saved) : INITIAL_FOLDERS;
  });
  
  const [templates, setTemplates] = useState<WorkoutTemplate[]>(() => {
    const saved = localStorage.getItem('tork_templates');
    return saved ? JSON.parse(saved) : INITIAL_TEMPLATES;
  });

  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  // Persist to LocalStorage
  useEffect(() => {
    localStorage.setItem('tork_folders', JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem('tork_templates', JSON.stringify(templates));
  }, [templates]);

  // Listen for actions from the Navigation bar
  useEffect(() => {
    const handleWorkoutAction = (e: any) => {
      const action = e.detail?.action;
      if (action === 'startEmptyWorkout') {
        setShowSourceSelector(true);
      } else if (action === 'createTemplate') {
        setShowAIWizard(true);
        setActiveTab("templates");
      } else if (action === 'showWorkoutHistory') {
        setActiveTab("history");
      }
    };

    window.addEventListener('workout-action', handleWorkoutAction);
    return () => window.removeEventListener('workout-action', handleWorkoutAction);
  }, []);

  // --- Handlers ---

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    const newFolder: WorkoutFolder = {
      id: `f-${Date.now()}`,
      name: newFolderName,
      isOpen: true
    };
    setFolders(prev => [...prev, newFolder]);
    setNewFolderName("");
    setShowNewFolderModal(false);
  };

  const toggleFolder = (id: string) => {
    setFolders(prev => prev.map(f => 
      f.id === id ? { ...f, isOpen: !f.isOpen } : f
    ));
  };

  const handleSaveTemplate = (templateData: any) => {
    const newTemplate: WorkoutTemplate = {
      id: `t-${Date.now()}`,
      folderId: templateData.folderId || folders[0].id, // Default to first folder if none selected
      name: templateData.name,
      type: "Custom",
      lastPerformed: "Never",
      exercises_count: templateData.exercises.length,
      exercises: templateData.exercises
    };
    setTemplates(prev => [...prev, newTemplate]);
    setActiveTab("templates");
    
    // Auto open the folder where the template was saved
    setFolders(prev => prev.map(f => 
      f.id === newTemplate.folderId ? { ...f, isOpen: true } : f
    ));
  };

  const handleDeleteTemplate = (id: string) => {
    if (window.confirm("Are you sure you want to delete this template?")) {
      setTemplates(prev => prev.filter(t => t.id !== id));
    }
  };
  
  const handleStartWorkout = (template: WorkoutTemplate) => {
    setActiveWorkoutTemplate(template);
    setShowSourceSelector(false);
  };
  
  const handleFinishWorkout = (result: any) => {
    console.log("Workout Finished:", result);
    setActiveWorkoutTemplate(null);
    setActiveTab("history");
  };

  // If a workout is active, render it full screen (or effectively replace the view)
  if (activeWorkoutTemplate) {
    return (
      <ActiveWorkout 
        template={activeWorkoutTemplate} 
        onFinish={handleFinishWorkout}
        onCancel={() => setActiveWorkoutTemplate(null)}
      />
    );
  }

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-500">
       <div className="flex items-center justify-between">
         <h2 className="text-2xl font-bold text-white">Workouts</h2>
         {activeTab === 'templates' && (
           <Button onClick={() => setShowSourceSelector(true)} variant="outline" className="h-8 text-xs px-3">
             <Plus size={14} className="mr-1" /> Log
           </Button>
         )}
       </div>

       {/* Tab Navigation */}
       <div className="flex border-b border-white/10 mb-6 overflow-x-auto">
        <TabButton active={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')}>
          <div className="flex items-center justify-center gap-2">
            <Calendar size={16} /> Calendar
          </div>
        </TabButton>
        <TabButton active={activeTab === 'templates'} onClick={() => setActiveTab('templates')}>
          <div className="flex items-center justify-center gap-2">
            <FileText size={16} /> Templates
          </div>
        </TabButton>
        <TabButton active={activeTab === 'programs'} onClick={() => setActiveTab('programs')}>
          <div className="flex items-center justify-center gap-2">
            <Target size={16} /> Programs
          </div>
        </TabButton>
      </div>

      {activeTab === "calendar" && <CalendarView />}
      
      {activeTab === "templates" && (
        <TemplatesView 
          folders={folders}
          templates={templates}
          onStartWorkout={handleStartWorkout} 
          onNewTemplate={() => setShowAIWizard(true)}
          onToggleFolder={toggleFolder}
          onCreateFolder={() => setShowNewFolderModal(true)}
          onDeleteTemplate={handleDeleteTemplate}
        />
      )}
      
      {activeTab === "programs" && <ProgramsView />}
      {activeTab === "history" && <WorkoutHistory />}
      
      {/* Workout Source Selector Modal */}
      <Modal title="Start Workout" open={showSourceSelector} onOpenChange={setShowSourceSelector}>
         <div className="pt-1">
             <p className="text-gray-400 text-sm mb-4">Choose your workout source</p>
             <div className="space-y-4">
                <button 
                  onClick={() => { setActiveTab('programs'); setShowSourceSelector(false); }}
                  className="w-full bg-[#1A231F] border border-[#25382E] hover:border-emerald-500/50 rounded-xl p-4 flex items-start gap-4 transition-all text-left group"
                >
                    <div className="w-12 h-12 rounded-lg bg-[#25382E] flex items-center justify-center text-emerald-500 shrink-0 group-hover:scale-105 transition-transform">
                        <Target size={24} />
                    </div>
                    <div>
                        <h4 className="text-white font-bold text-base">Active Program</h4>
                        <p className="text-gray-400 text-xs mb-2">December25</p>
                        <span className="bg-[#25382E] text-emerald-500 text-[10px] font-bold px-2 py-1 rounded">
                            1/5 this week
                        </span>
                    </div>
                </button>

                <button 
                  onClick={() => { setActiveTab('templates'); setShowSourceSelector(false); }}
                  className="w-full bg-[#1C1C2E] border border-[#2D2D45] hover:border-violet-500/50 rounded-xl p-4 flex items-center gap-4 transition-all text-left group"
                >
                    <div className="w-12 h-12 rounded-lg bg-[#2D2D45] flex items-center justify-center text-violet-400 shrink-0 group-hover:scale-105 transition-transform">
                        <FileText size={24} />
                    </div>
                    <div>
                        <h4 className="text-white font-bold text-base">Template Library</h4>
                        <p className="text-gray-400 text-xs">Choose from all your templates</p>
                    </div>
                </button>
             </div>
         </div>
      </Modal>

      {/* New Folder Modal */}
      <Modal open={showNewFolderModal} onOpenChange={setShowNewFolderModal} title="Create Folder">
        <div className="space-y-4">
          <Input 
            autoFocus
            placeholder="Folder Name (e.g. Endurance)" 
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
          />
          <Button onClick={handleCreateFolder} className="w-full">Create</Button>
        </div>
      </Modal>

      {/* AI Wizard Overlay */}
      {showAIWizard && (
        <AIGuidedTemplateWizard 
          folders={folders}
          onClose={() => setShowAIWizard(false)} 
          onSaveTemplate={handleSaveTemplate}
        />
      )}
    </div>
  );
}