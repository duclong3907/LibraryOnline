
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Card from '../../components/base/Card';
import Input from '../../components/base/Input';
import Button from '../../components/base/Button';
import { listCategories, type Category } from '../../services/categories';
import { listBooks, type Book } from '../../services/books';
import { normalizeImagePath } from '../../utils/image';

export default function Categories() {
  const { id } = useParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [cats, bks] = await Promise.all([listCategories(), listBooks()]);
        setCategories(cats);
        setBooks(bks);
        // Nếu có id từ URL, tự động chọn category
        if (id) {
          const catId = Number(id);
          if (!isNaN(catId)) {
            setSelectedCategory(catId);
          }
        }
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const normalizeVi = (s: string) =>
    (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}+/gu, '')
      .replace(/[đ]/g, 'd')
      .replace(/[Đ]/g, 'd');

  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      normalizeVi(book.title || '').includes(normalizeVi(searchTerm)) ||
      normalizeVi(book.author || '').includes(normalizeVi(searchTerm));
    const matchesCategory = selectedCategory ? Number(book.categoryId) === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Thể Loại Sách</h1>
          <p className="text-gray-600 max-w-2xl">
            Khám phá hàng nghìn cuốn sách từ nhiều thể loại đa dạng
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Tìm kiếm sách theo tên hoặc tác giả..."
                icon="ri-search-line"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === null
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                Tất cả
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                    selectedCategory === category.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Categories Grid */}
        {!selectedCategory && !searchTerm && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Danh Sách Thể Loại</h2>
            {loading ? (
              <div className="text-gray-600">Đang tải...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((category) => (
                  <Card key={category.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="aspect-video mb-4 rounded-lg overflow-hidden">
                      <img 
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {category.name}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {category.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        {category.bookCount ?? 0} cuốn sách
                      </span>
                      <Button 
                        size="sm"
                        onClick={() => setSelectedCategory(category.id)}
                      >
                        Xem sách
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Books Grid */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {selectedCategory 
                ? `Sách ${categories.find(c => c.id === selectedCategory)?.name || ''}`
                : searchTerm 
                  ? `Kết quả tìm kiếm "${searchTerm}"`
                  : 'Tất Cả Sách'
              }
            </h2>
            <span className="text-gray-500">
              {filteredBooks.length} cuốn sách
            </span>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-600">Đang tải...</div>
          ) : filteredBooks.length === 0 ? (
            <div className="text-center py-12">
              <i className="ri-book-line text-6xl text-gray-300 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Không tìm thấy sách nào
              </h3>
              <p className="text-gray-500">
                Thử thay đổi từ khóa tìm kiếm hoặc chọn thể loại khác
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredBooks.map((book) => (
                <Link key={book.id} to={`/book/${book.id}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                    <div className="aspect-[3/4] mb-4 rounded-lg overflow-hidden">
                      <img 
                        src={normalizeImagePath(book.coverImage)}
                        alt={book.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
                      {book.title}
                    </h3>
                    <p className="text-gray-600 mb-2 text-sm">
                      {book.author}
                    </p>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                        {book.category}
                      </span>
                      <div className="flex items-center">
                        <i className="ri-star-fill text-yellow-400 mr-1"></i>
                        <span className="text-sm text-gray-600">{book.rating}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-2">
                      {book.description}
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}