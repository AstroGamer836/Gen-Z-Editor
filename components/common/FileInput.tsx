import React from 'react';
import { IconUpload } from './Icon';

interface FileInputProps {
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  file: File | null;
  label: string;
  accept?: string;
}

const FileInput: React.FC<FileInputProps> = ({ onFileChange, file, label, accept }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col justify-center items-center p-3 h-24 bg-gray-700 border-2 border-dashed border-gray-600 rounded-lg hover:border-indigo-500 transition duration-200">
      <input
        type="file"
        ref={fileInputRef}
        onChange={onFileChange}
        className="hidden"
        accept={accept}
      />
      <button
        onClick={handleClick}
        type="button"
        className="flex flex-col items-center text-gray-400 hover:text-white transition duration-200"
      >
        <IconUpload />
        <span className="mt-1 text-sm font-medium">{file ? file.name : label}</span>
      </button>
    </div>
  );
};

export default FileInput;
