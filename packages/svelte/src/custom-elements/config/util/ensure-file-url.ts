import { pathToFileURL } from 'node:url';

export function ensureFileUrl(path: string): URL {
  let url: URL;
  try {
    url = new URL(path);
  } catch {
    url = pathToFileURL(path);
  }
  return url;
}
