import { apiFetch } from './http';

export type Book = {
  id: number;
  title: string;
  author: string;
  categoryId: number;
  category?: string;
  description?: string;
  coverImage?: string;
  rating?: number;
  readCount?: number;
  publishYear?: number;
  pages?: number;
  content?: string;
};

export async function listBooks(categoryId?: number) {
  const url = categoryId ? `/api/books?categoryId=${categoryId}` : '/api/books';
  return apiFetch<Book[]>(url);
}

export async function getBook(id: number) {
  return apiFetch<Book>(`/api/books/${id}`);
}

export async function createBook(data: Partial<Book>) {
  return apiFetch<Book>('/api/books', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateBook(id: number, data: Partial<Book>) {
  return apiFetch<Book>(`/api/books/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteBook(id: number) {
  return apiFetch<{ success: boolean }>(`/api/books/${id}`, {
    method: 'DELETE',
  });
}

