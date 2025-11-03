
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AdminLayout from '../../../../components/feature/AdminLayout';
import Card from '../../../../components/base/Card';
import Button from '../../../../components/base/Button';
import Input from '../../../../components/base/Input';
import { listCategories, type Category } from '../../../../services/categories';
import { getBook, createBook, updateBook } from '../../../../services/books';
import { uploadImage } from '../../../../services/upload';

export default function CreateBook() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const editingId = params.get('id');
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    categoryId: '',
    publishYear: '',
    pages: '',
    description: '',
    coverImage: ''
  });
  const [errors, setErrors] = useState<{ [k: string]: string }>({});

  useEffect(() => {
    (async () => {
      try {
        const cats = await listCategories();
        setCategories(cats);
        if (editingId) {
          const b = await getBook(Number(editingId));
          setFormData({
            title: b.title || '',
            author: b.author || '',
            categoryId: String(b.categoryId || ''),
            publishYear: String(b.publishYear || ''),
            pages: String(b.pages || ''),
            description: b.description || '',
            coverImage: b.coverImage || ''
          });
          setImagePreview(b.coverImage || '');
        }
      } catch (e: any) {
        alert(e?.message || 'Không tải được dữ liệu');
      }
    })();
  }, [editingId]);

  const validateForm = () => {
    const nextErrors: { [k: string]: string } = {};

    // String fields (required)
    if (!formData.title.trim()) nextErrors.title = 'Tên sách là bắt buộc';
    if (!formData.author.trim()) nextErrors.author = 'Tác giả là bắt buộc';

    // categoryId required and must be integer
    if (!formData.categoryId) nextErrors.categoryId = 'Vui lòng chọn thể loại';
    else if (!/^[0-9]+$/.test(formData.categoryId)) nextErrors.categoryId = 'Thể loại phải là số nguyên';

    // Optional ints: publishYear, pages
    if (formData.publishYear) {
      if (!/^\d+$/.test(formData.publishYear)) nextErrors.publishYear = 'Năm xuất bản phải là số nguyên';
    }
    if (formData.pages) {
      if (!/^\d+$/.test(formData.pages)) nextErrors.pages = 'Số trang phải là số nguyên';
    }

    // Optional string: description, coverImage
    // coverImage: nếu đã chọn file, sẽ là URL; không bắt buộc

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      const payload = {
        title: formData.title.trim(),
        author: formData.author.trim(),
        categoryId: Number(formData.categoryId),
        publishYear: formData.publishYear ? Number(formData.publishYear) : undefined,
        pages: formData.pages ? Number(formData.pages) : undefined,
        description: formData.description?.trim() || '',
        coverImage: formData.coverImage || undefined,
      };
      if (editingId) {
        await updateBook(Number(editingId), payload);
      } else {
        await createBook(payload);
      }
      navigate('/admin/books');
    } catch (err: any) {
      alert(err?.message || 'Lưu sách thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // clear error on change
    if (errors[field]) setErrors((e) => ({ ...e, [field]: '' }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate image dimensions
    const img = new Image();
    const previewUrl = URL.createObjectURL(file);
    
    img.onload = async () => {
      if (img.height <= img.width) {
        alert('Ảnh phải có chiều cao lớn hơn chiều rộng (ảnh dọc)');
        URL.revokeObjectURL(previewUrl);
        return;
      }
      
      setImagePreview(previewUrl);
      try {
        const url = await uploadImage(file);
        setFormData(prev => ({ ...prev, coverImage: url }));
        setImagePreview(url);
        URL.revokeObjectURL(previewUrl);
      } catch (err: any) {
        alert(err?.message || 'Tải ảnh thất bại');
        setImagePreview('');
        URL.revokeObjectURL(previewUrl);
      }
    };
    
    img.onerror = () => {
      alert('File không phải là ảnh hợp lệ');
      URL.revokeObjectURL(previewUrl);
    };
    
    img.src = previewUrl;
  };

  const clearAndBack = () => {
    if (imagePreview && imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
    navigate('/admin/books');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={clearAndBack}>
            <i className="ri-arrow-left-line mr-2"></i>
            Quay lại
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{editingId ? 'Sửa sách' : 'Thêm sách mới'}</h1>
            <p className="text-gray-600 mt-1">{editingId ? 'Chỉnh sửa thông tin sách' : 'Điền thông tin để thêm sách vào thư viện'}</p>
          </div>
        </div>

        {/* Form */}
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Input
                  label="Tên sách"
                  placeholder="Nhập tên sách"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  required
                />
                {errors.title && <p className="text-sm text-red-600 mt-1">{errors.title}</p>}
              </div>

              <div>
                <Input
                  label="Tác giả"
                  placeholder="Nhập tên tác giả"
                  value={formData.author}
                  onChange={(e) => handleInputChange('author', e.target.value)}
                  required
                />
                {errors.author && <p className="text-sm text-red-600 mt-1">{errors.author}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Thể loại
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => handleInputChange('categoryId', e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8 ${errors.categoryId ? 'border-red-500' : 'border-gray-300'}`}
                  required
                >
                  <option value="">Chọn thể loại</option>
                  {categories.map(category => (
                    <option key={category.id} value={String(category.id)}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-sm text-red-600 mt-1">{errors.categoryId}</p>}
              </div>

              <div>
                <Input
                  label="Năm xuất bản"
                  type="number"
                  placeholder="Nhập năm xuất bản"
                  value={formData.publishYear}
                  onChange={(e) => handleInputChange('publishYear', e.target.value)}
                />
                {errors.publishYear && <p className="text-sm text-red-600 mt-1">{errors.publishYear}</p>}
              </div>

              <div>
                <Input
                  label="Số trang"
                  type="number"
                  placeholder="Nhập số trang"
                  value={formData.pages}
                  onChange={(e) => handleInputChange('pages', e.target.value)}
                />
                {errors.pages && <p className="text-sm text-red-600 mt-1">{errors.pages}</p>}
              </div>

              <div className="flex items-center space-x-4">
                <div className="w-24 h-32 rounded bg-gray-100 overflow-hidden flex items-center justify-center">
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                  ) : (
                    <i className="ri-image-2-line text-2xl text-gray-400"></i>
                  )}
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Ảnh bìa</label>
                  <input type="file" accept="image/*" onChange={handleFileChange} />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mô tả
              </label>
              <textarea
                rows={4}
                placeholder="Nhập mô tả về sách..."
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={clearAndBack}
              >
                Hủy
              </Button>
              <Button type="submit" loading={loading}>
                <i className="ri-save-line mr-2"></i>
                {editingId ? 'Lưu' : 'Thêm sách'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AdminLayout>
  );
}
