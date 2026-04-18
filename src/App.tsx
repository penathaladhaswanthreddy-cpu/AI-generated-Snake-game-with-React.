import React from "react";
import SnakeGame from "./components/SnakeGame";
import MusicPlayer from "./components/MusicPlayer";

export default function App() {
  return (
    <div className="min-h-screen bg-black text-[#0ff] font-sans relative flex flex-col items-center py-10 px-4 screen-tear selection:bg-[#f0f] selection:text-black">
      <div className="static-noise"></div>
      
      <div className="z-20 w-full max-w-5xl flex flex-col lg:flex-row items-center lg:items-start justify-center gap-10">
        <div className="flex flex-col items-center lg:items-start mb-4 lg:mb-0 w-full lg:w-auto">
          
          <div className="mb-8 border-l-[12px] border-[#f0f] pl-4">
            <h1 
              className="text-6xl md:text-7xl font-mono tracking-widest uppercase text-white glitch-text mb-2 leading-tight" 
              data-text="GLITCH_RUN"
            >
              GLITCH_RUN
            </h1>
            <p className="text-[#0ff] text-2xl mt-2 uppercase tracking-widest bg-[#0ff]/10 inline-block px-3 py-1 border border-[#0ff]">
              <span className="text-[#f0f] font-bold">SYS_ERR:</span> MNMN_PROTOCOL_OVR
            </p>
          </div>
          
          <div className="w-full">
             <MusicPlayer />
          </div>
        </div>

        <div className="flex-grow flex justify-center w-full">
          <SnakeGame />
        </div>
      </div>
    </div>
  );
}
