const KEY = 'favorites:bookIds';

function read(): number[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) return arr.map((n) => Number(n)).filter((n) => !isNaN(n));
    return [];
  } catch {
    return [];
  }
}

function write(ids: number[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {}
}

export function getFavorites(): number[] {
  return read();
}

export function isFavorite(bookId: number): boolean {
  return read().includes(bookId);
}

export function toggleFavorite(bookId: number): boolean {
  const ids = read();
  const idx = ids.indexOf(bookId);
  if (idx >= 0) {
    ids.splice(idx, 1);
    write(ids);
    return false;
  } else {
    ids.push(bookId);
    write(ids);
    return true;
  }
}
