import React, { useState, useEffect, useRef } from 'react';
import { User, BracketData, Node, Edge, UserRole } from '../../types';
import { mockDb, mockAuth } from '../../services/mockBackend';
import { generateBracketLayout } from '../../services/geminiService';
import { Canvas } from './Canvas';
import { Toolbar } from './Toolbar';
import { Save, ArrowLeft, Share2, Loader2, Download, AlertTriangle } from 'lucide-react';

interface EditorProps {
  user: User;
  bracket: BracketData;
  onClose: () => void;
}

export const Editor: React.FC<EditorProps> = ({ user, bracket, onClose }) => {
  // Deep copy to avoid mutating prop directly until save
  const [data, setData] = useState<BracketData>(JSON.parse(JSON.stringify(bracket)));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [permissionModalOpen, setPermissionModalOpen] = useState(false);
  const [newUser, setNewUser] = useState('');
  
  const userRole = data.permissions[user.id] || UserRole.VIEWER;
  const canEdit = userRole === UserRole.OWNER || userRole === UserRole.ADMIN;

  // Auto-save simulation or manual save
  const handleSave = async () => {
    if (!canEdit) return;
    setSaving(true);
    await mockDb.saveBracket(data);
    setTimeout(() => setSaving(false), 500);
  };

  const handleUpdateNode = (updatedNode: Node) => {
    if (!canEdit) return;
    setData(prev => ({
      ...prev,
      nodes: prev.nodes.map(n => n.id === updatedNode.id ? updatedNode : n)
    }));
  };

  const handleAddNode = (type: 'rect' | 'text') => {
    if (!canEdit) return;
    const id = crypto.randomUUID();
    const newNode: Node = {
      id,
      type: type === 'rect' ? 'rect' : 'text',
      x: 100,
      y: 100,
      width: type === 'rect' ? 140 : 100,
      height: type === 'rect' ? 60 : 30,
      label: type === 'rect' ? 'Team Name' : 'Label',
      fill: type === 'rect' ? '#111111' : 'transparent',
      stroke: type === 'rect' ? '#ef4444' : 'transparent',
      color: '#ffffff'
    };
    setData(prev => ({ ...prev, nodes: [...prev.nodes, newNode] }));
    setSelectedId(id);
  };

  const handleAddEdge = (sourceId: string, targetId: string) => {
    if (!canEdit) return;
    // Prevent duplicates
    if (data.edges.some(e => e.source === sourceId && e.target === targetId)) return;
    
    const newEdge: Edge = {
      id: crypto.randomUUID(),
      source: sourceId,
      target: targetId,
      color: '#666666'
    };
    setData(prev => ({ ...prev, edges: [...prev.edges, newEdge] }));
  };

  const handleDelete = (id: string) => {
    if (!canEdit) return;
    setData(prev => ({
      ...prev,
      nodes: prev.nodes.filter(n => n.id !== id),
      edges: prev.edges.filter(e => e.source !== id && e.target !== id && e.id !== id)
    }));
    setSelectedId(null);
  };

  const handleGeminiGenerate = async (prompt: string) => {
    if (!canEdit) return;
    setGenerating(true);
    try {
      const generated = await generateBracketLayout(prompt);
      setData(prev => ({
        ...prev,
        nodes: generated.nodes,
        edges: generated.edges
      }));
    } catch (e) {
      alert("Failed to generate bracket. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleShare = async () => {
     if (userRole !== UserRole.OWNER) return;
     if(!newUser.trim()) return;
     
     // Simulate finding a user
     const allUsers = await mockAuth.getAllUsers();
     const targetUser = allUsers.find(u => u.username === newUser);
     
     if (targetUser) {
         setData(prev => ({
             ...prev,
             permissions: {
                 ...prev.permissions,
                 [targetUser.id]: UserRole.ADMIN // Default to Admin for simplicity in this demo
             }
         }));
         setNewUser('');
         // In real app, we'd save immediately
         alert(`User ${newUser} added as Admin`);
     } else {
         alert("User not found (in mock DB). Try 'demo' if you created it.");
     }
  };

  return (
    <div className="flex flex-col h-screen bg-black text-white overflow-hidden">
      {/* Top Bar */}
      <div className="h-16 border-b border-neutral-800 flex items-center justify-between px-6 bg-brackety-panel z-20">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-neutral-800 rounded-full text-neutral-400 hover:text-white transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
             <h2 className="font-bold text-lg leading-tight">{data.title}</h2>
             <div className="flex items-center gap-2 text-xs text-neutral-500 font-mono">
                <span>SESSION: {data.hash}</span>
                {!canEdit && <span className="text-yellow-500 flex items-center gap-1"><AlertTriangle size={10} /> Read Only</span>}
             </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
            {canEdit && (
                <button 
                    onClick={() => setPermissionModalOpen(!permissionModalOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm transition-colors"
                >
                    <Share2 size={16} />
                    Share
                </button>
            )}
            
             {canEdit && (
                <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-1.5 bg-brackety-red hover:bg-brackety-darkred text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    Save
                </button>
             )}
        </div>
      </div>

      {/* Share Modal (Simple Overlay) */}
      {permissionModalOpen && (
          <div className="absolute top-16 right-6 w-80 bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl z-50 p-4">
              <h3 className="font-semibold mb-3">Manage Access</h3>
              <div className="flex gap-2 mb-4">
                  <input 
                    value={newUser}
                    onChange={(e) => setNewUser(e.target.value)}
                    placeholder="Username to add..." 
                    className="flex-1 bg-black border border-neutral-700 rounded px-2 py-1 text-sm outline-none focus:border-red-500"
                  />
                  <button onClick={handleShare} className="bg-white text-black text-xs font-bold px-3 rounded hover:bg-neutral-200">Add</button>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                  {Object.entries(data.permissions).map(([uid, role]) => (
                      <div key={uid} className="flex justify-between items-center text-sm p-2 bg-black/50 rounded">
                          <span className="truncate w-24 opacity-70">{uid.substring(0,8)}...</span>
                          <span className={`text-xs px-2 py-0.5 rounded ${role === 'OWNER' ? 'bg-red-900 text-red-200' : 'bg-blue-900 text-blue-200'}`}>{role}</span>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* Workspace */}
      <div className="flex-1 flex relative">
        {/* Toolbar */}
        {canEdit && (
            <Toolbar 
                onAddNode={handleAddNode} 
                onGenerate={handleGeminiGenerate} 
                isGenerating={generating}
            />
        )}

        {/* Canvas */}
        <div className="flex-1 bg-black relative overflow-hidden cursor-crosshair">
          <Canvas
            nodes={data.nodes}
            edges={data.edges}
            selectedId={selectedId}
            readOnly={!canEdit}
            onSelect={setSelectedId}
            onNodesChange={(nodes) => setData(prev => ({...prev, nodes}))}
            onConnect={handleAddEdge}
            onDelete={handleDelete}
            onUpdateNode={handleUpdateNode}
          />
        </div>
        
        {/* Properties Panel (Right Sidebar) - Simple version embedded or floating could work, keeping it minimal */}
        {selectedId && canEdit && (
            <div className="w-64 bg-brackety-panel border-l border-neutral-800 p-4 flex flex-col gap-4 z-20">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Properties</h3>
                {(() => {
                    const node = data.nodes.find(n => n.id === selectedId);
                    if (!node) return null;
                    return (
                        <div className="space-y-4">
                             <div>
                                <label className="text-xs text-neutral-400 block mb-1">Label</label>
                                <input 
                                    value={node.label} 
                                    onChange={(e) => handleUpdateNode({...node, label: e.target.value})}
                                    className="w-full bg-black border border-neutral-700 rounded px-2 py-1 text-sm text-white focus:border-red-500 outline-none"
                                />
                             </div>
                             <div className="grid grid-cols-2 gap-2">
                                 <div>
                                    <label className="text-xs text-neutral-400 block mb-1">Fill</label>
                                    <input 
                                        type="color"
                                        value={node.fill} 
                                        onChange={(e) => handleUpdateNode({...node, fill: e.target.value})}
                                        className="w-full h-8 bg-transparent border-none cursor-pointer"
                                    />
                                 </div>
                                 <div>
                                    <label className="text-xs text-neutral-400 block mb-1">Text Color</label>
                                    <input 
                                        type="color"
                                        value={node.color} 
                                        onChange={(e) => handleUpdateNode({...node, color: e.target.value})}
                                        className="w-full h-8 bg-transparent border-none cursor-pointer"
                                    />
                                 </div>
                             </div>
                             <button 
                                onClick={() => handleDelete(node.id)}
                                className="w-full mt-4 py-2 bg-neutral-900 hover:bg-red-900/50 text-red-500 rounded border border-neutral-800 hover:border-red-900 transition-colors text-sm"
                             >
                                Delete Item
                             </button>
                        </div>
                    );
                })()}
            </div>
        )}
      </div>
    </div>
  );
};
