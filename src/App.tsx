import React from 'react';
import ThreeDImageCarousel from './components/ThreeDImageCarousel';

function App() {
  const slides = [
    {
      id: 1,
      src: '/images/code2.jpeg',
      href: '#',
      type: 'image' as const
    },
    {
      id: 2,
      src: '/images/code1.mp4',
      href: '#',
      type: 'video' as const
    },
    {
      id: 3,
      src: '/images/code.png',
      href: '#',
      type: 'image' as const
    }
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-white overflow-hidden flex flex-col items-center justify-center relative font-sans">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
      </div>

      {/* Carousel Only */}
      <div className="relative z-10 w-full h-screen flex items-center justify-center px-4">
        <ThreeDImageCarousel 
          slides={slides} 
          itemCount={3} 
          autoplay={true} 
          delay={4}
          className="w-full h-full"
        />
      </div>

      {/* Minimalistic Signature */}
      <div className="absolute bottom-10 right-10 text-[10px] font-mono text-white/10 tracking-widest uppercase">
        Build with AI // 2026
      </div>
    </div>
  );
}

export default App;
