
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../../components/feature/AdminLayout';
import Card from '../../../components/base/Card';
import Button from '../../../components/base/Button';
import { listBooks } from '../../../services/books';
import { listCategories } from '../../../services/categories';
import { listUsers } from '../../../services/users';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalCategories: 0,
    totalUsers: 0,
    totalReadCount: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const [books, categories, users] = await Promise.all([
        listBooks(),
        listCategories(),
        listUsers(),
      ]);
      const totalReadCount = books.reduce((sum, b) => sum + (b.readCount || 0), 0);
      setStats({
        totalBooks: books.length,
        totalCategories: categories.length,
        totalUsers: users.length,
        totalReadCount,
      });
    } catch (e: any) {
      console.error('Failed to load stats:', e);
    } finally {
      setLoading(false);
    }
  };

  const statsData = [
    {
      title: 'Tổng số sách',
      value: loading ? '...' : stats.totalBooks.toLocaleString('vi-VN'),
      icon: 'ri-book-line',
      color: 'bg-blue-500',
    },
    {
      title: 'Thể loại',
      value: loading ? '...' : stats.totalCategories.toLocaleString('vi-VN'),
      icon: 'ri-folder-line',
      color: 'bg-green-500',
    },
    {
      title: 'Người dùng',
      value: loading ? '...' : stats.totalUsers.toLocaleString('vi-VN'),
      icon: 'ri-user-line',
      color: 'bg-purple-500',
    },
    {
      title: 'Lượt đọc',
      value: loading ? '...' : stats.totalReadCount.toLocaleString('vi-VN'),
      icon: 'ri-download-line',
      color: 'bg-orange-500',
    },
  ];

  const recentActivities = [
    {
      id: 1,
      action: 'Quản lý sách',
      title: 'Xem và quản lý tất cả sách trong thư viện',
      href: '/admin/books',
      icon: 'ri-book-line',
      color: 'text-blue-600',
    },
    {
      id: 2,
      action: 'Thêm sách mới',
      title: 'Thêm sách mới vào thư viện',
      href: '/admin/books/create',
      icon: 'ri-add-line',
      color: 'text-green-600',
    },
    {
      id: 3,
      action: 'Quản lý thể loại',
      title: 'Quản lý danh mục và thể loại sách',
      href: '/admin/categories',
      icon: 'ri-folder-line',
      color: 'text-purple-600',
    },
    {
      id: 4,
      action: 'Quản lý người dùng',
      title: 'Xem và quản lý tất cả người dùng',
      href: '/admin/users',
      icon: 'ri-user-line',
      color: 'text-orange-600',
    },
  ];

  const quickActions = [
    {
      title: 'Danh sách sách',
      description: 'Xem và quản lý tất cả sách',
      href: '/admin/books',
      icon: 'ri-book-line',
      color: 'bg-blue-500',
    },
    {
      title: 'Thêm sách mới',
      description: 'Thêm sách mới vào thư viện',
      href: '/admin/books/create',
      icon: 'ri-add-line',
      color: 'bg-green-500',
    },
    {
      title: 'Quản lý thể loại',
      description: 'Quản lý danh mục sách',
      href: '/admin/categories',
      icon: 'ri-folder-line',
      color: 'bg-purple-500',
    },
    {
      title: 'Quản lý người dùng',
      description: 'Quản lý tất cả người dùng',
      href: '/admin/users',
      icon: 'ri-user-line',
      color: 'bg-orange-500',
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Bảng điều khiển</h1>
            <p className="text-gray-600 mt-1">Chào mừng trở lại, Admin!</p>
          </div>
          <Link to="/admin/books/create">
            <Button>
              <i className="ri-add-line mr-2"></i>
              Thêm sách mới
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsData.map((stat, index) => (
            <Card key={index} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <i className={`${stat.icon} text-white text-xl`}></i>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quản lý nhanh</h3>
              <div className="space-y-3">
                {quickActions.map((action, index) => (
                  <Link
                    key={index}
                    to={action.href}
                    className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center mr-3`}>
                      <i className={`${action.icon} text-white`}></i>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{action.title}</p>
                      <p className="text-sm text-gray-600">{action.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Truy cập nhanh</h3>
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <Link
                    key={activity.id}
                    to={activity.href}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className={`w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center`}>
                      <i className={`${activity.icon} ${activity.color} text-sm`}></i>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                      <p className="text-xs text-gray-500">{activity.title}</p>
                    </div>
                    <i className="ri-arrow-right-s-line text-gray-400"></i>
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
