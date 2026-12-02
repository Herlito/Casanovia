export function normalizeImageUrl(url: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('data:image/') || trimmed.startsWith('blob:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/uploads/')) {
    return `https://www.casanovia.pe${trimmed}`;
  }
  if (trimmed.startsWith('uploads/')) {
    return `https://www.casanovia.pe/${trimmed}`;
  }
  if (trimmed.startsWith('/assets/')) {
    return `https://www.casanovia.pe${trimmed}`;
  }
  if (trimmed.startsWith('assets/')) {
    return `https://www.casanovia.pe/${trimmed}`;
  }
  if (trimmed.startsWith('/')) {
    return `https://www.casanovia.pe${trimmed}`;
  }
  return `https://www.casanovia.pe/uploads/${trimmed}`;
}

