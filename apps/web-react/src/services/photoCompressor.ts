// Compression photo terrain — Canvas API, jpeg 80%, max 1200px
// Réduit une photo de 5MP (~5MB) à ~200-300KB avant upload

export interface CompressedPhoto {
  dataUrl:       string;  // base64 jpeg
  base64:        string;  // sans le préfixe data:...
  originalSizeKb: number;
  compressedSizeKb: number;
  width:         number;
  height:        number;
}

export async function compressPhoto(
  source: File | string,  // File depuis input, ou dataUrl existant
  maxWidth  = 1200,
  quality   = 0.8,
): Promise<CompressedPhoto> {
  const dataUrl = source instanceof File ? await fileToDataUrl(source) : source;
  const originalSizeKb = Math.round((dataUrl.length * 0.75) / 1024);

  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const { width, height } = scaleDimensions(img.width, img.height, maxWidth);

      const canvas = document.createElement('canvas');
      canvas.width  = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas non disponible'));

      ctx.drawImage(img, 0, 0, width, height);

      const compressed = canvas.toDataURL('image/jpeg', quality);
      const compressedSizeKb = Math.round((compressed.length * 0.75) / 1024);

      resolve({
        dataUrl: compressed,
        base64:  compressed.split(',')[1],
        originalSizeKb,
        compressedSizeKb,
        width,
        height,
      });
    };

    img.onerror = () => reject(new Error('Impossible de charger l\'image'));
    img.src = dataUrl;
  });
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = e => resolve(e.target!.result as string);
    reader.onerror = () => reject(new Error('Lecture fichier échouée'));
    reader.readAsDataURL(file);
  });
}

function scaleDimensions(w: number, h: number, maxW: number): { width: number; height: number } {
  if (w <= maxW) return { width: w, height: h };
  const ratio = maxW / w;
  return { width: maxW, height: Math.round(h * ratio) };
}
