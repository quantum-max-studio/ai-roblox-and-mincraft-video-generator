import React, { useState } from 'react';
import { editImage, blobToBase64 } from '../services/gemini';

const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null); // Display
  const [originalImageBase64, setOriginalImageBase64] = useState<string | null>(null); // API
  const [originalImageMimeType, setOriginalImageMimeType] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const base64 = await blobToBase64(file);
      setOriginalImageBase64(base64);
      setOriginalImageMimeType(file.type);
      setOriginalImage(URL.createObjectURL(file));
      setEditedImage(null);
    }
  };

  const handleEdit = async () => {
    if (!originalImageBase64 || !prompt || !originalImageMimeType) return;
    setLoading(true);
    try {
      const resultUrl = await editImage(originalImageBase64, originalImageMimeType, prompt);
      setEditedImage(resultUrl);
    } catch (error) {
      console.error(error);
      alert("Failed to edit image. Ensure the API key supports Gemini 2.5 Flash Image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-6 bg-goo-surface/50 backdrop-blur-lg rounded-3xl border border-goo-secondary/20 shadow-2xl">
      <h2 className="text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-goo-secondary to-pink-500">
        Flash Image Editor
      </h2>

      <div className="flex flex-col md:flex-row gap-6">
        
        {/* Input Section */}
        <div className="flex-1 space-y-4">
           <div className="relative w-full h-80 bg-gray-900 rounded-2xl border-2 border-dashed border-gray-700 flex items-center justify-center overflow-hidden group">
              {originalImage ? (
                <img src={originalImage} alt="Original" className="w-full h-full object-contain" />
              ) : (
                <div className="text-center text-gray-500 p-6">
                   <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                   <span className="block text-sm font-medium">Upload an image to start</span>
                </div>
              )}
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleUpload} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
              />
           </div>

           <div className="relative">
             <input
               type="text"
               value={prompt}
               onChange={(e) => setPrompt(e.target.value)}
               placeholder="e.g., 'Add a retro filter', 'Make it cyberpunk'"
               className="w-full bg-gray-800 border border-gray-600 rounded-xl py-3 px-4 pr-12 text-white focus:border-pink-500 focus:ring-1 focus:ring-pink-500 outline-none"
             />
             <button
                onClick={handleEdit}
                disabled={loading || !originalImageBase64 || !prompt}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-pink-600 rounded-lg text-white hover:bg-pink-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
             >
               {loading ? (
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
               ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
               )}
             </button>
           </div>
        </div>

        {/* Output Section */}
        <div className="flex-1">
          <div className="w-full h-80 bg-gray-900 rounded-2xl border border-gray-800 flex items-center justify-center overflow-hidden relative">
             {editedImage ? (
               <img src={editedImage} alt="Edited" className="w-full h-full object-contain animate-fade-in" />
             ) : (
               <div className="text-gray-600 text-sm">Result will appear here</div>
             )}
             {loading && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="text-pink-400 font-mono animate-pulse">Processing pixels...</span>
                </div>
             )}
          </div>
          {editedImage && (
            <a 
              href={editedImage} 
              download="edited-image.png"
              className="block mt-4 text-center text-pink-400 hover:text-pink-300 text-sm underline"
            >
              Download Result
            </a>
          )}
        </div>

      </div>
    </div>
  );
};

export default ImageEditor;