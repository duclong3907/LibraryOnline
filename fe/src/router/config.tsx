
import type { RouteObject } from 'react-router-dom';
import Home from '../pages/home/page';
import Categories from '../pages/categories/page';
import BookDetail from '../pages/book-detail/page';
import Login from '../pages/login/page';
import Register from '../pages/register/page';
import AdminDashboard from '../pages/admin/dashboard/page';
import AdminBooks from '../pages/admin/books/page';
import CreateBook from '../pages/admin/books/create/page';
import AdminCategories from '../pages/admin/categories/page';
import AdminUsers from '../pages/admin/users/page';
import AdminBorrows from '../pages/admin/borrows/page';
import FavoritesPage from '../pages/favorites/page';
import MyBorrows from '../pages/my-borrows/page';
import NotFound from '../pages/NotFound';

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />
  },
  {
    path: '/categories',
    element: <Categories />
  },
  {
    path: '/category/:id',
    element: <Categories />
  },
  {
    path: '/book/:id',
    element: <BookDetail />
  },
  {
    path: '/favorites',
    element: <FavoritesPage />
  },
  {
    path: '/my-borrows',
    element: <MyBorrows />
  },
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/register',
    element: <Register />
  },
  {
    path: '/admin/dashboard',
    element: <AdminDashboard />
  },
  {
    path: '/admin/books',
    element: <AdminBooks />
  },
  {
    path: '/admin/books/create',
    element: <CreateBook />
  },
  {
    path: '/admin/categories',
    element: <AdminCategories />
  },
  {
    path: '/admin/users',
    element: <AdminUsers />
  },
  {
    path: '/admin/borrows',
    element: <AdminBorrows />
  },
  {
    path: '*',
    element: <NotFound />
  }
];

export default routes;
