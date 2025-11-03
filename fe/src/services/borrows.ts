import { apiFetch } from './http';

export type BorrowStatus = 'pending' | 'approved' | 'rejected' | 'returned';

export type Borrow = {
  _id: string;
  bookId: number;
  bookTitle: string;
  userId: string;
  userName: string;
  userEmail: string;
  borrowDate: string;
  returnDate: string;
  status: BorrowStatus;
  phone?: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateBorrowRequest = {
  bookId: number;
  borrowDate: string;
  returnDate: string;
  phone?: string;
  note?: string;
};

export async function createBorrow(data: CreateBorrowRequest) {
  return apiFetch<Borrow>('/api/borrows', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function listBorrows() {
  return apiFetch<Borrow[]>('/api/borrows');
}

export async function getUserBorrows() {
  return apiFetch<Borrow[]>('/api/borrows/me');
}

export async function updateBorrowStatus(id: string, status: BorrowStatus) {
  return apiFetch<Borrow>(`/api/borrows/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
}

