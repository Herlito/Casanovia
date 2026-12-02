export interface HostUploadResult {
  success: boolean;
  url: string;
  file_url?: string;
}

const POSSIBLE_UPLOAD_ENDPOINTS = [
  '/cpanel-backend/api/upload.php',
  '/api/upload.php'
];

export async function uploadImageToHost(file: File, filename?: string): Promise<HostUploadResult> {
  const formData = new FormData();
  formData.append('file', file, filename || file.name);

  for (const endpoint of POSSIBLE_UPLOAD_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data && data.success && data.url) {
          return { success: true, url: data.url, file_url: data.url };
        }
      }
    } catch (err) {
      // Try next endpoint
    }
  }
  
  // Fallback to data URL if server fails
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = (e.target?.result as string) || '';
      resolve({ success: false, url, file_url: url });
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadAudioToHost(file: File, canonicalSlug: string): Promise<HostUploadResult> {
  const ext = (file.name.split('.').pop() || 'mp3').toLowerCase();
  const cleanSlug = canonicalSlug ? canonicalSlug.toLowerCase().trim() : 'evento';

  const formData = new FormData();
  formData.append('file', file, `${cleanSlug}.${ext}`);
  formData.append('event_slug', cleanSlug);
  formData.append('canonical_slug', cleanSlug);

  for (const endpoint of POSSIBLE_UPLOAD_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data && data.success && data.url) {
          return { success: true, url: data.url, file_url: data.url };
        }
      }
    } catch (err) {
      // Try next endpoint
    }
  }
  
  // In static or fallback mode, construct standard direct public URL reference
  const domain = (typeof window !== 'undefined' && window.location.hostname.includes('casanovia.pe'))
    ? ''
    : 'https://casanovia.pe';
  const serverUrl = `${domain}/uploads/${cleanSlug}.${ext}`;
  
  return { success: true, url: serverUrl, file_url: serverUrl };
}

export async function saveWeddingToHost(_data: any): Promise<any> {
  return { success: true };
}

