import { useState } from 'react';
import { Plus, FolderOpen, Trash2, ChevronRight } from 'lucide-react';
import { Project } from '../types';
import { createProject, deleteProject } from '../storage';

interface Props {
  projects: Project[];
  onRefresh: () => void;
  onOpen: (id: string) => void;
}

export default function HomePage({ projects, onRefresh, onOpen }: Props) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) { setError('Give your project a name first.'); return; }
    createProject(trimmed);
    setName('');
    setError('');
    onRefresh();
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Delete this project? This cannot be undone.')) {
      deleteProject(id);
      onRefresh();
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-[#020617] text-white flex flex-col items-center relative font-sans">
      {/* Background blobs */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 w-full max-w-2xl flex flex-col h-full px-6 py-10">
        {/* Header */}
        <div className="mb-8 text-center flex-shrink-0">
          <h1 className="text-4xl font-bold tracking-tight text-white">OFC Slide</h1>
          <p className="mt-2 text-white/40 text-sm tracking-widest uppercase">Your presentation projects</p>
        </div>

        {/* Create new project */}
        <div className="mb-6 flex gap-3 flex-shrink-0">
          <div className="flex-1 flex flex-col gap-1">
            <input
              type="text"
              placeholder="Project name..."
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/60 transition"
            />
            {error && <span className="text-red-400 text-xs pl-1">{error}</span>}
          </div>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-all duration-200 hover:scale-105"
          >
            <Plus size={18} /> Create
          </button>
        </div>

        {/* Project list — scrollable within remaining space */}
        <div className="flex-1 overflow-y-auto pr-1">
          {projects.length === 0 ? (
            <div className="text-center text-white/20 text-sm mt-20">
              No projects yet. Create one above.
            </div>
          ) : (
            <ul className="flex flex-col gap-3 pb-4">
              {projects.map((p) => (
                <li
                  key={p.id}
                  onClick={() => onOpen(p.id)}
                  className="flex items-center justify-between px-5 py-4 rounded-xl bg-white/5 border border-white/10 hover:border-blue-500/40 hover:bg-white/10 cursor-pointer transition-all duration-200 group"
                >
                  <div className="flex items-center gap-3">
                    <FolderOpen size={20} className="text-blue-400" />
                    <div>
                      <p className="font-medium text-white">{p.name}</p>
                      <p className="text-xs text-white/30">{p.slides.length} slide{p.slides.length !== 1 ? 's' : ''} · {new Date(p.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleDelete(e, p.id)}
                      className="p-2 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-400/10 transition"
                    >
                      <Trash2 size={16} />
                    </button>
                    <ChevronRight size={18} className="text-white/20 group-hover:text-white/60 transition" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="absolute bottom-4 right-8 text-[10px] font-mono text-white/10 tracking-widest uppercase">
        OFC Slide // 2026
      </div>
    </div>
  );
}
