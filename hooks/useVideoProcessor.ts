
import { useState, useCallback } from 'react';
import type { CutFrame } from '../types';

const DOWNSCALE_WIDTH = 128;
const FRAME_STEP_SECONDS = 0.1; // Process ~10 frames per second

export const useVideoProcessor = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [cutFrames, setCutFrames] = useState<CutFrame[]>([]);

  const calculateDifference = (data1: Uint8ClampedArray, data2: Uint8ClampedArray): number => {
    let diff = 0;
    // Compare grayscale values for simplicity and performance
    for (let i = 0; i < data1.length; i += 4) {
      const gray1 = data1[i] * 0.299 + data1[i + 1] * 0.587 + data1[i + 2] * 0.114;
      const gray2 = data2[i] * 0.299 + data2[i + 1] * 0.587 + data2[i + 2] * 0.114;
      diff += Math.abs(gray1 - gray2);
    }
    return diff / (data1.length / 4); // Average difference per pixel
  };

  const processVideo = useCallback(async (videoFile: File, threshold: number) => {
    setIsProcessing(true);
    setProgress(0);
    setCutFrames([]);

    const video = document.createElement('video');
    video.muted = true;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    if (!ctx) {
        console.error("Could not get canvas context");
        setIsProcessing(false);
        return;
    }

    video.src = URL.createObjectURL(videoFile);

    await new Promise<void>(resolve => {
        video.onloadedmetadata = () => {
            const aspectRatio = video.videoWidth / video.videoHeight;
            canvas.width = DOWNSCALE_WIDTH;
            canvas.height = DOWNSCALE_WIDTH / aspectRatio;
            resolve();
        };
    });

    let previousFrameData: Uint8ClampedArray | null = null;
    let currentTime = 0;

    const processFrame = async () => {
        if (currentTime >= video.duration) {
            setProgress(100);
            setIsProcessing(false);
            URL.revokeObjectURL(video.src);
            return;
        }

        video.currentTime = currentTime;
        await new Promise<void>(resolve => video.onseeked = () => resolve());
        
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const currentFrameData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

        if (previousFrameData) {
            const diff = calculateDifference(currentFrameData, previousFrameData);
            if (diff > threshold) {
                // To get a higher quality thumbnail, we draw on a larger canvas
                const thumbnailCanvas = document.createElement('canvas');
                thumbnailCanvas.width = video.videoWidth / 4;
                thumbnailCanvas.height = video.videoHeight / 4;
                const thumbnailCtx = thumbnailCanvas.getContext('2d');
                if(thumbnailCtx) {
                    thumbnailCtx.drawImage(video, 0, 0, thumbnailCanvas.width, thumbnailCanvas.height);
                    const imageDataUrl = thumbnailCanvas.toDataURL('image/jpeg', 0.8);
                    setCutFrames(prev => [...prev, { timestamp: currentTime, imageDataUrl }]);
                }
            }
        }

        previousFrameData = currentFrameData;
        currentTime += FRAME_STEP_SECONDS;
        setProgress((currentTime / video.duration) * 100);

        // Use requestAnimationFrame for non-blocking loop
        requestAnimationFrame(processFrame);
    };

    requestAnimationFrame(processFrame);

  }, []);

  return { isProcessing, progress, cutFrames, processVideo };
};
