/**
 * Image compressor utility to safely compress scanned math worksheets and photos
 * down to optimal sizes (< 400KB) before sending to Gemini API or express server.
 * Prevents 413 Payload Too Large, gateway timeouts, and mobile network errors.
 */

export async function compressImageFile(
  file: File,
  maxDimension: number = 1600,
  quality: number = 0.82
): Promise<{ base64: string; mimeType: string; dataUrl: string }> {
  // If file is already small (< 300KB), return as is
  if (file.size <= 300 * 1024) {
    const dataUrl = await readFileAsDataURL(file);
    const mimeType = file.type || 'image/jpeg';
    const base64 = dataUrl.replace(/^data:[a-zA-Z0-9/+-]+;base64,/, '');
    return { base64, mimeType, dataUrl };
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;

      // Calculate new dimensions preserving aspect ratio
      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        // Fallback to raw file if canvas context fails
        readFileAsDataURL(file).then((rawUrl) => {
          resolve({
            base64: rawUrl.replace(/^data:[a-zA-Z0-9/+-]+;base64,/, ''),
            mimeType: file.type || 'image/jpeg',
            dataUrl: rawUrl,
          });
        });
        return;
      }

      // Fill white background (useful for PNG with transparency)
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      // Draw image
      ctx.drawImage(img, 0, 0, width, height);

      // Export as compressed JPEG
      const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
      const cleanBase64 = compressedDataUrl.replace(/^data:image\/jpeg;base64,/, '');

      resolve({
        base64: cleanBase64,
        mimeType: 'image/jpeg',
        dataUrl: compressedDataUrl,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      // Fallback to reading file directly
      readFileAsDataURL(file).then((rawUrl) => {
        resolve({
          base64: rawUrl.replace(/^data:[a-zA-Z0-9/+-]+;base64,/, ''),
          mimeType: file.type || 'image/jpeg',
          dataUrl: rawUrl,
        });
      });
    };

    img.src = objectUrl;
  });
}

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
