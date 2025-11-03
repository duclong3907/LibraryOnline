/**
 * Normalize image path to ensure it starts with / if it's a relative path
 */
export function normalizeImagePath(path?: string): string {
  if (!path) return '';
  // If it's already a full URL (http/https), return as is
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  // If it doesn't start with /, add it
  if (!path.startsWith('/')) {
    return '/' + path;
  }
  return path;
}

