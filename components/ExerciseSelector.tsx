import React, { useState, useMemo } from 'react';
import { Search, Plus, Check, Dumbbell } from 'lucide-react';
import { Button, Input, Modal, Badge, SelectNative } from './ui/UiComponents';
import { EXERCISE_DB } from '../data/exerciseDatabase';

interface ExerciseSelectorProps {
  onSelect: (exercises: any[]) => void;
  onClose: () => void;
}

const ExerciseSelector: React.FC<ExerciseSelectorProps> = ({ onSelect, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('All Parts');
  const [equipmentFilter, setEquipmentFilter] = useState('All Equipment');
  const [selected, setSelected] = useState<any[]>([]);

  // Unique lists for filters
  const muscles = useMemo(() => ['All Parts', ...Array.from(new Set(EXERCISE_DB.map(e => e.muscle).filter(Boolean))).sort()], []);
  const equipment = useMemo(() => ['All Equipment', ...Array.from(new Set(EXERCISE_DB.map(e => e.equipment).filter(Boolean))).sort()], []);

  const filtered = EXERCISE_DB.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMuscle = muscleFilter === 'All Parts' || ex.muscle === muscleFilter;
    const matchesEquipment = equipmentFilter === 'All Equipment' || ex.equipment === equipmentFilter;
    return matchesSearch && matchesMuscle && matchesEquipment;
  });

  const toggleExercise = (exercise: any) => {
    if (selected.find(e => e.id === exercise.id)) {
      setSelected(selected.filter(e => e.id !== exercise.id));
    } else {
      setSelected([...selected, exercise]);
    }
  };

  const handleCreateCustom = () => {
    // Placeholder for custom exercise creation logic
    alert("Create Custom Exercise feature coming soon!");
  };

  return (
    <Modal 
      open={true} 
      onOpenChange={onClose} 
      title={
        <div className="flex items-center gap-2">
          <Dumbbell className="text-tork-accentBlue" size={24} />
          <span>Add Exercises</span>
        </div>
      }
      className="max-w-2xl h-[700px]"
    >
      <div className="space-y-4 flex flex-col h-full">
        {/* Search */}
        <div className="relative shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-tork-textMuted" size={18} />
          <Input 
            autoFocus
            placeholder="Search exercises..." 
            className="pl-10 py-3 bg-[#151A25] border-white/10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-3 shrink-0">
          <div className="flex-1">
            <SelectNative 
              options={muscles.map(m => ({ label: m, value: m }))}
              value={muscleFilter}
              onChange={(e) => setMuscleFilter(e.target.value)}
              className="bg-[#151A25] border-white/10 text-sm py-2"
            />
          </div>
          <div className="flex-1">
            <SelectNative 
              options={equipment.map(e => ({ label: e, value: e }))}
              value={equipmentFilter}
              onChange={(e) => setEquipmentFilter(e.target.value)}
              className="bg-[#151A25] border-white/10 text-sm py-2"
            />
          </div>
        </div>

        {/* Create Custom Button */}
        <Button 
          onClick={handleCreateCustom}
          className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold py-3 rounded-lg flex items-center justify-center gap-2 shrink-0 transition-colors"
        >
          <Plus size={18} /> Create Custom Exercise
        </Button>

        {/* List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar -mr-2 min-h-0">
          {filtered.length === 0 ? (
             <div className="text-center py-12 text-tork-textMuted flex flex-col items-center">
                <Dumbbell size={32} className="mb-3 opacity-20" />
                <p className="text-sm">No exercises found.</p>
             </div>
          ) : (
            filtered.map(ex => {
              const isSelected = selected.some(s => s.id === ex.id);
              return (
                <div 
                  key={ex.id}
                  onClick={() => toggleExercise(ex)}
                  className={`p-3 rounded-lg border cursor-pointer flex justify-between items-center transition-all group ${
                    isSelected 
                      ? 'bg-tork-accentBlue/20 border-tork-accentBlue' 
                      : 'bg-[#151A25] border-white/5 hover:border-white/20 hover:bg-[#1E2532]'
                  }`}
                >
                  <div className="flex-1">
                    <h4 className="text-white text-sm font-bold group-hover:text-tork-accentBlue transition-colors">{ex.name}</h4>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px] bg-white/5 border-transparent text-tork-textMuted group-hover:text-gray-300">{ex.muscle}</Badge>
                      <Badge variant="outline" className="text-[10px] bg-white/5 border-transparent text-tork-textMuted group-hover:text-gray-300">{ex.equipment}</Badge>
                    </div>
                  </div>
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ml-3 ${isSelected ? 'bg-tork-accentBlue border-tork-accentBlue' : 'border-white/20 group-hover:border-white/40'}`}>
                    {isSelected && <Check size={14} className="text-black" />}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex gap-3 pt-4 border-t border-white/10 shrink-0">
           <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
           <Button 
             onClick={() => onSelect(selected)} 
             className="flex-1 bg-gradient-to-r from-tork-accentBlue to-blue-600 text-white font-bold"
             disabled={selected.length === 0}
           >
             Add Selected {selected.length > 0 ? `(${selected.length})` : ''}
           </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ExerciseSelector;
