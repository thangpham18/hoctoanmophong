export interface ScannedFileItem {
  id: string;
  file: File;
  name: string;
  relativePath: string; // e.g. "Toán Lớp 5/Chuyên Đề 1/Bai_tap.pdf"
  folderPath: string;   // e.g. "Toán Lớp 5/Chuyên Đề 1"
  size: number;
  sizeFormatted: string;
  fileType: 'pdf' | 'docx' | 'image' | 'text' | 'other';
  mimeType: string;
  extension: string;
  lastModified: number;
  status: 'pending' | 'analyzing' | 'completed' | 'error';
  error?: string;
  previewUrl?: string;
}

export interface ScannedFolderSummary {
  rootFolderName: string;
  totalFiles: number;
  totalFolders: number;
  totalSizeBytes: number;
  totalSizeFormatted: string;
  countsByType: {
    pdf: number;
    docx: number;
    image: number;
    text: number;
    other: number;
  };
  subfolderList: string[];
}

export const SUPPORTED_MATH_EXTENSIONS = [
  'pdf',
  'docx',
  'doc',
  'png',
  'jpg',
  'jpeg',
  'webp',
  'bmp',
  'txt',
  'md',
  'rtf',
  'csv',
];

/**
 * Format bytes to readable size string
 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Detect file category based on extension and mimeType
 */
export function categorizeFile(file: File, filename?: string): 'pdf' | 'docx' | 'image' | 'text' | 'other' {
  const name = (filename || file.name).toLowerCase();
  const type = file.type?.toLowerCase() || '';

  if (name.endsWith('.pdf') || type === 'application/pdf') {
    return 'pdf';
  }
  if (
    name.endsWith('.docx') ||
    name.endsWith('.doc') ||
    type.includes('wordprocessingml') ||
    type.includes('msword')
  ) {
    return 'docx';
  }
  if (
    name.endsWith('.png') ||
    name.endsWith('.jpg') ||
    name.endsWith('.jpeg') ||
    name.endsWith('.webp') ||
    name.endsWith('.bmp') ||
    type.startsWith('image/')
  ) {
    return 'image';
  }
  if (
    name.endsWith('.txt') ||
    name.endsWith('.md') ||
    name.endsWith('.rtf') ||
    name.endsWith('.csv') ||
    type.startsWith('text/')
  ) {
    return 'text';
  }
  return 'other';
}

/**
 * Recursively read all entries from a FileSystemDirectoryEntry (HTML5 Drag and Drop API)
 */
async function readDirectoryEntriesRecursively(
  dirEntry: any,
  currentPath: string
): Promise<{ file: File; relativePath: string }[]> {
  const dirReader = dirEntry.createReader();
  const entries: any[] = [];

  // DirectoryReader.readEntries must be called repeatedly until it returns an empty array
  const readBatch = (): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      dirReader.readEntries(
        (results: any[]) => resolve(results),
        (error: any) => reject(error)
      );
    });
  };

  let batch: any[] = [];
  do {
    batch = await readBatch();
    entries.push(...batch);
  } while (batch.length > 0);

  const results: { file: File; relativePath: string }[] = [];

  for (const entry of entries) {
    const entryPath = currentPath ? `${currentPath}/${entry.name}` : entry.name;
    if (entry.isFile) {
      const file = await new Promise<File>((resolve, reject) => {
        entry.file(resolve, reject);
      });
      results.push({ file, relativePath: entryPath });
    } else if (entry.isDirectory) {
      const subResults = await readDirectoryEntriesRecursively(entry, entryPath);
      results.push(...subResults);
    }
  }

  return results;
}

/**
 * Scan dataTransfer items (Drop event) recursively extracting all files in folders and subfolders
 */
export async function scanDropItemsRecursively(
  dataTransfer: DataTransfer
): Promise<{ filesWithPaths: { file: File; relativePath: string }[]; rootName: string }> {
  const items = dataTransfer.items;
  const filesWithPaths: { file: File; relativePath: string }[] = [];
  let rootName = 'Thư_mục_kéo_thả';

  if (!items || items.length === 0) {
    // Fallback to dataTransfer.files
    const standardFiles = Array.from(dataTransfer.files || []);
    return {
      filesWithPaths: standardFiles.map((f) => ({
        file: f,
        relativePath: (f as any).webkitRelativePath || f.name,
      })),
      rootName: standardFiles.length > 0 ? 'Tài liệu kéo thả' : 'Thư mục',
    };
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.kind !== 'file') continue;

    // Use webkitGetAsEntry or getAsEntry
    const entry = item.webkitGetAsEntry ? item.webkitGetAsEntry() : (item as any).getAsEntry?.();

    if (entry) {
      if (entry.isFile) {
        const file = item.getAsFile();
        if (file) {
          filesWithPaths.push({ file, relativePath: file.name });
        }
      } else if (entry.isDirectory) {
        if (!rootName || rootName === 'Thư_mục_kéo_thả') {
          rootName = entry.name;
        }
        const subFiles = await readDirectoryEntriesRecursively(entry, entry.name);
        filesWithPaths.push(...subFiles);
      }
    } else {
      const file = item.getAsFile();
      if (file) {
        filesWithPaths.push({ file, relativePath: file.name });
      }
    }
  }

  return { filesWithPaths, rootName };
}

/**
 * Build clean structured ScannedFileItem array and summary from File list
 */
export function buildScannedFileList(
  rawList: { file: File; relativePath?: string }[],
  customRootName?: string
): { items: ScannedFileItem[]; summary: ScannedFolderSummary } {
  const items: ScannedFileItem[] = [];
  const folderSet = new Set<string>();
  let totalSizeBytes = 0;

  const countsByType = {
    pdf: 0,
    docx: 0,
    image: 0,
    text: 0,
    other: 0,
  };

  let detectedRoot = customRootName || '';

  rawList.forEach((entry, idx) => {
    const file = entry.file;
    const relPath = entry.relativePath || (file as any).webkitRelativePath || file.name;

    // Extract directory parts
    const pathParts = relPath.split('/').filter(Boolean);
    let folderPath = '';
    if (pathParts.length > 1) {
      folderPath = pathParts.slice(0, -1).join('/');
      if (!detectedRoot) {
        detectedRoot = pathParts[0];
      }
      folderSet.add(folderPath);
    } else {
      folderPath = 'Thư mục gốc';
    }

    const extMatch = file.name.match(/\.([^.]+)$/);
    const extension = extMatch ? extMatch[1].toLowerCase() : '';
    const fileType = categorizeFile(file, relPath);

    countsByType[fileType]++;
    totalSizeBytes += file.size;

    items.push({
      id: `scan_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
      file,
      name: file.name,
      relativePath: relPath,
      folderPath,
      size: file.size,
      sizeFormatted: formatBytes(file.size),
      fileType,
      mimeType: file.type || 'application/octet-stream',
      extension,
      lastModified: file.lastModified,
      status: 'pending',
    });
  });

  const summary: ScannedFolderSummary = {
    rootFolderName: detectedRoot || (items.length > 0 ? 'Thư mục tài liệu' : 'Chưa có thư mục'),
    totalFiles: items.length,
    totalFolders: folderSet.size,
    totalSizeBytes,
    totalSizeFormatted: formatBytes(totalSizeBytes),
    countsByType,
    subfolderList: Array.from(folderSet),
  };

  return { items, summary };
}
