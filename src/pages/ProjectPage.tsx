import { useRef, useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { Project, Slide } from '../types';
import { updateProject } from '../storage';
import ThreeDImageCarousel from '../components/ThreeDImageCarousel';

interface Props {
  project: Project;
  onBack: () => void;
  onUpdate: (p: Project) => void;
}

export default function ProjectPage({ project, onBack, onUpdate }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showThumbs, setShowThumbs] = useState(false);

  const persist = (slides: Slide[]) => {
    const updated = { ...project, slides };
    updateProject(updated);
    onUpdate(updated);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const newSlides: Slide[] = [];

    let loaded = 0;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        newSlides.push({
          id: Date.now() + Math.random(),
          src: reader.result as string,
          href: '#',
          type: file.type.startsWith('video') ? 'video' : 'image',
        });
        loaded++;
        if (loaded === files.length) {
          persist([...project.slides, ...newSlides]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleDelete = (id: number) => {
    persist(project.slides.filter((s) => s.id !== id));
  };

  return (
    <div className="h-screen overflow-hidden bg-[#020617] text-white flex flex-col relative font-sans">
      {/* Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full" />
      </div>

      {/* Top bar */}
      <div className="relative z-20 flex-shrink-0 flex items-center justify-between px-6 pt-5 pb-2">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-white/50 hover:text-white transition text-sm"
        >
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="text-white font-semibold tracking-wide">{project.name}</h2>
        <button
          onClick={() => setShowThumbs((v) => !v)}
          className="text-xs text-white/30 hover:text-white/70 transition"
        >
          {showThumbs ? 'Hide slides' : 'Manage slides'}
        </button>
      </div>

      {/* Carousel — fills remaining space */}
      <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center w-full px-4">
        {project.slides.length === 0 ? (
          <div className="text-white/20 text-sm text-center">
            No slides yet. Add some below.
          </div>
        ) : (
          <ThreeDImageCarousel
            slides={project.slides}
            itemCount={3}
            autoplay={true}
            delay={4}
            className="w-full h-full"
          />
        )}
      </div>

      {/* Slide thumbnails / delete panel */}
      {showThumbs && project.slides.length > 0 && (
        <div className="relative z-20 flex-shrink-0 px-6 pb-2">
          <div className="flex gap-3 overflow-x-auto pb-1">
            {project.slides.map((slide) => (
              <div key={slide.id} className="relative flex-shrink-0 w-24 h-16 rounded-lg overflow-hidden border border-white/10 group">
                {slide.type === 'video' ? (
                  <video src={slide.src} className="w-full h-full object-cover" muted />
                ) : (
                  <img src={slide.src} className="w-full h-full object-cover" alt="" />
                )}
                <button
                  onClick={() => handleDelete(slide.id)}
                  className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition text-red-400"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom bar */}
      <div className="relative z-20 flex-shrink-0 flex items-center justify-center py-5">
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={handleUpload}
        />
        <button
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-blue-500/40 border border-white/20 backdrop-blur-md text-white text-sm font-medium transition-all duration-300 hover:scale-105"
        >
          <Plus size={18} /> Add Slide
        </button>
      </div>

      <div className="absolute bottom-4 right-8 text-[10px] font-mono text-white/10 tracking-widest uppercase">
        OFC Slide // 2026
      </div>
    </div>
  );
}
