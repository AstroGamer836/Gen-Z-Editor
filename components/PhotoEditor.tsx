import React, { useState, useCallback } from 'react';
import { fileToBase64 } from '../utils/fileUtils';
import { editImage } from '../services/geminiService';
import Button from './common/Button';
import FileInput from './common/FileInput';
import Spinner from './common/Spinner';
import { IconSparkles } from './common/Icon';
import { EditImageResult } from '../types';


const PhotoEditor: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [result, setResult] = useState<EditImageResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if(file.size > 4 * 1024 * 1024) {
          setError('Image size should be less than 4MB.');
          return;
      }
      setImageFile(file);
      setOriginalImageUrl(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!prompt || !imageFile) {
      setError('Please provide an image and a text prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const imageBase64 = await fileToBase64(imageFile);
      const editResult = await editImage(prompt, imageBase64, imageFile.type);
      setResult(editResult);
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
          label="Upload Image"
          onFileChange={handleFileChange} 
          file={imageFile}
          accept="image/png, image/jpeg, image/webp"
        />
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the edits you want to make... e.g., 'add a birthday hat on the cat'"
          className="w-full h-24 p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 resize-none"
          disabled={isLoading}
        />
      </div>
      <Button 
        onClick={handleSubmit} 
        disabled={isLoading || !prompt || !imageFile}
        className="w-full md:w-1/2 mx-auto"
      >
        {isLoading ? (
          <>
            <Spinner /> Applying Edits...
          </>
        ) : (
          <>
            <IconSparkles /> Generate
          </>
        )}
      </Button>

      {error && <div className="text-center text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start mt-4">
        <div className="flex flex-col items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-400">Original</h3>
          <div className="w-full aspect-square bg-gray-700/50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-600">
            {originalImageUrl ? (
              <img src={originalImageUrl} alt="Original" className="w-full h-full object-contain" />
            ) : (
              <span className="text-gray-500">Upload an image to start</span>
            )}
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-400">Edited</h3>
          <div className="w-full aspect-square bg-gray-700/50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-600">
            {isLoading ? (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <Spinner />
                <span>Generating...</span>
              </div>
            ) : result?.imageBase64 ? (
              <img src={`data:image/png;base64,${result.imageBase64}`} alt="Edited" className="w-full h-full object-contain" />
            ) : (
              <span className="text-gray-500">Your edited image will appear here</span>
            )}
          </div>
           {result?.text && <p className="text-sm text-gray-300 mt-2 p-2 bg-gray-700 rounded-md">{result.text}</p>}
        </div>
      </div>
    </div>
  );
};

export default PhotoEditor;
