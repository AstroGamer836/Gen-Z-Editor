import React, { useState, useCallback } from 'react';
import { EditorMode } from './types';
import PhotoEditor from './components/PhotoEditor';
import VideoGenerator from './components/VideoGenerator';
import Tabs from './components/common/Tabs';
import { IconPhoto, IconVideo } from './components/common/Icon';

const App: React.FC = () => {
  const [mode, setMode] = useState<EditorMode>(EditorMode.Photo);

  const handleModeChange = useCallback((newMode: EditorMode) => {
    setMode(newMode);
  }, []);

  const tabs = [
    { id: EditorMode.Photo, label: 'Photo Editor', icon: <IconPhoto /> },
    { id: EditorMode.Video, label: 'Video Generator', icon: <IconVideo /> },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <header className="w-full max-w-5xl text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
          AI Creative Studio
        </h1>
        <p className="mt-2 text-lg text-gray-400">
          Edit photos and generate videos with the power of Gemini
        </p>
      </header>
      
      <main className="w-full max-w-5xl bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl shadow-black/30 overflow-hidden ring-1 ring-white/10">
        <Tabs<EditorMode>
          tabs={tabs}
          activeTab={mode}
          onTabClick={handleModeChange}
        />
        <div className="p-6 sm:p-8">
          {mode === EditorMode.Photo ? <PhotoEditor /> : <VideoGenerator />}
        </div>
      </main>
      
      <footer className="mt-8 text-center text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} AI Creative Studio. Powered by Google Gemini.</p>
      </footer>
    </div>
  );
};

export default App;
