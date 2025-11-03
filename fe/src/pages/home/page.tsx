
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Card from '../../components/base/Card';
import Button from '../../components/base/Button';
import { listCategories, type Category } from '../../services/categories';
import { listBooks, type Book } from '../../services/books';
import { normalizeImagePath } from '../../utils/image';
import bannerImage from '../../assets/images/banner.jpg';

export default function Home() {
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
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const featuredBooks = books.slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section 
        className="relative bg-cover bg-center bg-no-repeat h-96 flex items-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${bannerImage})`
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Khám Phá Thế Giới Sách
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
            Hàng nghìn cuốn sách và truyện đang chờ bạn khám phá. Đọc mọi lúc, mọi nơi với thư viện trực tuyến hàng đầu Việt Nam.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/categories">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                <i className="ri-book-open-line mr-2"></i>
                Khám phá ngay
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-gray-900">
                <i className="ri-user-add-line mr-2"></i>
                Đăng ký miễn phí
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Thể Loại Phổ Biến
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Tìm kiếm sách theo sở thích của bạn từ nhiều thể loại đa dạng
            </p>
          </div>
          {loading ? (
            <div className="text-center text-gray-600">Đang tải...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {categories.map((category) => (
                <Link key={category.id} to={`/category/${category.id}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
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
                    <p className="text-gray-600 mb-3">
                      {category.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        {category.bookCount} cuốn sách
                      </span>
                      <i className="ri-arrow-right-line text-blue-600"></i>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Books Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Sách Nổi Bật
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Những cuốn sách được yêu thích nhất từ cộng đồng độc giả
            </p>
          </div>
          {loading ? (
            <div className="text-center text-gray-600">Đang tải...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredBooks.map((book) => (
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
                    <p className="text-gray-600 mb-2">
                      {book.author}
                    </p>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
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

          <div className="text-center mt-12">
            <Link to="/categories">
              <Button size="lg">
                Xem tất cả sách
                <i className="ri-arrow-right-line ml-2"></i>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">10,000+</div>
              <div className="text-blue-100">Cuốn sách</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">50,000+</div>
              <div className="text-blue-100">Độc giả</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">100+</div>
              <div className="text-blue-100">Tác giả</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-blue-100">Truy cập</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Bắt Đầu Hành Trình Đọc Sách Ngay Hôm Nay
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Tham gia cộng đồng độc giả lớn nhất Việt Nam và khám phá thế giới tri thức bất tận
          </p>
          <Link to="/register">
            <Button size="lg" className="bg-green-600 hover:bg-green-700">
              <i className="ri-user-add-line mr-2"></i>
              Đăng ký miễn phí ngay
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
