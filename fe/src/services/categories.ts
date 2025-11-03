import { apiFetch } from './http';

export type Category = {
  id: number;
  name: string;
  description?: string;
  bookCount?: number;
  image?: string;
};

export async function listCategories() {
  return apiFetch<Category[]>('/api/categories');
}

export async function getCategory(id: number) {
  const items = await listCategories();
  return items.find((c) => c.id === id) || null;
}

export async function createCategory(data: Category) {
  return apiFetch<Category>('/api/categories', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateCategory(id: number, data: Partial<Category>) {
  return apiFetch<Category>(`/api/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteCategory(id: number) {
  return apiFetch<{ success: boolean }>(`/api/categories/${id}`, {
    method: 'DELETE',
  });
}


