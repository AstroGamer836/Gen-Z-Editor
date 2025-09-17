import React, { useState, useCallback, useEffect } from 'react';
import { fileToBase64 } from '../utils/fileUtils';
import { generateVideo } from '../services/geminiService';
import Button from './common/Button';
import FileInput from './common/FileInput';
import Spinner from './common/Spinner';
import { IconVideoPlus } from './common/Icon';

const loadingMessages = [
  "Warming up the AI director...",
  "Storyboarding your vision...",
  "Setting up the virtual cameras...",
  "Rendering the first few frames...",
  "Adding special effects...",
  "Composing the soundtrack...",
  "This is taking a bit longer than usual...",
  "Finalizing your masterpiece...",
];

const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>(loadingMessages[0]);
  const [error, setError] = useState<string | null>(null);

  // FIX: The type `NodeJS.Timeout` is not available in browser environments.
  // Refactored the `useEffect` hook to let TypeScript infer the interval timer type,
  // which resolves to `number` in the browser, and to improve the hook's structure.
  useEffect(() => {
    if (isLoading) {
      let messageIndex = 0;
      const interval = setInterval(() => {
        messageIndex = (messageIndex + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[messageIndex]);
      }, 5000); // Change message every 5 seconds
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if(file.size > 4 * 1024 * 1024) {
          setError('Image size should be less than 4MB.');
          return;
      }
      setImageFile(file);
      setError(null);
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!prompt) {
      setError('Please provide a text prompt to generate a video.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedVideoUrl(null);
    setLoadingMessage(loadingMessages[0]);

    try {
      let imageBase64: string | undefined;
      let mimeType: string | undefined;
      if (imageFile) {
        imageBase64 = await fileToBase64(imageFile);
        mimeType = imageFile.type;
      }
      const videoUrl = await generateVideo(prompt, imageBase64, mimeType);
      setGeneratedVideoUrl(videoUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, imageFile]);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FileInput 
          label="Upload Initial Image (Optional)"
          onFileChange={handleFileChange} 
          file={imageFile}
          accept="image/png, image/jpeg, image/webp"
        />
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the video you want to generate... e.g., 'a cinematic shot of a car driving through a neon-lit city'"
          className="w-full h-24 p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 resize-none"
          disabled={isLoading}
        />
      </div>
      <Button 
        onClick={handleSubmit} 
        disabled={isLoading || !prompt}
        className="w-full md:w-1/2 mx-auto"
      >
        {isLoading ? (
          <>
            <Spinner /> Generating Video...
          </>
        ) : (
          <>
            <IconVideoPlus /> Generate Video
          </>
        )}
      </Button>

      {error && <div className="text-center text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</div>}

      <div className="w-full aspect-video bg-gray-700/50 rounded-lg flex items-center justify-center mt-4 border border-gray-600">
        {isLoading ? (
          <div className="text-center text-gray-400 p-4">
            <Spinner size="lg" />
            <p className="mt-4 text-lg">{loadingMessage}</p>
            <p className="text-sm text-gray-500 mt-2">Video generation can take a few minutes. Please be patient.</p>
          </div>
        ) : generatedVideoUrl ? (
          <video src={generatedVideoUrl} controls autoPlay loop className="w-full h-full rounded-lg" />
        ) : (
          <span className="text-gray-500">Your generated video will appear here</span>
        )}
      </div>
    </div>
  );
};

export default VideoGenerator;