
import React, { useState, useEffect } from 'react';

const loadingMessages = [
    "Brewing pixels into motion...",
    "Choreographing digital actors...",
    "Rendering your masterpiece...",
    "This can take a few minutes, please be patient.",
    "Composing the digital symphony...",
    "Almost there, adding the final sparkle...",
    "The AI is deep in thought...",
];

interface LoadingIndicatorProps {
  progressMessage: string;
}

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ progressMessage }) => {
  const [dynamicMessage, setDynamicMessage] = useState(loadingMessages[0]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setDynamicMessage(prevMessage => {
        const currentIndex = loadingMessages.indexOf(prevMessage);
        const nextIndex = (currentIndex + 1) % loadingMessages.length;
        return loadingMessages[nextIndex];
      });
    }, 4000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="w-full max-w-2xl bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-brand-purple/30 shadow-2xl flex flex-col items-center text-center">
        <div className="relative h-24 w-24">
            <div className="absolute inset-0 border-4 border-gray-700 rounded-full"></div>
            <div className="absolute inset-0 border-t-4 border-brand-pink rounded-full animate-spinner-ease-spin"></div>
        </div>
        <h3 className="text-2xl font-bold mt-6 text-transparent bg-clip-text bg-gradient-to-r from-brand-pink to-brand-purple">Generating Your Video</h3>
        <p className="text-gray-300 mt-2">{dynamicMessage}</p>
        <div className="mt-4 w-full bg-gray-700 rounded-full h-2.5">
            <div className="bg-gradient-to-r from-brand-purple to-brand-pink h-2.5 rounded-full animate-pulse" style={{ width: '75%' }}></div>
        </div>
        <p className="text-sm text-gray-400 mt-3 font-mono">{progressMessage}</p>
    </div>
  );
};

export default LoadingIndicator;
