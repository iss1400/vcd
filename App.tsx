
import React, { useState, useRef } from 'react';
import { FileUploader } from './components/FileUploader';
import { ResultsDisplay } from './components/ResultsDisplay';
import { Spinner } from './components/Spinner';
import { useVideoProcessor } from './hooks/useVideoProcessor';
import type { CutFrame } from './types';

const App: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [threshold, setThreshold] = useState<number>(30);
  const { cutFrames, progress, isProcessing, processVideo } = useVideoProcessor();
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleFileChange = (file: File) => {
    setVideoFile(file);
  };

  const handleProcessClick = () => {
    if (videoFile) {
      processVideo(videoFile, threshold);
    }
  };

  const handleThumbnailClick = (frame: CutFrame) => {
    if (videoRef.current) {
      videoRef.current.currentTime = frame.timestamp;
      videoRef.current.play();
    }
  };
  
  const videoSrc = videoFile ? URL.createObjectURL(videoFile) : '';

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
            Video Cut Detector
          </h1>
          <p className="mt-4 text-lg text-gray-400">
            Automatically find scene changes in your videos.
          </p>
        </header>

        <div className="max-w-4xl mx-auto bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-8">
          {!isProcessing && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              <div className="flex flex-col space-y-6">
                <FileUploader onFileSelected={handleFileChange} />
                {videoFile && (
                   <div className="space-y-4">
                    <label htmlFor="threshold" className="block font-medium text-gray-300">
                      Detection Sensitivity (Threshold: {threshold})
                    </label>
                    <p className="text-sm text-gray-500">Lower values detect more subtle changes. Higher values detect more abrupt cuts.</p>
                    <input
                      id="threshold"
                      type="range"
                      min="5"
                      max="100"
                      value={threshold}
                      onChange={(e) => setThreshold(Number(e.target.value))}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                )}
                 <button
                  onClick={handleProcessClick}
                  disabled={!videoFile || isProcessing}
                  className="w-full py-3 px-6 text-lg font-semibold rounded-lg text-white transition-all duration-300 ease-in-out bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-4 focus:ring-indigo-500/50"
                >
                  Analyze Video
                </button>
              </div>

               <div className="w-full">
                {videoFile && (
                  <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden ring-2 ring-gray-700">
                    <video ref={videoRef} src={videoSrc} controls className="w-full h-full object-contain" />
                  </div>
                )}
               </div>
            </div>
          )}

          {isProcessing && (
            <div className="flex flex-col items-center justify-center space-y-6 p-10">
              <Spinner />
              <p className="text-xl font-medium text-gray-300">Analyzing video, please wait...</p>
              <div className="w-full bg-gray-700 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-purple-400 to-indigo-600 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-lg text-indigo-400">{Math.round(progress)}% Complete</p>
            </div>
          )}

          {!isProcessing && cutFrames.length > 0 && (
            <div className="mt-12">
               <h2 className="text-2xl font-bold mb-6 text-center text-gray-200">Detected Cuts</h2>
               <ResultsDisplay frames={cutFrames} onThumbnailClick={handleThumbnailClick} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
