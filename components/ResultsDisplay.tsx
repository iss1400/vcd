
import React from 'react';
import type { CutFrame } from '../types';

interface ResultsDisplayProps {
  frames: CutFrame[];
  onThumbnailClick: (frame: CutFrame) => void;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ frames, onThumbnailClick }) => {
  const formatTimestamp = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {frames.map((frame) => (
        <div
          key={frame.timestamp}
          className="group relative cursor-pointer aspect-video bg-gray-700 rounded-lg overflow-hidden shadow-lg transition-transform transform hover:scale-105"
          onClick={() => onThumbnailClick(frame)}
        >
          <img src={frame.imageDataUrl} alt={`Cut at ${frame.timestamp}s`} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black bg-opacity-40 flex items-end p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <p className="text-white text-xs font-semibold">{formatTimestamp(frame.timestamp)}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
