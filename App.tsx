import React, { useState, useEffect } from 'react';
import VideoCreator from './components/VideoCreator';
import ImageEditor from './components/ImageEditor';
import { AppTab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.VIDEO_GEN);
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [keyLoading, setKeyLoading] = useState<boolean>(true);

  const checkKey = async () => {
    setKeyLoading(true);
    try {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      } else {
        // Fallback for development if window.aistudio isn't mocked/available (should handle gracefully)
        console.warn("AI Studio API Key selector not found in window.");
      }
    } catch (e) {
      console.error("Error checking API key", e);
    } finally {
      setKeyLoading(false);
    }
  };

  useEffect(() => {
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      // We assume success after the dialog closes or returns, but we double check
      await checkKey();
    }
  };

  if (keyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-goo-bg text-white">
        <div className="animate-pulse text-goo-primary">Loading Neural Interface...</div>
      </div>
    );
  }

  if (!hasKey) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-goo-bg text-white p-4 relative overflow-hidden">
        {/* Background Blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-goo-primary/20 rounded-full filter blur-[100px] animate-blob"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-goo-secondary/20 rounded-full filter blur-[100px] animate-blob animation-delay-2000"></div>
        
        <div className="relative z-10 bg-gray-900/80 backdrop-blur-md p-8 rounded-3xl border border-gray-700 text-center max-w-md shadow-2xl">
          <h1 className="text-4xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-goo-primary to-goo-secondary">
            VoxelVideo Gen
          </h1>
          <p className="mb-6 text-gray-300">
            Access the futuristic Veo video generation and Flash image editing tools. A <strong>Google Gemini API Key</strong> (via Google AI Studio) is required to proceed.
          </p>
          <button
            onClick={handleSelectKey}
            className="w-full py-3 px-6 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-transform transform hover:scale-105 shadow-lg"
          >
            Select Google Gemini API Key
          </button>
          <div className="mt-6 text-xs text-gray-500">
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="hover:text-goo-primary underline">
              View Billing Documentation
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-goo-bg text-white relative overflow-x-hidden font-sans">
       {/* Ambient Background */}
       <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
         <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-goo-primary/10 rounded-full filter blur-[120px] animate-blob opacity-50"></div>
         <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-goo-secondary/10 rounded-full filter blur-[120px] animate-blob opacity-50 animation-delay-4000"></div>
       </div>

       {/* Sticky Nav */}
       <div className="sticky top-0 z-50 backdrop-blur-xl bg-black/20 border-b border-white/5">
         <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
           <div className="flex items-center space-x-2">
             <div className="w-8 h-8 bg-gradient-to-br from-goo-primary to-goo-secondary rounded-lg flex items-center justify-center">
               <span className="font-bold text-black text-lg">V</span>
             </div>
             <span className="font-bold text-xl tracking-tight">VoxelVideo<span className="text-goo-primary">Gen</span></span>
           </div>
           
           <div className="flex bg-gray-900/50 rounded-full p-1 border border-gray-700">
             <button
               onClick={() => setActiveTab(AppTab.VIDEO_GEN)}
               className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                 activeTab === AppTab.VIDEO_GEN 
                 ? 'bg-goo-primary text-black shadow-lg' 
                 : 'text-gray-400 hover:text-white'
               }`}
             >
               Video (Veo)
             </button>
             <button
               onClick={() => setActiveTab(AppTab.IMAGE_EDIT)}
               className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                 activeTab === AppTab.IMAGE_EDIT 
                 ? 'bg-goo-secondary text-white shadow-lg' 
                 : 'text-gray-400 hover:text-white'
               }`}
             >
               Image Edit (Flash)
             </button>
           </div>
         </div>
       </div>

       {/* Main Content */}
       <main className="relative z-10 max-w-6xl mx-auto px-4 py-12">
          {activeTab === AppTab.VIDEO_GEN ? <VideoCreator /> : <ImageEditor />}
       </main>
    </div>
  );
};

export default App;