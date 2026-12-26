export function formatCardDate(dateValue) {
  if (!dateValue) return 'Recent';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return String(dateValue);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTableDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return String(dateValue);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatCompactNumber(value) {
  const num = Number(value) || 0;
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(num);
}

export function buildExcerpt(excerpt, content, maxLength = 130) {
  if (excerpt && excerpt.trim()) {
    return excerpt.trim();
  }
  if (!content) return '';
  const cleaned = content
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`>-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength).trim()}...`;
}

export function compressImageFileToDataUrl(file, maxWidth = 960, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('Fayl tanlanmadi'));
      return;
    }
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      reject(new Error('Faqat PNG, JPG yoki WEBP formatidagi rasm yuklang'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Rasmni o‘qishda xatolik yuz berdi'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Rasm fayli yaroqsiz'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const outputUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(outputUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
