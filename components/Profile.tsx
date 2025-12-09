import React, { useState, useEffect } from "react";
import { Card, Button, Input, Label, SelectNative, TabButton } from "./ui/UiComponents";
import { User as UserIcon, Save, Camera, Settings, Target, Ruler } from "lucide-react";

// Mock Data (Replacing base44)
const mockUser = {
  email: "pedro@tork.fit",
  full_name: "Pedro Martinez",
  age: 28,
  sex: "male",
  weight_kg: 98.8,
  height_cm: 180,
  target_weight_kg: 90,
  body_fat_percentage: 22.3,
  measurement_system: "metric",
  primary_goal: "muscle_gain",
  activity_level: "moderately_active",
  dietary_preference: "standard",
  training_frequency: 3,
  target_calories: 2800,
  target_protein: 200,
  target_carbs: 300,
  target_fats: 80,
  calories_locked_by_trainer: false
};

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'account' | 'preferences' | 'metrics'>('account');
  const [user, setUser] = useState(mockUser);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({ ...mockUser });

  // Update formData when user data "loads"
  useEffect(() => {
    setFormData({ ...user });
  }, [user]);

  const handleSubmit = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setUser({ ...formData });
      setIsEditing(false);
      setLoading(false);
      // In a real app, you'd show a success toast here
    }, 800);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Mock image upload
    alert("Image upload simulated.");
  };

  // Helper for units
  const isMetric = formData.measurement_system === "metric";
  const heightUnit = isMetric ? "(cm)" : "(in)";
  const weightUnit = isMetric ? "(kg)" : "(lb)";

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <UserIcon className="w-8 h-8 text-tork-accentBlue" />
            Profile
          </h1>
          <p className="text-tork-textMuted text-sm mt-1">Manage your identity and bio-metrics</p>
        </div>
        <Button
          onClick={() => setIsEditing(!isEditing)}
          variant={isEditing ? 'outline' : 'default'}
        >
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 mb-6">
        <TabButton active={activeTab === 'account'} onClick={() => setActiveTab('account')}>
          <div className="flex items-center justify-center gap-2">
            <UserIcon size={16} /> Account
          </div>
        </TabButton>
        <TabButton active={activeTab === 'preferences'} onClick={() => setActiveTab('preferences')}>
          <div className="flex items-center justify-center gap-2">
            <Settings size={16} /> Prefs
          </div>
        </TabButton>
        <TabButton active={activeTab === 'metrics'} onClick={() => setActiveTab('metrics')}>
          <div className="flex items-center justify-center gap-2">
            <Target size={16} /> Metrics
          </div>
        </TabButton>
      </div>

      {/* Content: Account */}
      {activeTab === 'account' && (
        <Card className="p-6 space-y-6">
          <div className="flex flex-col items-center gap-4 border-b border-white/10 pb-6">
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-tork-accentBlue to-indigo-600 flex items-center justify-center ring-4 ring-tork-bg">
                <UserIcon className="w-16 h-16 text-white" />
              </div>
              <label className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-tork-accentBlue hover:bg-blue-400 flex items-center justify-center cursor-pointer transition-colors shadow-lg text-white">
                <Camera size={18} />
                <input type="file" className="hidden" onChange={handleImageUpload} disabled={!isEditing} />
              </label>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-white">{formData.full_name}</p>
              <p className="text-xs text-tork-textMuted">Athlete ID: #TRK-8821</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label>Display Name</Label>
              <Input
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                value={formData.email}
                disabled
                className="opacity-50"
              />
              <p className="text-xs text-tork-textMuted mt-1">Contact support to change email</p>
            </div>
          </div>
        </Card>
      )}

      {/* Content: Preferences */}
      {activeTab === 'preferences' && (
        <Card className="p-6 space-y-6">
           <div className="flex items-center justify-between p-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-tork-accentBlue/10 rounded-lg">
                   <Ruler className="w-5 h-5 text-tork-accentBlue" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Measurement System</p>
                  <p className="text-xs text-tork-textMuted">Metric vs Imperial units</p>
                </div>
              </div>
              <div className="w-40">
                <SelectNative 
                   disabled={!isEditing}
                   value={formData.measurement_system}
                   onChange={(e) => setFormData({...formData, measurement_system: e.target.value})}
                   options={[
                     { label: 'Metric (kg/cm)', value: 'metric' },
                     { label: 'Imperial (lb/in)', value: 'american' }
                   ]}
                />
              </div>
           </div>
        </Card>
      )}

      {/* Content: Metrics */}
      {activeTab === 'metrics' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-bold text-white mb-4">Body Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Age</Label>
                <Input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>Sex</Label>
                <SelectNative 
                   disabled={!isEditing}
                   value={formData.sex}
                   onChange={(e) => setFormData({...formData, sex: e.target.value})}
                   options={[
                     { label: 'Male', value: 'male' },
                     { label: 'Female', value: 'female' }
                   ]}
                />
              </div>
              <div>
                <Label>Height {heightUnit}</Label>
                <Input
                  type="number"
                  value={formData.height_cm} // Simplified: logic would ideally handle conversion
                  onChange={(e) => setFormData({ ...formData, height_cm: parseFloat(e.target.value) })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>Weight {weightUnit}</Label>
                <Input
                  type="number"
                  value={formData.weight_kg}
                  onChange={(e) => setFormData({ ...formData, weight_kg: parseFloat(e.target.value) })}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
             <h3 className="text-lg font-bold text-white mb-4">Goals & Strategy</h3>
             <div className="space-y-4">
               <div>
                  <Label>Primary Goal</Label>
                  <SelectNative 
                     disabled={!isEditing}
                     value={formData.primary_goal}
                     onChange={(e) => setFormData({...formData, primary_goal: e.target.value})}
                     options={[
                       { label: 'Muscle Gain', value: 'muscle_gain' },
                       { label: 'Fat Loss', value: 'fat_loss' },
                       { label: 'Maintenance', value: 'maintenance' }
                     ]}
                  />
               </div>
               <div>
                  <Label>Activity Level</Label>
                  <SelectNative 
                     disabled={!isEditing}
                     value={formData.activity_level}
                     onChange={(e) => setFormData({...formData, activity_level: e.target.value})}
                     options={[
                       { label: 'Sedentary', value: 'sedentary' },
                       { label: 'Lightly Active', value: 'lightly_active' },
                       { label: 'Moderately Active', value: 'moderately_active' },
                       { label: 'Very Active', value: 'very_active' }
                     ]}
                  />
               </div>
             </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-bold text-white mb-4">Macro Targets</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               <div className="col-span-2">
                 <Label>Calories (kcal)</Label>
                 <Input 
                   type="number"
                   value={formData.target_calories}
                   onChange={(e) => setFormData({...formData, target_calories: parseInt(e.target.value)})}
                   disabled={!isEditing}
                   className="border-tork-accentBlue/30 text-tork-accentBlue font-bold"
                 />
               </div>
               <div>
                 <Label>Protein (g)</Label>
                 <Input 
                   type="number"
                   value={formData.target_protein}
                   onChange={(e) => setFormData({...formData, target_protein: parseInt(e.target.value)})}
                   disabled={!isEditing}
                 />
               </div>
               <div>
                 <Label>Carbs (g)</Label>
                 <Input 
                   type="number"
                   value={formData.target_carbs}
                   onChange={(e) => setFormData({...formData, target_carbs: parseInt(e.target.value)})}
                   disabled={!isEditing}
                 />
               </div>
               <div>
                 <Label>Fats (g)</Label>
                 <Input 
                   type="number"
                   value={formData.target_fats}
                   onChange={(e) => setFormData({...formData, target_fats: parseInt(e.target.value)})}
                   disabled={!isEditing}
                 />
               </div>
            </div>
          </Card>
        </div>
      )}

      {/* Save Button */}
      {isEditing && (
        <div className="sticky bottom-20 z-10">
           <Button 
             onClick={handleSubmit} 
             disabled={loading}
             className="w-full bg-gradient-to-r from-tork-accentBlue to-indigo-500 text-white font-bold py-4 shadow-xl"
           >
             <Save className="w-5 h-5 mr-2" />
             {loading ? 'Saving...' : 'Save Changes'}
           </Button>
        </div>
      )}
    </div>
  );
}