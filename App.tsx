import React, { useState } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import Workouts from './components/Workouts';
import Nutrition from './components/Nutrition';
import Library from './components/Library';
import Navigation from './components/Navigation';
import AiModal from './components/AiModal';
import { Tab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.CORTEX);
  const [isAiOpen, setIsAiOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.CORTEX:
        return <Dashboard />;
      case Tab.PROFILE:
        return <Profile />;
      case Tab.WORKOUT:
        return <Workouts />;
      case Tab.NUTRITION:
        return <Nutrition />;
      case Tab.LIBRARY:
        return <Library />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-tork-bg pb-32">
      <Header onAiToggle={() => setIsAiOpen(true)} />
      
      <main className="pt-24 px-4 max-w-4xl mx-auto">
        {renderContent()}
      </main>

      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <AiModal isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
    </div>
  );
};

export default App;