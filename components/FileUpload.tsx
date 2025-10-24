
import React, { useState, useCallback, useRef } from 'react';
import { UploadIcon } from './Icons';

interface FileUploadProps {
  onFilesSelected: (files: FileList) => void;
  disabled: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, disabled }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent<HTMLDivElement>, over: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragOver(over);
    }
  }, [disabled]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (!disabled && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  }, [disabled, onFilesSelected]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
      e.target.value = ''; // Reset for re-uploading the same file
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const baseClasses = "relative block w-full border-2 border-dashed rounded-lg p-12 text-center transition-colors duration-300";
  const dragOverClasses = isDragOver ? "border-cyan-400 bg-slate-700/50" : "border-slate-600 hover:border-slate-500";
  const disabledClasses = disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer";

  return (
    <div
      className={`${baseClasses} ${dragOverClasses} ${disabledClasses}`}
      onDragEnter={(e) => handleDrag(e, true)}
      onDragLeave={(e) => handleDrag(e, false)}
      onDragOver={(e) => handleDrag(e, true)}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf"
        className="hidden"
        onChange={handleChange}
        disabled={disabled}
      />
      <div className="flex flex-col items-center">
        <UploadIcon className="mx-auto h-12 w-12 text-slate-400" />
        <span className="mt-2 block text-sm font-semibold text-slate-200">
          Drag & drop PDF files here
        </span>
        <span className="block text-xs text-slate-400">or click to browse</span>
      </div>
    </div>
  );
};

export default FileUpload;
