/**
 * Komprimiert Bilder für effizienteren Upload
 * Besonders wichtig für Mobile-Fotos (oft 5-10 MB)
 */

export async function compressImage(file, options = {}) {
  const {
    maxWidth = 1920,
    maxHeight = 1920,
    quality = 0.85,
    format = 'image/jpeg'
  } = options;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        // Canvas erstellen
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Größe anpassen wenn nötig
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = width * ratio;
          height = height * ratio;
        }

        canvas.width = width;
        canvas.height = height;

        // Bild zeichnen
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Als Base64
        const base64 = canvas.toDataURL(format, quality).split(',')[1];
        
        // Preview URL
        const preview = canvas.toDataURL(format, quality);

        // Geschätzte Größe
        const sizeKB = Math.round((base64.length * 3) / 4 / 1024);

        resolve({
          base64,
          preview,
          width,
          height,
          sizeKB,
          originalSizeKB: Math.round(file.size / 1024),
          compressionRatio: Math.round((1 - (sizeKB / (file.size / 1024))) * 100)
        });
      };

      img.onerror = reject;
      img.src = e.target.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Prüft ob Bild zu groß ist für API
 */
export function validateImageSize(file) {
  const maxSize = 5 * 1024 * 1024; // 5 MB
  
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'Bild ist zu groß (max 5 MB)',
      sizeMB: (file.size / 1024 / 1024).toFixed(2)
    };
  }

  return { valid: true };
}