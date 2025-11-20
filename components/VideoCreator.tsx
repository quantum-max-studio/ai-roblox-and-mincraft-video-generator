import React, { useState, useRef } from 'react';
import { VideoStyle, VideoConfig } from '../types';
import { generateVideo, enhancePromptForVideo, blobToBase64 } from '../services/gemini';

const VideoCreator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<VideoStyle>(VideoStyle.ROBLOX);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null); // Data URL for preview
  const [uploadedImageBase64, setUploadedImageBase64] = useState<string | null>(null); // Raw base64 for API
  const [uploadedImageMimeType, setUploadedImageMimeType] = useState<string | null>(null);
  const [sources, setSources] = useState<Array<{ title: string; uri: string }>>([]);
  const [config, setConfig] = useState<VideoConfig>({ aspectRatio: '16:9', resolution: '720p' });
  const [enhancedPromptDisplay, setEnhancedPromptDisplay] = useState<string>('');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const base64 = await blobToBase64(file);
      setUploadedImageBase64(base64);
      setUploadedImageMimeType(file.type);
      setUploadedImage(URL.createObjectURL(file));
    }
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setVideoUrl(null);
    setSources([]);
    setEnhancedPromptDisplay('');
    
    try {
      // Step 1: Enhance Prompt
      setStatus('Searching & Styling Prompt...');
      const { enhancedPrompt, sources: foundSources } = await enhancePromptForVideo(prompt, style);
      setSources(foundSources);
      setEnhancedPromptDisplay(enhancedPrompt);

      // Step 2: Generate Video
      setStatus(`Generating ${style} Video (Veo)... This may take a moment.`);
      const url = await generateVideo(enhancedPrompt, uploadedImageBase64, uploadedImageMimeType, config);
      setVideoUrl(url);
      setStatus('');
    } catch (e: any) {
      console.error(e);
      setStatus(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-goo-surface/50 backdrop-blur-lg rounded-3xl border border-goo-primary/20 shadow-2xl">
      <h2 className="text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-goo-primary to-goo-secondary">
        Veo Voxel Studio
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
        {/* Controls */}
        <div className="space-y-4">
          <div>
            <label className="block text-gray-400 text-sm mb-2">Visual Style</label>
            <div className="flex space-x-2">
              {[VideoStyle.ROBLOX, VideoStyle.MINECRAFT].map((s) => (
                <button
                  key={s}
                  onClick={() => setStyle(s)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    style === s 
                      ? 'bg-goo-primary text-black shadow-[0_0_15px_rgba(0,255,157,0.5)]' 
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-gray-400 text-sm mb-2">Aspect Ratio</label>
            <select 
              value={config.aspectRatio}
              onChange={(e) => setConfig({ ...config, aspectRatio: e.target.value as any })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 focus:border-goo-primary outline-none text-white"
            >
              <option value="16:9">Landscape (16:9)</option>
              <option value="9:16">Portrait (9:16)</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-400 text-sm mb-2">Starting Image (Optional)</label>
            <div className="flex items-center space-x-4">
              <label className="cursor-pointer bg-gray-800 hover:bg-gray-700 text-white py-2 px-4 rounded-xl border border-dashed border-gray-600 transition-colors">
                <span>Upload File</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              {uploadedImage && (
                <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-goo-primary">
                  <img src={uploadedImage} alt="Start" className="object-cover w-full h-full" />
                  <button 
                    onClick={() => { 
                      setUploadedImage(null); 
                      setUploadedImageBase64(null); 
                      setUploadedImageMimeType(null);
                    }}
                    className="absolute top-0 right-0 bg-red-500 text-white text-xs p-0.5"
                  >
                    X
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Prompt Input */}
        <div className="flex flex-col">
          <label className="block text-gray-400 text-sm mb-2">What do you want to see?</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`Describe your ${style.toLowerCase()} scene... e.g., "A zombie chasing a chicken in a village"`}
            className="flex-1 w-full bg-gray-900/80 border border-gray-700 rounded-xl p-4 focus:border-goo-secondary focus:ring-1 focus:ring-goo-secondary outline-none resize-none text-white placeholder-gray-600"
          />
        </div>
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading || !prompt}
        className={`w-full py-4 rounded-2xl font-bold text-lg tracking-wide transition-all duration-300 ${
          loading || !prompt
            ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-goo-primary to-goo-secondary text-white hover:shadow-[0_0_30px_rgba(157,0,255,0.4)] hover:scale-[1.01]'
        }`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
             <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
             {status}
          </span>
        ) : (
          'Generate Video'
        )}
      </button>

      {/* Output Section */}
      {(videoUrl || enhancedPromptDisplay) && (
        <div className="mt-8 space-y-6 animate-fade-in">
          
          {enhancedPromptDisplay && (
            <div className="bg-gray-900/50 p-4 rounded-xl border-l-4 border-goo-secondary">
              <h4 className="text-xs font-bold text-goo-secondary uppercase tracking-wider mb-1">AI Enhanced Prompt</h4>
              <p className="text-sm text-gray-300 italic">"{enhancedPromptDisplay}"</p>
            </div>
          )}

          {sources.length > 0 && (
             <div className="bg-gray-900/50 p-4 rounded-xl border-l-4 border-blue-500">
              <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">Search Grounding Sources</h4>
              <ul className="space-y-1">
                {sources.map((s, i) => (
                  <li key={i}>
                    <a href={s.uri} target="_blank" rel="noreferrer" className="text-sm text-blue-300 hover:underline truncate block">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
             </div>
          )}

          {videoUrl && (
            <div className="relative rounded-2xl overflow-hidden border-2 border-goo-surface shadow-2xl bg-black">
               <video 
                 src={videoUrl} 
                 controls 
                 autoPlay 
                 loop 
                 className="w-full h-auto max-h-[600px] object-contain mx-auto"
               />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoCreator;