import React, { useState, useMemo } from 'react';
import { Search, Plus, Filter, Play, Info, Dumbbell, Youtube } from 'lucide-react';
import { Card, Button, Input, SelectNative, Badge, Modal } from './ui/UiComponents';
import { EXERCISE_DB } from '../data/exerciseDatabase';

export default function Library() {
  const [searchTerm, setSearchTerm] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('All Body Parts');
  const [equipmentFilter, setEquipmentFilter] = useState('All Equipment');
  const [selectedExercise, setSelectedExercise] = useState<typeof EXERCISE_DB[0] | null>(null);

  // Derived filters
  const bodyParts = useMemo(() => {
    const parts = new Set(EXERCISE_DB.map(ex => ex.muscle).filter(Boolean));
    return ['All Body Parts', ...Array.from(parts).sort()];
  }, []);

  const equipmentList = useMemo(() => {
    const eq = new Set(EXERCISE_DB.map(ex => ex.equipment).filter(Boolean));
    return ['All Equipment', ...Array.from(eq).sort()];
  }, []);

  const filteredExercises = EXERCISE_DB.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMuscle = muscleFilter === 'All Body Parts' || ex.muscle === muscleFilter;
    const matchesEquipment = equipmentFilter === 'All Equipment' || ex.equipment === equipmentFilter;
    return matchesSearch && matchesMuscle && matchesEquipment;
  });

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-white flex items-center gap-2">
             <span className="text-tork-accentPurple"><Dumbbell size={28} /></span>
             Exercise Library
           </h2>
           <p className="text-tork-textMuted text-sm mt-1">{filteredExercises.length} exercises available</p>
        </div>
        <Button className="bg-tork-accentBlue hover:bg-blue-400 text-white font-bold">
           <Plus size={18} className="mr-2" /> Add
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="space-y-3">
        <div className="relative">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-tork-textMuted" size={18} />
           <Input 
             placeholder="Search exercises..." 
             className="pl-10 py-4 bg-[#151A25] border-white/5 focus:border-tork-accentPurple/50"
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
           />
        </div>
        <div className="flex gap-3">
           <div className="flex-1">
             <SelectNative 
               options={bodyParts.map(bp => ({ label: bp, value: bp }))}
               value={muscleFilter}
               onChange={(e) => setMuscleFilter(e.target.value)}
               className="bg-[#151A25] border-white/5 text-sm py-3"
             />
           </div>
           <div className="flex-1">
             <SelectNative 
               options={equipmentList.map(eq => ({ label: eq, value: eq }))}
               value={equipmentFilter}
               onChange={(e) => setEquipmentFilter(e.target.value)}
               className="bg-[#151A25] border-white/5 text-sm py-3"
             />
           </div>
        </div>
      </div>

      {/* Exercise List */}
      <div className="space-y-3">
        {filteredExercises.length === 0 ? (
           <div className="text-center py-12 text-tork-textMuted">
              <p>No exercises found matching your criteria.</p>
           </div>
        ) : (
          filteredExercises.map(exercise => (
            <Card 
              key={exercise.id} 
              className="p-4 flex justify-between items-center bg-[#151A25] hover:bg-[#1E2532] border-white/5 cursor-pointer transition-colors group"
              onClick={() => setSelectedExercise(exercise)}
            >
               <div>
                 <h4 className="font-bold text-white text-base group-hover:text-tork-accentPurple transition-colors">{exercise.name}</h4>
                 <div className="flex flex-wrap gap-2 mt-2">
                    <Badge variant="outline" className="bg-white/5 text-tork-textMuted border-transparent text-[10px] uppercase tracking-wider font-bold">
                       {exercise.muscle}
                    </Badge>
                    <span className="text-xs text-tork-textMuted flex items-center">
                       {exercise.equipment}
                    </span>
                 </div>
                 {exercise.target && (
                   <p className="text-[10px] text-tork-textMuted mt-1 opacity-60">Target: {exercise.target}</p>
                 )}
               </div>
               <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-tork-textMuted group-hover:text-white transition-colors">
                  <Info size={16} />
               </div>
            </Card>
          ))
        )}
      </div>

      {/* Detail Modal */}
      <Modal 
        open={!!selectedExercise} 
        onOpenChange={() => setSelectedExercise(null)} 
        title={selectedExercise?.name || 'Exercise Details'}
      >
         {selectedExercise && (
           <div className="space-y-6">
              <div className="flex flex-col gap-2">
                 <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg">
                    <span className="text-tork-textMuted text-xs uppercase font-bold">Muscle Group</span>
                    <span className="text-white font-medium">{selectedExercise.muscle}</span>
                 </div>
                 <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg">
                    <span className="text-tork-textMuted text-xs uppercase font-bold">Equipment</span>
                    <span className="text-white font-medium">{selectedExercise.equipment}</span>
                 </div>
                 {selectedExercise.target && (
                   <div className="bg-tork-accentPurple/10 border border-tork-accentPurple/20 p-3 rounded-lg">
                      <span className="text-tork-accentPurple text-xs uppercase font-bold block mb-1">Target Breakdown</span>
                      <span className="text-white text-sm">{selectedExercise.target}</span>
                   </div>
                 )}
              </div>

              {selectedExercise.video ? (
                 <a 
                   href={selectedExercise.video} 
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="flex items-center justify-center w-full py-4 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold transition-colors shadow-lg shadow-red-900/20"
                 >
                    <Youtube size={20} className="mr-2" /> Watch Demo
                 </a>
              ) : (
                 <div className="text-center py-4 bg-white/5 rounded-xl border border-white/5">
                    <Play size={24} className="mx-auto text-tork-textMuted opacity-30 mb-2" />
                    <p className="text-xs text-tork-textMuted">No video demonstration available</p>
                 </div>
              )}
              
              <Button onClick={() => setSelectedExercise(null)} variant="outline" className="w-full">
                 Close
              </Button>
           </div>
         )}
      </Modal>

    </div>
  );
}