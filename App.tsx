
import React, { useState, useCallback } from 'react';
import { AspectRatio, Resolution, ImageData } from './types';
import { generateVideo } from './services/geminiService';
import { FilmIcon, UploadIcon, XCircleIcon, DownloadIcon, PlayIcon } from './components/icons';
import LoadingIndicator from './components/LoadingIndicator';

const App: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [image, setImage] = useState<ImageData | null>(null);
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.SixteenNine);
    const [resolution, setResolution] = useState<Resolution>(Resolution.HD1080p);
    const [enableSound, setEnableSound] = useState<boolean>(true);

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [progressMessage, setProgressMessage] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const base64 = event.target?.result as string;
                if (base64) {
                    const mimeType = base64.substring(base64.indexOf(':') + 1, base64.indexOf(';'));
                    const bytes = base64.split(',')[1];
                    setImage({ base64, mimeType, bytes });
                }
            };
            reader.readAsDataURL(file);
        }
    };
    
    const onProgress = useCallback((message: string) => {
        setProgressMessage(message);
    }, []);

    const handleGenerate = async () => {
        if (!prompt || isLoading) return;

        setIsLoading(true);
        setError(null);
        setVideoUrl(null);

        try {
            const videoBlob = await generateVideo(prompt, image, aspectRatio, onProgress);
            const url = URL.createObjectURL(videoBlob);
            setVideoUrl(url);
        } catch (err: any) {
            setError(err.message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
            setProgressMessage('');
        }
    };

    const resetState = () => {
      setPrompt('');
      setImage(null);
      setAspectRatio(AspectRatio.SixteenNine);
      setResolution(Resolution.HD1080p);
      setEnableSound(true);
      setError(null);
      setVideoUrl(null);
      setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-900 bg-gradient-to-br from-gray-900 via-gray-900 to-brand-purple/20 flex flex-col items-center p-4 sm:p-6 lg:p-8">
            <header className="w-full max-w-4xl text-center mb-8">
                <div className="flex items-center justify-center gap-4">
                    <FilmIcon className="w-12 h-12 text-brand-purple" />
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">VEO3 Video Generator</h1>
                </div>
                <p className="mt-2 text-lg text-gray-400">Bring your ideas to life with generative video AI.</p>
            </header>

            <main className="w-full max-w-2xl">
                {isLoading ? (
                    <LoadingIndicator progressMessage={progressMessage} />
                ) : videoUrl ? (
                    <div className="w-full bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-brand-purple/30 shadow-2xl flex flex-col items-center">
                        <h2 className="text-2xl font-bold mb-4 text-green-400">Generation Complete!</h2>
                        <video src={videoUrl} controls className="w-full rounded-lg mb-4 border-2 border-brand-purple"></video>
                        <div className="flex space-x-4">
                            <a href={videoUrl} download="veo-generated-video.mp4" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 transition-all transform hover:scale-105">
                                <DownloadIcon className="w-5 h-5 mr-2" />
                                Download Video
                            </a>
                             <button onClick={resetState} className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-gray-900 bg-gray-200 hover:bg-gray-300 transition-all transform hover:scale-105">
                                <PlayIcon className="w-5 h-5 mr-2" />
                                Create Another
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Prompt Input */}
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-brand-purple/30">
                            <label htmlFor="prompt" className="block text-lg font-medium text-gray-200 mb-2">1. Your Prompt</label>
                            <textarea id="prompt" rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)}
                                className="w-full bg-gray-900/70 border border-gray-600 rounded-lg p-3 text-gray-200 focus:ring-2 focus:ring-brand-pink focus:border-brand-pink transition"
                                placeholder="e.g., A neon hologram of a cat driving at top speed"
                            ></textarea>
                        </div>

                        {/* Image Uploader */}
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-brand-purple/30">
                            <label className="block text-lg font-medium text-gray-200 mb-2">2. Reference Image (Optional)</label>
                            {image ? (
                                <div className="relative group">
                                    <img src={image.base64} alt="Preview" className="w-full max-h-60 object-contain rounded-lg border-2 border-brand-blue" />
                                    <button onClick={() => setImage(null)} className="absolute top-2 right-2 p-1 bg-gray-800/80 rounded-full text-white hover:bg-red-500 opacity-50 group-hover:opacity-100 transition-opacity">
                                        <XCircleIcon className="w-6 h-6" />
                                    </button>
                                </div>
                            ) : (
                                <label htmlFor="image-upload" className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-900/50 hover:bg-gray-800/70 transition">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <UploadIcon className="w-10 h-10 mb-3 text-gray-400" />
                                        <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                    </div>
                                    <input id="image-upload" type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                </label>
                            )}
                        </div>

                        {/* Config Panel */}
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-brand-purple/30">
                            <h3 className="text-lg font-medium text-gray-200 mb-4">3. Configuration</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Aspect Ratio */}
                                <div>
                                    <label className="block text-base font-medium text-gray-300 mb-2">Aspect Ratio</label>
                                    <div className="flex space-x-2 rounded-lg bg-gray-900/70 p-1">
                                        {(Object.values(AspectRatio)).map(ratio => (
                                            <button key={ratio} onClick={() => setAspectRatio(ratio)}
                                                className={`w-full text-center px-4 py-2 rounded-md text-sm font-medium transition ${aspectRatio === ratio ? 'bg-brand-purple text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}>
                                                {ratio}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {/* Resolution */}
                                <div>
                                    <label className="block text-base font-medium text-gray-300 mb-2">Resolution (UI Only)</label>
                                    <div className="flex space-x-2 rounded-lg bg-gray-900/70 p-1">
                                         {(Object.values(Resolution)).map(res => (
                                            <button key={res} onClick={() => setResolution(res)}
                                                className={`w-full text-center px-4 py-2 rounded-md text-sm font-medium transition ${resolution === res ? 'bg-brand-purple text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}>
                                                {res}
                                            </button>
                                        ))}
                                    </div>
                                     <p className="text-xs text-gray-500 mt-1">Note: This is a UI placeholder; VEO API does not currently support resolution selection.</p>
                                </div>
                                 {/* Sound Toggle */}
                                <div className="md:col-span-2 flex items-center justify-between">
                                    <div>
                                      <label className="block text-base font-medium text-gray-300">Enable Sound (UI Only)</label>
                                       <p className="text-xs text-gray-500 mt-1">Note: This is a UI placeholder; VEO API does not currently support this option.</p>
                                    </div>
                                    <button onClick={() => setEnableSound(!enableSound)} type="button"
                                        className={`${enableSound ? 'bg-brand-blue' : 'bg-gray-600'} relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-pink focus:ring-offset-2 focus:ring-offset-gray-900`}
                                        role="switch" aria-checked={enableSound}>
                                        <span className={`${enableSound ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}></span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-center" role="alert">
                                <strong className="font-bold">Error: </strong>
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}

                        {/* Generate Button */}
                        <div className="pt-4">
                            <button onClick={handleGenerate} disabled={!prompt || isLoading}
                                className="w-full flex items-center justify-center text-xl font-bold p-4 rounded-lg text-white bg-gradient-to-r from-brand-pink to-brand-purple hover:from-brand-purple hover:to-brand-pink disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg shadow-brand-purple/20">
                                <PlayIcon className="w-7 h-7 mr-3" />
                                {isLoading ? 'Generating...' : 'Generate Video'}
                            </button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default App;
