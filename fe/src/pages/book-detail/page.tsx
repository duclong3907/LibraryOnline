
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Card from '../../components/base/Card';
import Button from '../../components/base/Button';
import Modal from '../../components/base/Modal';
import Input from '../../components/base/Input';
import { getBook, listBooks, type Book } from '../../services/books';
import { isFavorite as favCheck, toggleFavorite as favToggle } from '../../services/favorites';
import { getToken } from '../../services/http';
import { createBorrow } from '../../services/borrows';
import { normalizeImagePath } from '../../utils/image';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('description');
  const [book, setBook] = useState<Book | null>(null);
  const [relatedBooks, setRelatedBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const bookId = Number(id);
  const [isFav, setIsFav] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [borrowForm, setBorrowForm] = useState({
    borrowDate: '',
    returnDate: '',
    phone: '',
    note: '',
  });
  const [borrowLoading, setBorrowLoading] = useState(false);

  // Helpers
  const formatDate = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const todayStr = formatDate(new Date());

  useEffect(() => {
    const token = getToken();
    setIsLoggedIn(!!token);
    setIsFav(favCheck(bookId));
  }, [bookId]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const bookId = Number(id);
        if (isNaN(bookId)) {
          setLoading(false);
          return;
        }
        const b = await getBook(bookId);
        setBook(b);
        // Load related books từ cùng category
        const related = await listBooks(Number(b.categoryId));
        setRelatedBooks(related.filter((book) => book.id !== bookId).slice(0, 4));
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const onToggleFavorite = () => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    if (isNaN(bookId)) return;
    const now = favToggle(bookId);
    setIsFav(now);
    alert(now ? 'Đã thêm vào yêu thích' : 'Đã bỏ khỏi yêu thích');
  };

  const handleOpenBorrowModal = () => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    // initialize borrow date to today
    setBorrowForm((prev) => ({ ...prev, borrowDate: todayStr }));
    setShowBorrowModal(true);
  };

  const handleCloseBorrowModal = () => {
    setShowBorrowModal(false);
    setBorrowForm({ borrowDate: '', returnDate: '', phone: '', note: '' });
  };

  const handleBorrowSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book || isNaN(bookId)) return;
    if (!borrowForm.borrowDate || !borrowForm.returnDate) {
      alert('Vui lòng nhập ngày mượn và ngày trả');
      return;
    }
    // Borrow date must be today or later
    const borrow = new Date(borrowForm.borrowDate);
    const today = new Date(todayStr); // strip time
    if (borrow < today) {
      alert('Ngày mượn phải từ hôm nay trở đi');
      return;
    }
    if (new Date(borrowForm.returnDate) <= new Date(borrowForm.borrowDate)) {
      alert('Ngày trả phải sau ngày mượn');
      return;
    }
    // Phone: optional, but if provided must be 10 digits
    if (borrowForm.phone && !/^\d{10}$/.test(borrowForm.phone.trim())) {
      alert('Số điện thoại phải gồm đúng 10 chữ số');
      return;
    }
    setBorrowLoading(true);
    try {
      await createBorrow({
        bookId,
        borrowDate: borrowForm.borrowDate,
        returnDate: borrowForm.returnDate,
        phone: borrowForm.phone || undefined,
        note: borrowForm.note || undefined,
      });
      alert('Đăng ký mượn sách thành công!');
      handleCloseBorrowModal();
    } catch (error: any) {
      alert(error?.message || 'Có lỗi xảy ra khi đăng ký mượn');
    } finally {
      setBorrowLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-gray-600">Đang tải...</div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <i className="ri-book-line text-6xl text-gray-300 mb-4"></i>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Không tìm thấy sách</h2>
          <p className="text-gray-600 mb-4">Sách bạn đang tìm kiếm không tồn tại</p>
          <Link to="/categories">
            <Button>Quay lại danh sách</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-8">
          <Link to="/" className="hover:text-blue-600">Trang chủ</Link>
          <i className="ri-arrow-right-s-line"></i>
          <Link to="/categories" className="hover:text-blue-600">Thể loại</Link>
          <i className="ri-arrow-right-s-line"></i>
          <span className="text-gray-900">{book.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Book Cover */}
          <div className="lg:col-span-1">
            <Card>
              <div className="aspect-[3/4] rounded-lg overflow-hidden mb-4">
                <img 
                  src={normalizeImagePath(book.coverImage)}
                  alt={book.title}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              {isLoggedIn && (
                <Button className="w-full mb-3" size="lg" onClick={handleOpenBorrowModal}>
                  <i className="ri-book-open-line mr-2"></i>
                  Đăng ký mượn
                </Button>
              )}
              <Button variant={isFav ? 'primary' : 'outline'} className="w-full" onClick={onToggleFavorite}>
                <i className={`${isFav ? 'ri-heart-fill text-red-500' : 'ri-heart-line'} mr-2`}></i>
                {isFav ? 'Đã yêu thích' : 'Thêm vào yêu thích'}
              </Button>
            </Card>

            {/* Book Stats */}
            <Card className="mt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Thông tin sách</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Đánh giá:</span>
                  <div className="flex items-center">
                    <i className="ri-star-fill text-yellow-400 mr-1"></i>
                    <span className="font-medium">{(book.rating || 0).toFixed(1)}/5</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Lượt đọc:</span>
                  <span className="font-medium">{(book.readCount || 0).toLocaleString('vi-VN')}</span>
                </div>
                {book.publishYear && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Năm xuất bản:</span>
                    <span className="font-medium">{book.publishYear}</span>
                  </div>
                )}
                {book.pages && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Số trang:</span>
                    <span className="font-medium">{book.pages}</span>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Book Details */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{book.title}</h1>
              <p className="text-xl text-gray-600 mb-4">Tác giả: {book.author}</p>
              <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                {book.category}
              </span>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
              <nav className="flex space-x-8">
                <button
                  onClick={() => setActiveTab('description')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'description'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Mô tả
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'reviews'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Đánh giá
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            <Card>
              {activeTab === 'description' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Mô tả sách</h3>
                  <p className="text-gray-700 leading-relaxed">
                    {book.description}
                  </p>
                  {book.content && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Nội dung sách:</h4>
                      <p className="text-gray-700 whitespace-pre-wrap">{book.content}</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Đánh giá từ độc giả</h3>
                  <div className="space-y-4">
                    {[
                      { name: 'Nguyễn Văn A', rating: 5, comment: 'Cuốn sách tuyệt vời! Tôi đã đọc một mạch không thể dừng lại.' },
                      { name: 'Trần Thị B', rating: 4, comment: 'Nội dung hay, cách viết cuốn hút. Rất đáng đọc.' },
                      { name: 'Lê Văn C', rating: 5, comment: 'Một trong những cuốn sách hay nhất tôi từng đọc.' }
                    ].map((review, index) => (
                      <div key={index} className="border-b border-gray-200 pb-4 last:border-b-0">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">{review.name}</span>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <i 
                                key={i}
                                className={`ri-star-fill text-sm ${
                                  i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                                }`}
                              ></i>
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Related Books */}
        {relatedBooks.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Sách cùng thể loại</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedBooks.map((relatedBook) => (
                <Link key={relatedBook.id} to={`/book/${relatedBook.id}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                    <div className="aspect-[3/4] mb-4 rounded-lg overflow-hidden">
                      <img 
                        src={normalizeImagePath(relatedBook.coverImage)}
                        alt={relatedBook.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
                      {relatedBook.title}
                    </h3>
                    <p className="text-gray-600 mb-2 text-sm">
                      {relatedBook.author}
                    </p>
                      <div className="flex items-center">
                        <i className="ri-star-fill text-yellow-400 mr-1"></i>
                        <span className="text-sm text-gray-600">{relatedBook.rating || 0}</span>
                      </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Borrow Modal */}
      <Modal isOpen={showBorrowModal} onClose={handleCloseBorrowModal} title="Đăng ký mượn sách">
        <form onSubmit={handleBorrowSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sách: <span className="font-semibold">{book?.title}</span>
            </label>
          </div>
          <Input
            type="date"
            label="Ngày mượn *"
            value={borrowForm.borrowDate}
            onChange={(e) => setBorrowForm({ ...borrowForm, borrowDate: e.target.value })}
            min={todayStr}
            required
          />
          <Input
            type="date"
            label="Ngày trả *"
            value={borrowForm.returnDate}
            onChange={(e) => setBorrowForm({ ...borrowForm, returnDate: e.target.value })}
            min={borrowForm.borrowDate || todayStr}
            required
          />
          <Input
            type="tel"
            label="Số điện thoại"
            placeholder="Nhập số điện thoại"
            value={borrowForm.phone}
            onChange={(e) => setBorrowForm({ ...borrowForm, phone: e.target.value })}
            pattern="\d{10}"
            title="Số điện thoại 10 chữ số"
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ghi chú
            </label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              rows={3}
              placeholder="Nhập ghi chú (nếu có)"
              value={borrowForm.note}
              onChange={(e) => setBorrowForm({ ...borrowForm, note: e.target.value })}
            />
          </div>
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleCloseBorrowModal}
              disabled={borrowLoading}
            >
              Hủy
            </Button>
            <Button type="submit" className="flex-1" loading={borrowLoading}>
              Đăng ký
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}