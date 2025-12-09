import React, { useState } from "react";
import { 
  Dumbbell, Calendar, TrendingUp, Trash2, ChevronDown, 
  ChevronUp, Activity, Plus, Filter, Target 
} from "lucide-react";
import { Card, Button, Badge, Modal, SelectNative } from "./ui/UiComponents";

// --- Mock Data ---
const MOCK_WORKOUTS = [
  { 
    id: '1', 
    name: 'Upper Body Power', 
    date: new Date().toISOString(), 
    total_volume: 12400, 
    avg_rpe: 8.5, 
    duration_minutes: 65,
    program_name: "PPL 6-Day Split",
    exercises: [
      { 
        exercise_name: 'Bench Press', 
        sets: [
          { reps: 5, weight: 225, rpe: 8 }, 
          { reps: 5, weight: 225, rpe: 8.5 },
          { reps: 5, weight: 225, rpe: 9 }
        ] 
      },
      { 
        exercise_name: 'Incline Dumbbell Press', 
        sets: [
          { reps: 10, weight: 80, rpe: 8 }, 
          { reps: 10, weight: 80, rpe: 9 }
        ] 
      }
    ]
  },
  { 
    id: '2', 
    name: 'Leg Day Hypertrophy', 
    date: new Date(Date.now() - 86400000 * 2).toISOString(), 
    total_volume: 18200, 
    avg_rpe: 9, 
    duration_minutes: 75,
    exercises: [
        { 
        exercise_name: 'Squat', 
        sets: [
          { reps: 8, weight: 315, rpe: 8.5 }, 
          { reps: 8, weight: 315, rpe: 9 }
        ] 
      }
    ] 
  },
  { 
    id: '3', 
    name: 'Pull Day', 
    date: new Date(Date.now() - 86400000 * 5).toISOString(), 
    total_volume: 15000, 
    avg_rpe: 7, 
    duration_minutes: 55, 
    exercises: [] 
  },
];

const MOCK_PROGRAMS = [
    { id: 'p1', name: 'PPL 6-Day Split', days_per_week: 6, total_weeks: 8, status: 'active' },
    { id: 'p2', name: 'Strength Starter', days_per_week: 3, total_weeks: 12, status: 'active' }
];

// --- Helpers ---
const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function WorkoutHistory() {
  const [workouts, setWorkouts] = useState(MOCK_WORKOUTS);
  const [expandedWorkout, setExpandedWorkout] = useState<string | null>(null);
  const [deletingWorkout, setDeletingWorkout] = useState<any>(null);
  const [showLogPastWorkout, setShowLogPastWorkout] = useState(false);
  const [dateFilter, setDateFilter] = useState('all');
  const [assigningToProgram, setAssigningToProgram] = useState<any>(null);

  // Filter Logic
  const getFilteredWorkouts = () => {
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;
    
    return workouts.filter(w => {
        const d = new Date(w.date);
        const diffDays = Math.floor((now.getTime() - d.getTime()) / oneDay);

        switch (dateFilter) {
            case 'this_week': return diffDays <= 7;
            case 'this_month': return diffDays <= 30; // approx
            case 'last_30': return diffDays <= 30;
            case 'last_90': return diffDays <= 90;
            default: return true;
        }
    });
  };

  const filteredWorkouts = getFilteredWorkouts();

  const handleDelete = () => {
      if (deletingWorkout) {
          setWorkouts(prev => prev.filter(w => w.id !== deletingWorkout.id));
          setDeletingWorkout(null);
      }
  };

  const handleAssignProgram = (programName: string) => {
      if (assigningToProgram) {
          setWorkouts(prev => prev.map(w => w.id === assigningToProgram.id ? {...w, program_name: programName} : w));
          setAssigningToProgram(null);
      }
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in">
        {/* Header */}
        <div className="flex justify-between items-start">
            <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-tork-accentBlue" />
                    Workout History
                </h2>
                <p className="text-sm text-tork-textMuted mt-1">
                    {filteredWorkouts.length} workouts logged
                </p>
            </div>
            <Button
                onClick={() => setShowLogPastWorkout(true)}
                className="bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                size="sm"
            >
                <Plus className="w-4 h-4 mr-2" />
                Log Past
            </Button>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-tork-textMuted" />
            <div className="w-40">
                <SelectNative 
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    options={[
                        { label: 'All Time', value: 'all' },
                        { label: 'This Week', value: 'this_week' },
                        { label: 'This Month', value: 'this_month' },
                        { label: 'Last 30 Days', value: 'last_30' },
                        { label: 'Last 90 Days', value: 'last_90' },
                    ]}
                />
            </div>
        </div>

        {/* List */}
        {filteredWorkouts.length === 0 ? (
            <Card className="p-8 text-center border-dashed">
                <Dumbbell className="w-12 h-12 text-tork-textMuted mx-auto mb-3 opacity-20" />
                <p className="text-tork-textMuted mb-1">No workouts found</p>
                <p className="text-xs text-tork-textMuted opacity-60">Try changing filters or log a new workout</p>
            </Card>
        ) : (
            <div className="space-y-3">
                {filteredWorkouts.map((workout) => (
                    <Card key={workout.id} className="bg-tork-card border-white/5 p-4 transition-all hover:border-white/10">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    <h3 className="font-bold text-white text-lg">{workout.name}</h3>
                                    {workout.program_name && (
                                        <Badge className="bg-green-500/10 text-green-500 border-green-500/20 text-[10px]">
                                            {workout.program_name}
                                        </Badge>
                                    )}
                                </div>
                                
                                <div className="flex items-center gap-3 text-xs text-tork-textMuted flex-wrap mt-2">
                                    <span className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {formatDate(workout.date)}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <TrendingUp className="w-3 h-3" />
                                        {workout.total_volume.toLocaleString()} lbs
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Activity className="w-3 h-3" />
                                        RPE {workout.avg_rpe}
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-1">
                                <Button 
                                    size="icon" 
                                    variant="ghost" 
                                    className="text-tork-textMuted hover:text-white"
                                    onClick={() => setAssigningToProgram(workout)}
                                >
                                    <Target className="w-4 h-4" />
                                </Button>
                                <Button 
                                    size="icon" 
                                    variant="ghost" 
                                    className="text-tork-textMuted hover:text-white"
                                    onClick={() => setExpandedWorkout(expandedWorkout === workout.id ? null : workout.id)}
                                >
                                    {expandedWorkout === workout.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </Button>
                                <Button 
                                    size="icon" 
                                    variant="ghost" 
                                    className="text-red-400 hover:text-red-300"
                                    onClick={() => setDeletingWorkout(workout)}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <Badge variant="outline" className="text-xs">{workout.duration_minutes} min</Badge>
                            <Badge variant="outline" className="text-[#00d4ff] border-[#00d4ff]/30 text-xs">
                                {workout.exercises.length} exercises
                            </Badge>
                        </div>

                        {/* Details View */}
                        {expandedWorkout === workout.id && (
                            <div className="mt-4 pt-4 border-t border-white/5 animate-in slide-in-from-top-2">
                                <h4 className="text-sm font-bold text-white mb-3">Exercise Breakdown</h4>
                                <div className="space-y-4">
                                    {workout.exercises.length > 0 ? workout.exercises.map((ex, idx) => (
                                        <div key={idx} className="border-l-2 border-tork-accentBlue pl-3">
                                            <h5 className="font-bold text-white text-sm mb-1">{ex.exercise_name}</h5>
                                            <div className="space-y-1">
                                                {ex.sets.map((set, sIdx) => (
                                                    <div key={sIdx} className="flex items-center gap-3 text-xs">
                                                        <span className="text-tork-textMuted w-8">Set {sIdx + 1}</span>
                                                        <span className="text-white font-mono">{set.reps} × {set.weight} lbs</span>
                                                        <Badge className="text-[10px] py-0 h-4 bg-white/5 text-tork-textMuted border-transparent">
                                                            RPE {set.rpe}
                                                        </Badge>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )) : (
                                        <p className="text-xs text-tork-textMuted italic">No exercise data recorded.</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </Card>
                ))}
            </div>
        )}

        {/* --- Modals --- */}
        
        {/* Delete Confirmation */}
        <Modal 
            open={!!deletingWorkout} 
            onOpenChange={() => setDeletingWorkout(null)} 
            title="Delete Workout?"
        >
            <div className="space-y-4">
                <p className="text-tork-textMuted text-sm">
                    Are you sure you want to delete <span className="text-white font-bold">{deletingWorkout?.name}</span>? 
                    This action cannot be undone.
                </p>
                <div className="flex gap-3">
                    <Button variant="outline" className="flex-1" onClick={() => setDeletingWorkout(null)}>Cancel</Button>
                    <Button className="flex-1 bg-red-600 hover:bg-red-500 text-white" onClick={handleDelete}>Delete</Button>
                </div>
            </div>
        </Modal>

        {/* Log Past Workout Mock */}
        <Modal
            open={showLogPastWorkout}
            onOpenChange={setShowLogPastWorkout}
            title="Log Past Workout"
        >
            <div className="space-y-4 text-center py-6">
                <Calendar className="w-12 h-12 text-tork-accentBlue mx-auto opacity-50 mb-2" />
                <p className="text-tork-textMuted text-sm">
                    Past workout logging interface would appear here.
                </p>
                <Button onClick={() => setShowLogPastWorkout(false)} className="w-full mt-4">Close Demo</Button>
            </div>
        </Modal>

        {/* Assign Program Mock */}
        <Modal
            open={!!assigningToProgram}
            onOpenChange={() => setAssigningToProgram(null)}
            title="Assign to Program"
        >
             <div className="space-y-3">
                <p className="text-sm text-tork-textMuted">Select a program to assign this workout to:</p>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {MOCK_PROGRAMS.map(prog => (
                        <button
                            key={prog.id}
                            onClick={() => handleAssignProgram(prog.name)}
                            className="w-full flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                        >
                            <div className="text-left">
                                <p className="text-sm font-bold text-white">{prog.name}</p>
                                <p className="text-xs text-tork-textMuted">{prog.days_per_week}x/week • {prog.total_weeks} weeks</p>
                            </div>
                            <Badge className="bg-green-500/20 text-green-500 text-xs">Select</Badge>
                        </button>
                    ))}
                </div>
             </div>
        </Modal>

    </div>
  );
}