
import * as pdfjsLib from 'https://mozilla.github.io/pdf.js/build/pdf.mjs';

// Set the workerSrc for pdf.js. This is crucial for it to work in a browser environment.
// Using a CDN is the most reliable way in this sandboxed environment.
// @ts-ignore
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://mozilla.github.io/pdf.js/build/pdf.worker.mjs`;

/**
 * Converts a PDF file into an array of base64 encoded image strings.
 * @param file The PDF file to convert.
 * @returns A promise that resolves to an array of base64 JPEG image strings.
 */
export const convertPdfToImages = async (file: File): Promise<string[]> => {
  const images: string[] = [];
  const fileReader = new FileReader();

  return new Promise((resolve, reject) => {
    fileReader.onload = async (event) => {
      if (!event.target?.result) {
        return reject(new Error("Failed to read file."));
      }

      try {
        const typedarray = new Uint8Array(event.target.result as ArrayBuffer);
        const pdf = await pdfjsLib.getDocument(typedarray).promise;

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 1.5 }); // Higher scale for better OCR quality
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          
          if(!context) {
             return reject(new Error("Could not create canvas context."));
          }

          canvas.height = viewport.height;
          canvas.width = viewport.width;

          await page.render({ canvasContext: context, viewport: viewport }).promise;
          
          // Convert canvas to base64 image (JPEG for smaller size)
          // The slice is to remove 'data:image/jpeg;base64,'
          const base64Image = canvas.toDataURL('image/jpeg').split(',')[1];
          images.push(base64Image);
        }
        resolve(images);
      } catch (error) {
        console.error("Error converting PDF to images:", error);
        reject(new Error("Could not parse the PDF file. It might be corrupted or protected."));
      }
    };

    fileReader.onerror = (error) => {
      reject(error);
    };

    fileReader.readAsArrayBuffer(file);
  });
};
