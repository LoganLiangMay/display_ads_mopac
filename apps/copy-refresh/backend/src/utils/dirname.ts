/**
 * ES Module __dirname equivalent
 * Use this in ES modules instead of __dirname
 */
import { fileURLToPath } from 'url';
import { dirname } from 'path';

export function getDirname(importMetaUrl: string): string {
  return dirname(fileURLToPath(importMetaUrl));
}
