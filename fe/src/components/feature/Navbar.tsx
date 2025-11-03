
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../base/Button';
import { me as apiMe, logout as apiLogout } from '../../services/auth';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [user, setUser] = useState<null | { email: string; name?: string; role: 'user' | 'admin' }>(null);

  useEffect(() => {
    (async () => {
      const u = await apiMe();
      setUser(u);
    })();
  }, [location.pathname]);

  if (isAdminRoute) {
    return null; // Admin có navbar riêng
  }

  const handleLogout = () => {
    apiLogout();
    setUser(null);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <i className="ri-book-open-line text-white text-lg"></i>
            </div>
            <span className="text-xl font-bold text-gray-900" style={{ fontFamily: '"Pacifico", serif' }}>
              Thư Viện Online
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-blue-600 font-medium">
              Trang chủ
            </Link>
            <Link to="/categories" className="text-gray-700 hover:text-blue-600 font-medium">
              Thể loại
            </Link>
            {user && (
              <>
                <Link to="/favorites" className="text-gray-700 hover:text-blue-600 font-medium">
                  Yêu thích
                </Link>
                <Link to="/my-borrows" className="text-gray-700 hover:text-blue-600 font-medium">
                  Đã mượn
                </Link>
              </>
            )}
            <div className="flex items-center space-x-3">
              {!user ? (
                <>
                  <Link to="/login">
                    <Button variant="outline" size="sm">
                      Đăng nhập
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button size="sm">Đăng ký</Button>
                  </Link>
                </>
              ) : (
                <div className="flex items-center space-x-3">
                  {user.role === 'admin' && (
                    <Link to="/admin/dashboard" className="text-gray-700 hover:text-blue-600 font-medium">
                      Admin
                    </Link>
                  )}
                  <span className="text-gray-600 text-sm">{user.name || user.email}</span>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    Đăng xuất
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-700 hover:text-blue-600 p-2">
              <i className={`${isMenuOpen ? 'ri-close-line' : 'ri-menu-line'} text-xl`}></i>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="flex flex-col space-y-3">
              <Link to="/" className="text-gray-700 hover:text-blue-600 font-medium py-2">
                Trang chủ
              </Link>
              <Link to="/categories" className="text-gray-700 hover:text-blue-600 font-medium py-2">
                Thể loại
              </Link>
              <Link to="/search" className="text-gray-700 hover:text-blue-600 font-medium py-2">
                Tìm kiếm
              </Link>
              {user && (
                <>
                  <Link to="/favorites" className="text-gray-700 hover:text-blue-600 font-medium py-2">
                    Yêu thích
                  </Link>
                  <Link to="/my-borrows" className="text-gray-700 hover:text-blue-600 font-medium py-2">
                    Đã mượn
                  </Link>
                </>
              )}
              <div className="flex flex-col space-y-2 pt-3 border-t border-gray-200">
                {!user ? (
                  <>
                    <Link to="/login">
                      <Button variant="outline" size="sm" className="w-full">
                        Đăng nhập
                      </Button>
                    </Link>
                    <Link to="/register">
                      <Button size="sm" className="w-full">
                        Đăng ký
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    {user.role === 'admin' && (
                      <Link to="/admin/dashboard" className="text-gray-700 hover:text-blue-600 font-medium py-2">
                        Admin
                      </Link>
                    )}
                    <Button variant="outline" size="sm" className="w-full" onClick={handleLogout}>
                      Đăng xuất
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
