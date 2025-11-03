import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Card from '../../components/base/Card';
import Button from '../../components/base/Button';
import { getUserBorrows, type Borrow, type BorrowStatus } from '../../services/borrows';
import { getToken } from '../../services/http';
import { normalizeImagePath } from '../../utils/image';
import { getBook } from '../../services/books';

export default function MyBorrows() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Borrow[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookImages, setBookImages] = useState<Record<number, string>>({});

  useEffect(() => {
    const token = getToken();
    if (!token) {
      navigate('/login');
      return;
    }
    load();
  }, [navigate]);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getUserBorrows();
      setItems(data);
      // Load book images
      const imageMap: Record<number, string> = {};
      for (const item of data) {
        try {
          const book = await getBook(item.bookId);
          if (book.coverImage) {
            imageMap[item.bookId] = book.coverImage;
          }
        } catch {
          // Ignore errors
        }
      }
      setBookImages(imageMap);
    } catch (e: any) {
      alert(e?.message || 'Không tải được danh sách đăng ký mượn');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: BorrowStatus) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      returned: 'bg-blue-100 text-blue-800',
    };
    const labels = {
      pending: 'Chờ duyệt',
      approved: 'Đã duyệt',
      rejected: 'Từ chối',
      returned: 'Đã trả',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[status]}`}>
        {labels[status]}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Sách đã mượn</h1>
          <p className="text-gray-600">Danh sách các sách bạn đã đăng ký mượn</p>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-600">
            <i className="ri-loader-4-line animate-spin text-4xl mb-4"></i>
            <p>Đang tải...</p>
          </div>
        ) : items.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <i className="ri-book-open-line text-6xl text-gray-300 mb-4"></i>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Chưa có sách nào</h2>
              <p className="text-gray-600 mb-6">Bạn chưa đăng ký mượn sách nào</p>
              <Link to="/categories">
                <Button>Xem danh sách sách</Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <Card key={item._id} className="hover:shadow-lg transition-shadow">
                <Link to={`/book/${item.bookId}`}>
                  <div className="aspect-[3/4] mb-4 rounded-lg overflow-hidden bg-gray-200">
                    {bookImages[item.bookId] ? (
                      <img
                        src={normalizeImagePath(bookImages[item.bookId])}
                        alt={item.bookTitle}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <i className="ri-book-line text-4xl text-gray-400"></i>
                      </div>
                    )}
                  </div>
                </Link>
                <div className="mb-4">
                  <Link to={`/book/${item.bookId}`}>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600">
                      {item.bookTitle}
                    </h3>
                  </Link>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>Ngày mượn:</span>
                      <span className="font-medium">
                        {new Date(item.borrowDate).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Ngày trả:</span>
                      <span className="font-medium">
                        {new Date(item.returnDate).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    {item.phone && (
                      <div className="flex justify-between">
                        <span>SĐT:</span>
                        <span className="font-medium">{item.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  {getStatusBadge(item.status)}
                  <span className="text-xs text-gray-500">
                    {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                {item.note && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Ghi chú:</span> {item.note}
                    </p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

