export interface UploadResult {
  url: string;
  file_url?: string;
  success: boolean;
  name?: string;
  isCloudStorage?: boolean;
  dataUrl?: string;
}

export async function processAndOptimizeImage(file: File, ..._args: any[]): Promise<any> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = (e.target?.result as string) || '';
      const strObj = new String(dataUrl);
      (strObj as any).dataUrl = dataUrl;
      (strObj as any).url = dataUrl;
      resolve(strObj);
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadImageToCloudStorage(
  file: File,
  folderOrCategory?: string | ((msg: string) => void),
  onProgress?: (msg: string) => void
): Promise<UploadResult> {
  if (typeof folderOrCategory === 'function') {
    folderOrCategory('Procesando imagen...');
  } else if (onProgress) {
    onProgress('Procesando imagen...');
  }
  const dataUrl = (await processAndOptimizeImage(file))?.dataUrl || '';
  return {
    url: dataUrl,
    file_url: dataUrl,
    isCloudStorage: true,
    success: true,
    name: file.name,
    dataUrl
  };
}

export async function uploadQrToCloudStorage(
  file: File,
  onProgress?: (msg: string) => void
): Promise<UploadResult> {
  if (onProgress) onProgress('Optimizando imagen...');
  const dataUrl = await processAndOptimizeImage(file);
  return {
    url: dataUrl,
    file_url: dataUrl,
    success: true,
    name: file.name
  };
}

