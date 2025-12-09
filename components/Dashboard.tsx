import React, { useState, useEffect } from "react";
import { 
  Scale, 
  Target, 
  Dumbbell, 
  Heart, 
  TrendingUp, 
  Activity, 
  Flame 
} from "lucide-react";
import { Card, Button, Input, Label, Modal } from "./ui/UiComponents";
import ConsistencyTracker from "./ConsistencyTracker";

// Mock Data & Helpers to replace base44/react-query
const mockUser = {
  full_name: "Pedro Martinez",
  weight_kg: 98.8,
  measurement_system: "metric",
  body_fat_percentage: 22.3,
  weight_history: []
};

const mockGoals = [
  { id: 1, goal_name: "Target Weight", current_value: 98.8, start_value: 105, target_value: 90, unit: "kg", status: "active" },
  { id: 2, goal_name: "Bench Press", current_value: 100, start_value: 80, target_value: 120, unit: "kg", status: "active" }
];

const mockWorkouts = [
  { id: 1, date: new Date().toISOString(), total_volume: 12000, avg_rpe: 8 },
  { id: 2, date: new Date(Date.now() - 86400000 * 2).toISOString(), total_volume: 11000, avg_rpe: 7.5 }
];

export default function Dashboard() {
  // State
  const [user, setUser] = useState(mockUser);
  const [showLogWeight, setShowLogWeight] = useState(false);
  const [showCardioLog, setShowCardioLog] = useState(false);
  const [showGoals, setShowGoals] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  
  // Inputs
  const [weightInput, setWeightInput] = useState("");
  const [bodyFatInput, setBodyFatInput] = useState("");

  const userUnit = user?.measurement_system === 'metric' ? 'kg' : 'lbs';
  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  // Mock Mutations
  const handleLogWeight = () => {
    if (!weightInput) return;
    const newWeight = parseFloat(weightInput);
    
    // Optimistic update
    setUser(prev => ({
      ...prev,
      weight_kg: newWeight,
      body_fat_percentage: bodyFatInput ? parseFloat(bodyFatInput) : prev.body_fat_percentage
    }));

    setShowLogWeight(false);
    setWeightInput("");
    setBodyFatInput("");
  };

  // Derived Data
  const activeGoals = mockGoals.filter((g) => g.status === 'active');
  const thisWeekWorkouts = mockWorkouts.length; // Simplified mock
  
  const displayWeight = (value: number) => {
    if (!value) return '—';
    return `${value} ${userUnit}`;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-1">
          Welcome back, {user?.full_name?.split(' ')[0] || 'Athlete'}!
        </h1>
        <p className="text-sm text-tork-textMuted">
          {currentDate}
        </p>
      </div>

      {/* Compact Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card 
          onClick={() => setShowLogWeight(true)}
          className="p-4 cursor-pointer hover:border-tork-accentBlue/50 transition-all relative group"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-tork-accentBlue opacity-80"></div>
          <div className="flex items-center gap-2 mb-2">
            <Scale className="w-4 h-4 text-tork-accentBlue" />
            <p className="text-xs text-tork-textMuted">Weight</p>
          </div>
          <p className="text-xl font-bold text-white">
            {displayWeight(user.weight_kg)}
          </p>
          {user?.body_fat_percentage &&
            <p className="text-[10px] text-tork-textMuted mt-1">{user.body_fat_percentage.toFixed(1)}% BF</p>
          }
        </Card>

        <Card 
          onClick={() => setShowGoals(true)}
          className="p-4 cursor-pointer hover:border-tork-accentGreen/50 transition-all relative group"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-tork-accentGreen opacity-80"></div>
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-tork-accentGreen" />
            <p className="text-xs text-tork-textMuted">Goals</p>
          </div>
          <p className="text-xl font-bold text-white">
            {activeGoals.length}
          </p>
          <p className="text-[10px] text-tork-textMuted mt-1">Active</p>
        </Card>

        <Card 
          onClick={() => setShowAnalytics(true)}
          className="p-4 cursor-pointer hover:border-tork-accentPurple/50 transition-all relative group"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-tork-accentPurple opacity-80"></div>
          <div className="flex items-center gap-2 mb-2">
            <Dumbbell className="w-4 h-4 text-tork-accentPurple" />
            <p className="text-xs text-tork-textMuted">This Week</p>
          </div>
          <p className="text-xl font-bold text-white">
            {thisWeekWorkouts}
          </p>
          <p className="text-[10px] text-tork-textMuted mt-1">Workouts</p>
        </Card>
      </div>

      {/* Log Activity Section */}
      <div>
        <h3 className="text-base font-bold text-white mb-3">Log Activity</h3>
        <div className="grid grid-cols-2 gap-3">
          <Card
            onClick={() => setShowLogWeight(true)} 
            className="p-6 cursor-pointer hover:bg-tork-cardHover transition-all flex flex-col items-center gap-3"
          >
            <div className="w-12 h-12 rounded-full bg-tork-accentBlue/10 flex items-center justify-center">
              <Scale className="w-6 h-6 text-tork-accentBlue" />
            </div>
            <div className="text-center">
              <h4 className="font-bold text-white text-sm mb-1">Weight</h4>
              <p className="text-xs text-tork-textMuted">Track your progress</p>
            </div>
          </Card>

          <Card
            onClick={() => setShowCardioLog(true)} 
            className="p-6 cursor-pointer hover:bg-tork-cardHover transition-all flex flex-col items-center gap-3"
          >
            <div className="w-12 h-12 rounded-full bg-tork-accentGreen/10 flex items-center justify-center">
              <Heart className="w-6 h-6 text-tork-accentGreen" />
            </div>
            <div className="text-center">
              <h4 className="font-bold text-white text-sm mb-1">Cardio</h4>
              <p className="text-xs text-tork-textMuted">Log cardio session</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Consistency Tracker (Reused Component) */}
      <ConsistencyTracker />

      {/* Weekly Momentum Report Link */}
      <Card
        onClick={() => setShowAnalytics(true)}
        className="p-4 cursor-pointer hover:bg-tork-cardHover transition-all mb-6 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-tork-accentBlue/5 to-tork-accentPurple/5"></div>
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-tork-accentBlue to-tork-accentPurple flex items-center justify-center shadow-lg">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm mb-0.5">
                Weekly Momentum
              </h4>
              <p className="text-xs text-tork-textMuted">
                View progress story & AI insights
              </p>
            </div>
          </div>
          <Activity className="w-5 h-5 text-tork-accentBlue" />
        </div>
      </Card>

      {/* --- DIALOGS --- */}

      {/* Log Weight Dialog */}
      <Modal 
        open={showLogWeight} 
        onOpenChange={setShowLogWeight}
        title="Log Today's Metrics"
      >
        <div className="space-y-4">
          <div>
            <Label>Weight ({userUnit})</Label>
            <Input
              type="number"
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder={`Enter weight in ${userUnit}`}
            />
          </div>

          <div>
            <Label>Body Fat % (Optional)</Label>
            <Input
              type="number"
              step="0.1"
              value={bodyFatInput}
              onChange={(e) => setBodyFatInput(e.target.value)}
              placeholder="e.g., 15.5"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={() => setShowLogWeight(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleLogWeight}
              disabled={!weightInput}
              className="flex-1"
            >
              Save
            </Button>
          </div>
        </div>
      </Modal>

      {/* Goals Dialog */}
      <Modal
        open={showGoals}
        onOpenChange={setShowGoals}
        title="Your Goals"
      >
        <div className="space-y-3">
          {activeGoals.map((goal) => {
            const progress = ((goal.current_value - goal.start_value) / (goal.target_value - goal.start_value)) * 100;
            // Handle negative progress for weight loss
            const safeProgress = Math.max(0, Math.min(100, Math.abs(progress))); 
            
            return (
              <Card key={goal.id} className="bg-tork-bg border border-white/5 p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-white text-sm">{goal.goal_name}</h4>
                  <span className="text-sm text-tork-accentBlue font-bold">{Math.round(safeProgress)}%</span>
                </div>
                <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-tork-accentGreen to-emerald-500 transition-all duration-500"
                    style={{ width: `${safeProgress}%` }} 
                  />
                </div>
                <p className="text-xs text-tork-textMuted mt-2">
                  {goal.current_value} / {goal.target_value} {goal.unit}
                </p>
              </Card>
            );
          })}
        </div>
      </Modal>

      {/* Analytics Dialog */}
      <Modal
        open={showAnalytics}
        onOpenChange={setShowAnalytics}
        title="Quick Analytics"
      >
        <div className="space-y-4">
          <Card className="bg-tork-bg p-4 border border-white/5">
            <div className="flex items-center gap-3 mb-2">
              <Dumbbell className="w-5 h-5 text-tork-accentBlue" />
              <h4 className="font-bold text-white">Workouts</h4>
            </div>
            <p className="text-2xl font-bold text-white mb-1">{mockWorkouts.length}</p>
            <p className="text-xs text-tork-textMuted">Total sessions logged</p>
          </Card>
          
          <Card className="bg-tork-bg p-4 border border-white/5">
            <div className="flex items-center gap-3 mb-2">
              <Flame className="w-5 h-5 text-amber-500" />
              <h4 className="font-bold text-white">Total Volume</h4>
            </div>
            <p className="text-2xl font-bold text-white mb-1">
              {mockWorkouts.reduce((sum, w) => sum + (w.total_volume || 0), 0).toLocaleString()}
            </p>
            <p className="text-xs text-tork-textMuted">lbs lifted all time</p>
          </Card>

          <Card className="bg-tork-bg p-4 border border-white/5">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="w-5 h-5 text-tork-accentGreen" />
              <h4 className="font-bold text-white">Avg RPE</h4>
            </div>
            <p className="text-2xl font-bold text-white mb-1">
              {mockWorkouts.length > 0 ?
              (mockWorkouts.reduce((sum, w) => sum + (w.avg_rpe || 0), 0) / mockWorkouts.length).toFixed(1) :
              '—'}
            </p>
            <p className="text-xs text-tork-textMuted">Average intensity</p>
          </Card>
        </div>
      </Modal>

      {/* Cardio Dialog (Placeholder logic) */}
      <Modal
        open={showCardioLog}
        onOpenChange={setShowCardioLog}
        title="Log Cardio"
      >
        <div className="text-center py-8">
           <Heart className="w-12 h-12 text-tork-accentGreen mx-auto mb-4 opacity-50" />
           <p className="text-tork-textMuted">Cardio logging module initialized.</p>
           <Button className="mt-4 w-full" onClick={() => setShowCardioLog(false)}>Close</Button>
        </div>
      </Modal>

    </div>
  );
}
