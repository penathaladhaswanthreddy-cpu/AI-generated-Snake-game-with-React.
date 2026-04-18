import React, { useState, useEffect, useRef } from "react";
import { MUSIC_TRACKS } from "../constants";

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = MUSIC_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log("SYS_ERR_AUDIO:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleNext = () => setCurrentTrackIndex((prev) => (prev + 1) % MUSIC_TRACKS.length);
  const handlePrevious = () => setCurrentTrackIndex((prev) => (prev - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
  const togglePlay = () => setIsPlaying((prev) => !prev);
  const onTrackEnded = () => handleNext();

  return (
    <div className="w-full max-w-sm bg-black jarring-border p-4 flex flex-col gap-4 relative overflow-hidden text-2xl group">
      <div className="scanlines"></div>
      
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onEnded={onTrackEnded}
        className="hidden"
      />

      <div className="flex justify-between items-end border-b-8 border-[#f0f] pb-2 z-20">
         <span className="text-[#f0f] font-mono font-bold text-xl">AUDIO_DEC</span>
         <span className={`text-xl uppercase tracking-widest ${isPlaying ? 'animate-pulse text-[#0ff]' : 'text-gray-500'}`}>
            {isPlaying ? "[ STREAM ]" : "[ _IDLE ]"}
         </span>
      </div>

      <div className="flex flex-col gap-2 z-20 bg-[#0ff]/10 border-2 border-[#0ff] p-3">
        <span className="text-[#f0f] uppercase tracking-widest text-xl mb-1">TRK // {currentTrackIndex + 1}</span>
        <p className="text-white uppercase truncate font-bold text-3xl mb-1">
          {currentTrack.title}
        </p>
        <p className="text-[#0ff] text-2xl uppercase tracking-widest truncate">
          SRC: {currentTrack.artist}
        </p>
      </div>

      <div className="flex justify-between items-center z-20 gap-3 mt-4 font-mono">
        <button
          onClick={handlePrevious}
          className="px-3 py-3 bg-black border-4 border-[#0ff] text-[#0ff] hover:bg-[#0ff] hover:text-black uppercase text-2xl transition-none"
        >
          [ &lt;&lt; ]
        </button>
        <button
          onClick={togglePlay}
          className="px-4 py-3 bg-[#f0f] text-black border-4 border-[#f0f] font-bold uppercase hover:bg-white hover:border-white transition-none w-full text-2xl"
        >
          {isPlaying ? "HALT" : "EXECUTE"}
        </button>
        <button
          onClick={handleNext}
          className="px-3 py-3 bg-black border-4 border-[#0ff] text-[#0ff] hover:bg-[#0ff] hover:text-black uppercase text-2xl transition-none"
        >
          [ &gt;&gt; ]
        </button>
      </div>

      <div className="z-20 flex flex-col gap-2 mt-4 bg-black border-4 border-gray-800 p-3">
        <div className="flex justify-between text-xl uppercase font-bold tracking-widest">
          <span className="text-[#f0f]">AMP_OUT</span>
          <span className="text-[#0ff]">{(volume * 100).toFixed(0)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-full h-4 bg-black border-2 border-[#0ff] appearance-none cursor-pointer accent-[#f0f] hover:accent-white"
        />
      </div>
    </div>
  );
}
