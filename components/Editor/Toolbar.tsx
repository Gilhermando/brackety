import React, { useState } from 'react';
import { Square, Type, Wand2, X } from 'lucide-react';

interface ToolbarProps {
  onAddNode: (type: 'rect' | 'text') => void;
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({ onAddNode, onGenerate, isGenerating }) => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [prompt, setPrompt] = useState('');

  const handleGenerateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    onGenerate(prompt);
    setShowPrompt(false);
    setPrompt('');
  };

  return (
    <div className="absolute left-6 top-6 flex flex-col gap-3 z-30">
      <div className="bg-brackety-panel border border-neutral-800 rounded-xl p-2 shadow-xl flex flex-col gap-2 w-12 items-center">
        <button 
            onClick={() => onAddNode('rect')}
            className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors group relative"
            title="Add Node"
        >
            <Square size={20} />
            <span className="absolute left-10 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none">Add Box</span>
        </button>
        <button 
            onClick={() => onAddNode('text')}
            className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors group relative"
            title="Add Text"
        >
            <Type size={20} />
             <span className="absolute left-10 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none">Add Text</span>
        </button>
        <div className="h-px w-6 bg-neutral-800"></div>
        <button 
            onClick={() => setShowPrompt(!showPrompt)}
            className={`p-2 rounded-lg transition-colors group relative ${showPrompt ? 'bg-brackety-red text-white' : 'text-brackety-red hover:bg-neutral-800'}`}
            title="AI Generation"
        >
            <Wand2 size={20} className={isGenerating ? "animate-pulse" : ""} />
             <span className="absolute left-10 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none">AI Magic</span>
        </button>
      </div>

      {showPrompt && (
        <div className="bg-brackety-panel border border-neutral-800 rounded-xl p-4 w-72 shadow-2xl animate-in fade-in slide-in-from-left-4 duration-200">
           <div className="flex justify-between items-center mb-2">
               <h3 className="text-sm font-bold text-white">Generate Bracket</h3>
               <button onClick={() => setShowPrompt(false)} className="text-neutral-500 hover:text-white"><X size={14} /></button>
           </div>
           <p className="text-xs text-neutral-400 mb-3">Describe your tournament structure (e.g. "8 team NBA playoffs", "Simple family tree").</p>
           <form onSubmit={handleGenerateSubmit}>
               <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full h-24 bg-black border border-neutral-700 rounded-lg p-2 text-sm text-white focus:border-brackety-red outline-none resize-none mb-3"
                  placeholder="Enter prompt..."
                  autoFocus
               />
               <button 
                  disabled={isGenerating || !prompt.trim()}
                  className="w-full py-2 bg-white text-black font-bold text-sm rounded hover:bg-neutral-200 disabled:opacity-50"
               >
                   {isGenerating ? 'Dreaming...' : 'Generate'}
               </button>
           </form>
        </div>
      )}
    </div>
  );
};
