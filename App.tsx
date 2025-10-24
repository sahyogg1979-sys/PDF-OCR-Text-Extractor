
import React, { useState, useCallback } from 'react';
import { AppFile, ExtractionResult } from './types';
import FileUpload from './components/FileUpload';
import TextViewer from './components/TextViewer';
import { convertPdfToImages } from './services/pdfService';
import { extractTextFromImage } from './services/geminiService';
import { DocumentIcon, TrashIcon, SparklesIcon } from './components/Icons';

export default function App() {
  const [appFiles, setAppFiles] = useState<AppFile[]>([]);
  const [results, setResults] = useState<ExtractionResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleFilesSelected = useCallback((files: FileList) => {
    const newFiles: AppFile[] = Array.from(files)
      .filter(file => file.type === 'application/pdf')
      .map(file => ({ id: `${file.name}-${file.lastModified}`, file }));
    
    setAppFiles(prevFiles => {
      const existingIds = new Set(prevFiles.map(f => f.id));
      const uniqueNewFiles = newFiles.filter(f => !existingIds.has(f.id));
      return [...prevFiles, ...uniqueNewFiles];
    });
    setResults([]);
    setError(null);
  }, []);

  const removeFile = (id: string) => {
    setAppFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleExtraction = async () => {
    if (appFiles.length === 0) {
      setError("Please select at least one PDF file.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults([]);
    
    const allResults: ExtractionResult[] = [];

    for (const appFile of appFiles) {
      try {
        setProgress(`Processing ${appFile.file.name}: Converting to images...`);
        const images = await convertPdfToImages(appFile.file);
        
        let extractedText = '';
        for (let i = 0; i < images.length; i++) {
          setProgress(`Processing ${appFile.file.name}: Extracting text from page ${i + 1}/${images.length}...`);
          const textFromPage = await extractTextFromImage(images[i]);
          extractedText += textFromPage + '\n\n';
        }

        allResults.push({
          fileName: appFile.file.name,
          text: extractedText.trim(),
        });
        setResults([...allResults]);

      } catch (err) {
        console.error(err);
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to process ${appFile.file.name}. ${errorMessage}`);
        // Stop on first error
        break;
      }
    }

    setIsLoading(false);
    setProgress('');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
            PDF OCR Text Extractor
          </h1>
          <p className="mt-2 text-lg text-slate-400">
            Upload PDFs to extract text in English and Indian languages with AI.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-lg">
            <h2 className="text-2xl font-bold mb-4 text-slate-100">1. Upload Files</h2>
            <FileUpload onFilesSelected={handleFilesSelected} disabled={isLoading} />
            
            {appFiles.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold text-slate-300 mb-3">Selected Files:</h3>
                <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
                  {appFiles.map(appFile => (
                    <li key={appFile.id} className="flex items-center justify-between bg-slate-700/50 p-3 rounded-lg">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <DocumentIcon className="h-6 w-6 text-cyan-400 flex-shrink-0" />
                        <span className="truncate text-slate-200" title={appFile.file.name}>{appFile.file.name}</span>
                      </div>
                      <button 
                        onClick={() => !isLoading && removeFile(appFile.id)} 
                        disabled={isLoading}
                        className="p-1 rounded-full hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        aria-label={`Remove ${appFile.file.name}`}
                      >
                        <TrashIcon className="h-5 w-5 text-red-400" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6">
              <button 
                onClick={handleExtraction}
                disabled={isLoading || appFiles.length === 0}
                className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all duration-300 ease-in-out transform hover:scale-105"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <SparklesIcon className="h-6 w-6" />
                    Extract Text
                  </>
                )}
              </button>
              {progress && <p className="text-center mt-4 text-sm text-cyan-300 animate-pulse">{progress}</p>}
              {error && <p className="text-center mt-4 text-sm text-red-400">{error}</p>}
            </div>
          </div>
          
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-lg">
             <h2 className="text-2xl font-bold mb-4 text-slate-100">2. View & Download</h2>
            <TextViewer results={results} isLoading={isLoading} />
          </div>
        </main>
      </div>
    </div>
  );
}
