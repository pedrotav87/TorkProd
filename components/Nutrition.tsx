import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Leaf, Plus, ChevronLeft, ChevronRight, Search, Trash2, Info, Wheat, AlertCircle, Clock, Zap, Brain, BookOpen, Camera, PenTool, ArrowLeft } from 'lucide-react';
import { Button, Badge, Modal, Input } from './ui/UiComponents';
import AIMealsWizard from './AIMealsWizard';

// --- Types ---
interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  sugar_alcohols: number;
  serving_size: string;
}

interface Meal {
  id: string;
  code: string;
  name: string;
  foods: FoodItem[];
}

// --- Mock Database ---
const FOOD_DATABASE: FoodItem[] = [
  { id: 'f1', name: 'Chicken Breast (Grilled)', calories: 165, protein: 31, carbs: 0, fats: 3.6, fiber: 0, sugar_alcohols: 0, serving_size: '100g' },
  { id: 'f2', name: 'Rice (White, Cooked)', calories: 130, protein: 2.7, carbs: 28, fats: 0.3, fiber: 0.4, sugar_alcohols: 0, serving_size: '100g' },
  { id: 'f3', name: 'Avocado', calories: 160, protein: 2, carbs: 8.5, fats: 14.7, fiber: 6.7, sugar_alcohols: 0, serving_size: '100g' },
  { id: 'f4', name: 'Whey Protein Scoop', calories: 120, protein: 24, carbs: 3, fats: 1.5, fiber: 0, sugar_alcohols: 0, serving_size: '1 scoop' },
  { id: 'f5', name: 'Oats (Raw)', calories: 389, protein: 16.9, carbs: 66, fats: 6.9, fiber: 10.6, sugar_alcohols: 0, serving_size: '100g' },
  { id: 'f6', name: 'Almonds', calories: 579, protein: 21, carbs: 22, fats: 50, fiber: 12.5, sugar_alcohols: 0, serving_size: '100g' },
  { id: 'f7', name: 'Broccoli (Steamed)', calories: 55, protein: 3.7, carbs: 11, fats: 0.6, fiber: 5, sugar_alcohols: 0, serving_size: '1 cup' },
  { id: 'f8', name: 'Quest Bar', calories: 190, protein: 21, carbs: 22, fats: 7, fiber: 15, sugar_alcohols: 2, serving_size: '1 bar' },
];

const DEFAULT_TARGETS = {
  calories: 2500,
  protein: 200,
  carbs: 250,
  fats: 70
};

// Default slots for any new day
const DEFAULT_MEAL_SLOTS: Meal[] = [
  { id: 'm1', code: 'M1', name: 'Breakfast', foods: [] },
  { id: 'm2', code: 'M2', name: 'Lunch', foods: [] },
  { id: 'm3', code: 'M3', name: 'Dinner', foods: [] },
  { id: 'm4', code: 'M4', name: 'Snack', foods: [] },
];

export default function Nutrition() {
  const [date, setDate] = useState(new Date());
  const [showAddFood, setShowAddFood] = useState<string | null>(null); // holds meal ID
  const [addFoodView, setAddFoodView] = useState<'menu' | 'database'>('menu');
  const [showMicronutrients, setShowMicronutrients] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Meal Slot Management
  const [showAddMealSlot, setShowAddMealSlot] = useState(false);
  const [newMealName, setNewMealName] = useState("");
  const [mealToDelete, setMealToDelete] = useState<string | null>(null);

  // AI Wizard
  const [showAIWizard, setShowAIWizard] = useState(false);

  // History State: Maps date string (YYYY-MM-DD) to that day's meal configuration
  const [nutritionHistory, setNutritionHistory] = useState<Record<string, Meal[]>>({});

  // Listen for navigation actions
  useEffect(() => {
    const handleNutritionAction = (e: any) => {
      const action = e.detail?.action;
      if (action === 'library') {
         alert("Feature Coming Soon: Meal Library");
      } else if (action === 'assign') {
         alert("Feature Coming Soon: Assign Meals to Days");
      } else if (action === 'ai') {
         setShowAIWizard(true);
      }
    };

    window.addEventListener('nutrition-action', handleNutritionAction);
    return () => window.removeEventListener('nutrition-action', handleNutritionAction);
  }, []);

  // Helpers
  const formattedDate = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const dateInputValue = date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });

  // Generate a consistent key for the selected date (YYYY-MM-DD)
  const dateKey = useMemo(() => {
     const year = date.getFullYear();
     const month = String(date.getMonth() + 1).padStart(2, '0');
     const day = String(date.getDate()).padStart(2, '0');
     return `${year}-${month}-${day}`;
  }, [date]);

  // Derived current meals for the selected date
  // If the date doesn't exist in history, return the default slots
  const meals = useMemo(() => {
    if (nutritionHistory[dateKey]) {
      return nutritionHistory[dateKey];
    }
    // Return a fresh copy of defaults to ensure no reference overlaps
    return JSON.parse(JSON.stringify(DEFAULT_MEAL_SLOTS));
  }, [nutritionHistory, dateKey]);

  // Wrapper to update meals for the CURRENT date only
  // This effectively forks the default state into a persistent state for the current day upon first edit
  const setMeals = (action: Meal[] | ((prev: Meal[]) => Meal[])) => {
    setNutritionHistory(prev => {
        // Get the current state for this day, or initialize it from defaults
        const currentDayMeals = prev[dateKey] || JSON.parse(JSON.stringify(DEFAULT_MEAL_SLOTS));
        
        // Calculate new state
        const updatedDayMeals = typeof action === 'function' 
            ? action(currentDayMeals) 
            : action;

        return {
            ...prev,
            [dateKey]: updatedDayMeals
        };
    });
  };

  // --- Calculations ---
  const totals = useMemo(() => {
    return meals.reduce((acc, meal) => {
      meal.foods.forEach(food => {
        acc.calories += food.calories;
        acc.protein += food.protein;
        acc.carbs += food.carbs;
        acc.fats += food.fats;
        acc.fiber += food.fiber;
        acc.net_carbs += Math.max(0, food.carbs - food.fiber - food.sugar_alcohols);
      });
      return acc;
    }, { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0, net_carbs: 0 });
  }, [meals]);

  // --- Handlers ---
  const handleOpenAddFood = (mealId: string) => {
    setShowAddFood(mealId);
    setAddFoodView('menu');
    setSearchTerm('');
  };

  const handleAddFood = (food: FoodItem) => {
    if (!showAddFood) return;
    
    setMeals(prev => prev.map(meal => {
      if (meal.id === showAddFood) {
        return { ...meal, foods: [...meal.foods, { ...food, id: Math.random().toString(36).substr(2, 9) }] };
      }
      return meal;
    }));
    setShowAddFood(null);
    setSearchTerm('');
  };

  const removeFood = (mealId: string, foodIndex: number) => {
    setMeals(prev => prev.map(meal => {
      if (meal.id === mealId) {
        const newFoods = [...meal.foods];
        newFoods.splice(foodIndex, 1);
        return { ...meal, foods: newFoods };
      }
      return meal;
    }));
  };
  
  const handleAddMealSlot = () => {
    if (!newMealName.trim()) return;
    const newId = `m-${Date.now()}`;
    const nextCodeNum = meals.length + 1;
    const newMeal: Meal = {
        id: newId,
        code: `M${nextCodeNum}`,
        name: newMealName,
        foods: []
    };
    setMeals(prev => [...prev, newMeal]);
    setNewMealName("");
    setShowAddMealSlot(false);
  };

  const handleDeleteMealSlot = (mealId: string) => {
    setMealToDelete(mealId);
  };

  const confirmDeleteMeal = () => {
    if (mealToDelete) {
        setMeals(prev => prev.filter(m => m.id !== mealToDelete));
        setMealToDelete(null);
    }
  };

  const handleSaveAIMeals = (aiMeals: any[]) => {
      console.log("AI Meals Saved:", aiMeals);
      // In a real app, this would persist to a database or a global 'Library' context.
  };

  const getProgressColor = (current: number, target: number, type: 'cal' | 'p' | 'c' | 'f') => {
    const percentage = (current / target) * 100;
    if (type === 'cal') return percentage > 100 ? 'bg-red-500' : 'bg-gradient-to-r from-orange-500 to-amber-600';
    if (type === 'p') return 'bg-gradient-to-r from-emerald-500 to-green-600';
    if (type === 'c') return 'bg-gradient-to-r from-blue-500 to-cyan-500';
    if (type === 'f') return 'bg-gradient-to-r from-yellow-500 to-orange-400';
    return 'bg-gray-500';
  };

  const MacroCard = ({ label, current, target, unit, type, subtext }: { label: string, current: number, target: number, unit: string, type: 'cal' | 'p' | 'c' | 'f', subtext?: string }) => {
    const percentage = Math.min(100, (current / target) * 100);
    const isOver = current > target;
    
    return (
      <div className="bg-[#151A25] border border-white/5 rounded-xl p-4 flex flex-col justify-between h-full relative overflow-hidden group">
        <div className={`absolute top-0 left-0 w-1 h-full opacity-50 ${type === 'cal' ? 'bg-orange-500' : type === 'p' ? 'bg-emerald-500' : type === 'c' ? 'bg-blue-500' : 'bg-yellow-500'}`}></div>
        <div>
          <div className="flex justify-between items-start mb-1">
             <p className="text-tork-textMuted text-xs font-medium uppercase tracking-wider">{label}</p>
             {isOver && <Info size={12} className="text-red-400" />}
          </div>
          <div className="flex items-baseline gap-1">
            <span className={`text-xl font-bold ${isOver ? 'text-red-400' : 'text-white'}`}>{Math.round(current)}</span>
            <span className="text-xs text-tork-textMuted">/ {target}{unit}</span>
          </div>
        </div>
        <div className="mt-3">
          <div className="w-full h-1.5 bg-[#0B0E14] rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-700 ease-out ${getProgressColor(current, target, type)}`} 
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="flex justify-between mt-1 items-center">
             <span className="text-[10px] text-tork-textMuted">{subtext}</span>
             <span className="text-[10px] text-tork-textMuted font-medium">{Math.round(percentage)}%</span>
          </div>
        </div>
      </div>
    );
  };

  const AddFoodOption = ({ icon: Icon, color, bg, title, desc, onClick }: any) => (
    <div 
      onClick={onClick}
      className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-[#1A1F2E] hover:bg-[#252A3B] hover:border-white/10 transition-all cursor-pointer group"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${bg}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div className="flex-1">
        <h4 className="text-white font-bold text-sm group-hover:text-white/90">{title}</h4>
        <p className="text-xs text-tork-textMuted">{desc}</p>
      </div>
    </div>
  );

  const filteredFoods = FOOD_DATABASE.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-500">
        
        {/* Top Actions */}
        <div className="flex justify-between items-center">
            <div className="flex gap-2">
                 {/* Potential for more actions here */}
            </div>
            <Badge 
                onClick={() => setShowMicronutrients(true)}
                className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 px-3 py-1 cursor-pointer hover:bg-emerald-500/20 transition-colors"
            >
                <Leaf size={12} className="mr-1" /> Micronutrients
            </Badge>
        </div>

        {/* Macro Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MacroCard 
                label="Calories" 
                current={totals.calories} 
                target={DEFAULT_TARGETS.calories} 
                unit="" 
                type="cal" 
            />
            <MacroCard 
                label="Protein" 
                current={totals.protein} 
                target={DEFAULT_TARGETS.protein} 
                unit="g" 
                type="p" 
            />
            <MacroCard 
                label="Net Carbs" 
                current={totals.net_carbs} 
                target={DEFAULT_TARGETS.carbs} 
                unit="g" 
                type="c"
                subtext={`Total: ${Math.round(totals.carbs)}g`}
            />
            <MacroCard 
                label="Fats" 
                current={totals.fats} 
                target={DEFAULT_TARGETS.fats} 
                unit="g" 
                type="f" 
            />
        </div>

        {/* Date Navigator */}
        <div className="bg-[#151A25] border border-white/5 rounded-xl p-2 flex items-center gap-2 shadow-sm">
            <div className="p-2 text-tork-accentBlue bg-tork-accentBlue/10 rounded-lg">
                <Calendar size={18} />
            </div>
            <input 
                type="text" 
                value={dateInputValue}
                readOnly
                className="bg-transparent text-white font-bold text-sm flex-1 focus:outline-none cursor-pointer px-2"
            />
            <div className="flex items-center gap-1 bg-[#0B0E14] rounded-lg p-1 border border-white/5">
                <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-7 w-7 text-tork-textMuted hover:text-white"
                    onClick={() => setDate(new Date(date.setDate(date.getDate() - 1)))}
                >
                    <ChevronLeft size={16} />
                </Button>
                <Button 
                    size="sm" 
                    className="bg-amber-500 hover:bg-amber-600 text-black font-bold h-7 text-[10px] px-3"
                    onClick={() => setDate(new Date())}
                >
                    Today
                </Button>
                <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-7 w-7 text-tork-textMuted hover:text-white"
                    onClick={() => setDate(new Date(date.setDate(date.getDate() + 1)))}
                >
                    <ChevronRight size={16} />
                </Button>
            </div>
        </div>

        {/* Daily Header */}
        <div className="flex items-center justify-between mt-8 mb-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="w-1 h-6 bg-gradient-to-b from-tork-accentPurple to-indigo-500 rounded-full"></span>
                {formattedDate}
            </h2>
        </div>

        {/* Meals List */}
        <div className="space-y-4">
            {meals.map((meal) => {
                const mealCals = meal.foods.reduce((a, b) => a + b.calories, 0);
                const mealPro = meal.foods.reduce((a, b) => a + b.protein, 0);
                const mealCarb = meal.foods.reduce((a, b) => a + b.carbs, 0);
                const mealFat = meal.foods.reduce((a, b) => a + b.fats, 0);

                return (
                    <div key={meal.id} className="bg-[#151A25] border border-white/5 rounded-xl overflow-hidden shadow-lg shadow-black/20 group">
                        {/* Meal Header */}
                        <div className="bg-[#1E2532] p-3 flex items-center justify-between border-b border-white/5">
                            <div className="flex items-center gap-3">
                                <span className="bg-amber-500 text-black text-[10px] font-black px-1.5 py-0.5 rounded shadow shadow-amber-500/20">
                                    {meal.code}
                                </span>
                                <span className="font-bold text-white text-sm">{meal.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button 
                                    size="sm" 
                                    className="bg-white/5 hover:bg-white/10 text-tork-accentBlue text-xs font-medium h-7 px-3 border border-white/5"
                                    onClick={() => handleOpenAddFood(meal.id)}
                                >
                                    <Plus size={12} className="mr-1" /> Add Food
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7 text-tork-textMuted hover:text-red-400"
                                    onClick={() => handleDeleteMealSlot(meal.id)}
                                >
                                    <Trash2 size={14} />
                                </Button>
                            </div>
                        </div>

                        {/* Meal Content */}
                        <div className="p-4 flex flex-col min-h-[60px]">
                            {meal.foods.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-4 text-tork-textMuted/40">
                                    <Wheat size={24} className="mb-2 opacity-50" />
                                    <span className="text-xs">Empty plate</span>
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {meal.foods.map((f, idx) => (
                                        <div key={idx} className="flex justify-between items-center text-sm text-gray-300 p-2 hover:bg-white/5 rounded-lg group/item transition-colors cursor-default">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-white">{f.name}</span>
                                                <span className="text-[10px] text-tork-textMuted">{f.serving_size} • {f.protein}p {f.carbs}c {f.fats}f</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="font-bold text-xs">{f.calories} kcal</span>
                                                <button 
                                                    onClick={() => removeFood(meal.id, idx)}
                                                    className="opacity-0 group-hover/item:opacity-100 text-red-400 hover:text-red-300 transition-opacity p-1"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        
                        {/* Meal Footer (Totals) */}
                        <div className="bg-[#0B0E14]/30 p-2 px-4 flex justify-between items-center text-xs text-tork-textMuted border-t border-white/5">
                            <span className="font-medium text-white">{Math.round(mealCals)} kcal</span>
                            <div className="flex gap-3 font-mono text-[10px]">
                                <span className="text-emerald-400">{Math.round(mealPro)}g P</span>
                                <span className="text-blue-400">{Math.round(mealCarb)}g C</span>
                                <span className="text-yellow-400">{Math.round(mealFat)}g F</span>
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
        
        {/* Add Meal Slot Button */}
        <Button 
            onClick={() => setShowAddMealSlot(true)}
            variant="outline" 
            className="w-full border-dashed border-white/10 hover:border-tork-accentBlue/50 text-tork-textMuted hover:text-tork-accentBlue py-4"
        >
            <Plus size={16} className="mr-2" /> Add New Meal Slot
        </Button>

        {/* Add Food Modal */}
        <Modal 
            open={!!showAddFood} 
            onOpenChange={() => setShowAddFood(null)}
            title={addFoodView === 'menu' ? "Add Food" : `Search Database`}
        >
            {addFoodView === 'menu' ? (
                <div className="space-y-3 pb-2">
                    <AddFoodOption 
                        icon={Clock} 
                        color="text-blue-400" 
                        bg="bg-blue-500/20" 
                        title="Recent Meals" 
                        desc="Log a recent meal again"
                        onClick={() => {}}
                    />
                    <AddFoodOption 
                        icon={Zap} 
                        color="text-amber-400" 
                        bg="bg-amber-500/20" 
                        title="Quick Add" 
                        desc="Fast food logging"
                        onClick={() => {}}
                    />
                    <AddFoodOption 
                        icon={Brain} 
                        color="text-purple-400" 
                        bg="bg-purple-500/20" 
                        title="AI Voice/Text/Photo" 
                        desc="Speak, type, or snap a picture"
                        onClick={() => {}}
                    />
                    <AddFoodOption 
                        icon={BookOpen} 
                        color="text-pink-400" 
                        bg="bg-pink-500/20" 
                        title="Meal Library" 
                        desc="Use saved meals"
                        onClick={() => {}}
                    />
                    <AddFoodOption 
                        icon={Search} 
                        color="text-emerald-400" 
                        bg="bg-emerald-500/20" 
                        title="Food Database" 
                        desc="Search nutrition data"
                        onClick={() => setAddFoodView('database')}
                    />
                    <AddFoodOption 
                        icon={Camera} 
                        color="text-red-400" 
                        bg="bg-red-500/20" 
                        title="Scan Barcode" 
                        desc="Scan product label"
                        onClick={() => {}}
                    />
                    <AddFoodOption 
                        icon={PenTool} 
                        color="text-orange-400" 
                        bg="bg-orange-500/20" 
                        title="Manual Entry" 
                        desc="Type everything"
                        onClick={() => {}}
                    />
                </div>
            ) : (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="flex items-center gap-2 mb-2">
                        <Button variant="ghost" size="sm" onClick={() => setAddFoodView('menu')} className="text-tork-textMuted hover:text-white -ml-2 px-2">
                            <ArrowLeft size={16} className="mr-1"/> Back
                        </Button>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-tork-textMuted" size={16} />
                        <Input 
                            placeholder="Search food database..." 
                            className="pl-10" 
                            autoFocus 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    
                    <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                        {filteredFoods.length === 0 ? (
                             <div className="text-center py-8 text-tork-textMuted">
                                <p className="text-sm">No foods found.</p>
                             </div>
                        ) : (
                            filteredFoods.map(food => (
                                <div 
                                    key={food.id}
                                    onClick={() => handleAddFood(food)}
                                    className="flex justify-between items-center p-3 rounded-lg border border-white/5 bg-[#1A231F] hover:bg-[#25382E] hover:border-emerald-500/30 cursor-pointer transition-all group"
                                >
                                    <div>
                                        <p className="font-bold text-white text-sm group-hover:text-emerald-400 transition-colors">{food.name}</p>
                                        <div className="flex gap-2 text-[10px] text-tork-textMuted mt-1">
                                            <span>{food.serving_size}</span>
                                            <span className="text-emerald-500/80">{food.protein}g P</span>
                                            <span className="text-blue-500/80">{food.carbs}g C</span>
                                            <span className="text-yellow-500/80">{food.fats}g F</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <Plus size={18} className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </Modal>

        {/* Add Meal Slot Modal */}
        <Modal
            open={showAddMealSlot}
            onOpenChange={setShowAddMealSlot}
            title="Add New Meal"
        >
            <div className="space-y-4">
                <div>
                    <label className="text-xs text-tork-textMuted mb-2 block">Meal Name</label>
                    <Input 
                        autoFocus
                        placeholder="e.g. Pre-Workout, Midnight Snack" 
                        value={newMealName}
                        onChange={(e) => setNewMealName(e.target.value)}
                    />
                </div>
                <Button onClick={handleAddMealSlot} className="w-full">Create Meal</Button>
            </div>
        </Modal>
        
        {/* Delete Confirmation Modal */}
        <Modal
            open={!!mealToDelete}
            onOpenChange={() => setMealToDelete(null)}
            title="Delete Meal Slot"
        >
            <div className="space-y-4">
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-3 items-center">
                    <AlertCircle size={20} className="text-red-400 shrink-0" />
                    <p className="text-sm text-red-200">
                        Are you sure you want to delete <span className="font-bold text-white">{meals.find(m => m.id === mealToDelete)?.name}</span>? 
                        This will remove all foods logged in this slot for <span className="font-bold underline">{formattedDate}</span>.
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="flex-1" onClick={() => setMealToDelete(null)}>Cancel</Button>
                    <Button className="flex-1 bg-red-600 hover:bg-red-500 text-white" onClick={confirmDeleteMeal}>Delete</Button>
                </div>
            </div>
        </Modal>

        {/* Micronutrients Modal (Mock) */}
        <Modal
            open={showMicronutrients}
            onOpenChange={setShowMicronutrients}
            title="Micronutrients (Daily)"
        >
            <div className="space-y-4">
                <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg flex gap-3 items-start">
                    <Info size={16} className="text-blue-400 mt-0.5 shrink-0" />
                    <p className="text-xs text-blue-200">Based on the foods logged today. Values are estimates.</p>
                </div>

                <div className="space-y-4">
                    <div>
                        <h4 className="text-sm font-bold text-white mb-2">Vitamins</h4>
                        <div className="space-y-2">
                             {[
                                 { name: 'Vitamin A', val: 65, unit: '%' },
                                 { name: 'Vitamin C', val: 120, unit: '%' },
                                 { name: 'Vitamin D', val: 15, unit: '%' },
                             ].map((v, i) => (
                                 <div key={i} className="flex justify-between text-xs">
                                     <span className="text-tork-textMuted">{v.name}</span>
                                     <span className="text-white font-mono">{v.val}{v.unit}</span>
                                 </div>
                             ))}
                        </div>
                    </div>
                    <div className="border-t border-white/5 pt-2">
                        <h4 className="text-sm font-bold text-white mb-2">Minerals</h4>
                        <div className="space-y-2">
                             {[
                                 { name: 'Calcium', val: 40, unit: '%' },
                                 { name: 'Iron', val: 85, unit: '%' },
                                 { name: 'Potassium', val: 2400, unit: 'mg' },
                             ].map((v, i) => (
                                 <div key={i} className="flex justify-between text-xs">
                                     <span className="text-tork-textMuted">{v.name}</span>
                                     <span className="text-white font-mono">{v.val}{v.unit}</span>
                                 </div>
                             ))}
                        </div>
                    </div>
                </div>
                <Button onClick={() => setShowMicronutrients(false)} className="w-full mt-4">Close</Button>
            </div>
        </Modal>

        {/* AI Meals Wizard */}
        {showAIWizard && (
            <AIMealsWizard 
                onClose={() => setShowAIWizard(false)} 
                onSaveMeals={handleSaveAIMeals} 
            />
        )}

    </div>
  );
}