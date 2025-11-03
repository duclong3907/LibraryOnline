import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/base/Card';
import Button from '../../components/base/Button';
import { getFavorites } from '../../services/favorites';
import { getBook, type Book } from '../../services/books';
import { normalizeImagePath } from '../../utils/image';

export default function FavoritesPage() {
  const [items, setItems] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const ids = getFavorites();
        const books = await Promise.all(ids.map((id) => getBook(id).catch(() => null)));
        setItems(books.filter((b): b is Book => !!b));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Yêu thích</h1>
          <Link to="/categories">
            <Button variant="outline">
              <i className="ri-book-open-line mr-2"></i>
              Khám phá thêm sách
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center text-gray-600">Đang tải...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-16">
            <i className="ri-heart-line text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Chưa có sách yêu thích</h3>
            <p className="text-gray-600 mb-6">Hãy thêm vài cuốn sách vào danh sách yêu thích của bạn.</p>
            <Link to="/categories">
              <Button>
                Bắt đầu khám phá
                <i className="ri-arrow-right-line ml-2"></i>
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((book) => (
              <Link key={book.id} to={`/book/${book.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <div className="aspect-[3/4] mb-4 rounded-lg overflow-hidden">
                    <img
                      src={normalizeImagePath(book.coverImage)}
                      alt={book.title}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">{book.title}</h3>
                  <p className="text-gray-600 mb-2 text-sm">{book.author}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">{book.category}</span>
                    <div className="flex items-center">
                      <i className="ri-star-fill text-yellow-400 mr-1"></i>
                      <span className="text-sm text-gray-600">{book.rating || 0}</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
