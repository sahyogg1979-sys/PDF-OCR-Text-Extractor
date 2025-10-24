
import React, { useState } from 'react';
import { ExtractionResult } from '../types';
import { CopyIcon, CheckIcon, DownloadIcon, JsonIcon, TxtIcon } from './Icons';

interface TextViewerProps {
  results: ExtractionResult[];
  isLoading: boolean;
}

const ActionButton: React.FC<{ onClick: () => void; children: React.ReactNode; title: string }> = ({ onClick, children, title }) => (
  <button
    onClick={onClick}
    title={title}
    className="flex items-center gap-2 text-xs bg-slate-600/50 text-slate-300 px-3 py-1 rounded-md hover:bg-slate-600 hover:text-white transition-all"
  >
    {children}
  </button>
);

const ResultItem: React.FC<{ result: ExtractionResult }> = ({ result }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(result.text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownload = (format: 'txt' | 'json') => {
    const blob = format === 'txt'
      ? new Blob([result.text], { type: 'text/plain' })
      : new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.fileName.replace(/\.pdf$/i, '')}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <details open className="bg-slate-700/30 rounded-lg overflow-hidden">
      <summary className="font-semibold text-slate-200 p-4 cursor-pointer hover:bg-slate-700/50 transition-colors list-none flex items-center justify-between">
        <span className="truncate" title={result.fileName}>{result.fileName}</span>
        <svg className="w-5 h-5 transition-transform duration-200 details-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
      </summary>
      <div className="border-t border-slate-700 p-4">
        <div className="flex items-center justify-end gap-3 mb-3">
          <ActionButton onClick={() => handleDownload('txt')} title="Download as .txt">
            <TxtIcon className="h-4 w-4"/> TXT
          </ActionButton>
          <ActionButton onClick={() => handleDownload('json')} title="Download as .json">
            <JsonIcon className="h-4 w-4"/> JSON
          </ActionButton>
          <ActionButton onClick={handleCopy} title="Copy to clipboard">
            {copied ? <CheckIcon className="h-4 w-4 text-green-400" /> : <CopyIcon className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy'}
          </ActionButton>
        </div>
        <textarea
          readOnly
          value={result.text}
          className="w-full h-80 bg-slate-900 text-slate-300 p-3 rounded-md border border-slate-600 focus:ring-2 focus:ring-cyan-500 focus:outline-none font-mono text-sm"
          placeholder="Extracted text will appear here..."
        />
      </div>
    </details>
  );
};

const TextViewer: React.FC<TextViewerProps> = ({ results, isLoading }) => {
  if (isLoading && results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 p-4">
        <svg className="animate-spin h-8 w-8 text-cyan-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="font-semibold">Extracting text...</p>
        <p className="text-sm">This may take a moment, please wait.</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 p-4 border-2 border-dashed border-slate-700 rounded-lg">
        <p className="font-semibold">No results yet</p>
        <p className="text-sm">Your extracted text will appear here after processing.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-h-[calc(100vh-14rem)] overflow-y-auto pr-2">
      {results.map((result) => (
        <ResultItem key={result.fileName} result={result} />
      ))}
    </div>
  );
};

export default TextViewer;
