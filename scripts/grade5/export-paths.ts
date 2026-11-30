import {randomUUID} from 'node:crypto';
import path from 'node:path';

export const deliveryFolder = path.resolve('grade5-delivery');

export function createExportId() {
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z';
  return `${timestamp}_${randomUUID().slice(0, 8)}`;
}

export function exportFolder(id?: string) {
  if (!id) return deliveryFolder;
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(id)) {
    throw new Error('GRADE5_EXPORT_ID must contain 1–64 letters, digits, underscores or hyphens, starting with a letter or digit.');
  }
  return path.join(deliveryFolder, 'exports', id);
}

export function videoName(base: string, id?: string) {
  return `${base}${id ? `_${id}` : ''}.mp4`;
}
