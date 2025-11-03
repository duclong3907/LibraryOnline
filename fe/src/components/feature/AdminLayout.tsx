
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { me as apiMe, logout as apiLogout } from '../../services/auth';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Check admin authentication via API
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const user = await apiMe();
        if (mounted && user && user.role === 'admin') {
          setAuthorized(true);
          return;
        }
      } catch {}
      if (mounted) navigate('/login');
    })();
    return () => {
      mounted = false;
    };
  }, [navigate]);

  const handleLogout = () => {
    apiLogout();
    navigate('/login');
  };

  const menuItems = [
    {
      name: 'Bảng điều khiển',
      href: '/admin/dashboard',
      icon: 'ri-dashboard-line'
    },
    {
      name: 'Quản lý sách',
      href: '/admin/books',
      icon: 'ri-book-line'
    },
    {
      name: 'Quản lý thể loại',
      href: '/admin/categories',
      icon: 'ri-folder-line'
    },
    {
      name: 'Quản lý người dùng',
      href: '/admin/users',
      icon: 'ri-user-line'
    },
    {
      name: 'Đăng ký mượn',
      href: '/admin/borrows',
      icon: 'ri-book-open-line'
    },
  ];

  const isActive = (href: string) => {
    return location.pathname === href;
  };

  return (
    <div className="flex min-h-screen bg-gray-100 pl-0 lg:pl-64">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0`}>
        <div className="flex items-center justify-center h-16 px-4 bg-blue-600">
          <h1 className="text-xl font-bold text-white">Admin Panel</h1>
        </div>
        <nav className="mt-4">
          {menuItems.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={`flex items-center px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors ${
                isActive(item.href) ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600' : ''
              }`}
              onClick={() => setSidebarOpen(false)}
            >
              <i className={`${item.icon} mr-3`}></i>
              {item.name}
            </Link>
          ))}
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <div className="sticky top-0 bg-white shadow-sm border-b border-gray-200 z-30">
          <div className="flex items-center justify-between h-16 px-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <i className="ri-menu-line text-xl"></i>
            </button>
            <div className="flex-1"></div>
            <div className="flex items-center space-x-4">
              <Link to="/" className="text-gray-600 hover:text-gray-900">
                <i className="ri-home-line mr-2"></i>
                Về trang chủ
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <i className="ri-logout-box-line mr-2"></i>
                Đăng xuất
              </button>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-6">
          {authorized ? children : (
            <div className="text-center text-gray-600">Đang kiểm tra quyền truy cập...</div>
          )}
        </main>
      </div>

      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
}
