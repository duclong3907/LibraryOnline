
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../../components/feature/AdminLayout';
import Card from '../../../components/base/Card';
import Button from '../../../components/base/Button';
import Input from '../../../components/base/Input';
import { listCategories, deleteCategory, createCategory, updateCategory, type Category } from '../../../services/categories';
import { uploadImage } from '../../../services/upload';

export default function AdminCategories() {
  const [searchTerm, setSearchTerm] = useState('');
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<{ id?: number; name: string; description?: string; image?: string }>({ name: '' });
  const [imagePreview, setImagePreview] = useState<string>('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await listCategories();
      setItems(data);
    } catch (e: any) {
      alert(e?.message || 'Không tải được danh sách thể loại');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const normalizeVi = (s: string) =>
    (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}+/gu, '')
      .replace(/[đ]/g, 'd')
      .replace(/[Đ]/g, 'd');

  const filteredCategories = items.filter((category) => {
    const q = normalizeVi(searchTerm);
    const name = normalizeVi(category.name || '');
    const desc = normalizeVi(category.description || '');
    return name.includes(q) || desc.includes(q);
  });

  const handleDelete = async (categoryId: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa thể loại này?')) return;
    try {
      await deleteCategory(categoryId);
      await load();
    } catch (e: any) {
      alert(e?.message || 'Xóa thể loại thất bại');
    }
  };

  const openCreate = () => {
    setEditing(null);
    const nextId = (items.reduce((m, c) => Math.max(m, c.id), 0) || 0) + 1;
    setForm({ id: nextId, name: '', description: '', image: '' });
    setImagePreview('');
    setShowModal(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({ id: cat.id, name: cat.name, description: cat.description, image: cat.image });
    setImagePreview(cat.image || '');
    setShowModal(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Preview ngay từ file local
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    
    try {
      const url = await uploadImage(file);
      setForm((f) => ({ ...f, image: url }));
      // Cập nhật preview với URL từ server
      setImagePreview(url);
      // Cleanup object URL
      URL.revokeObjectURL(previewUrl);
    } catch (err: any) {
      alert(err?.message || 'Tải ảnh thất bại');
      setImagePreview('');
    }
  };

  const closeModal = () => {
    // Cleanup object URL nếu có
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setShowModal(false);
    setImagePreview('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!form.name?.trim()) return alert('Tên thể loại là bắt buộc');
      if (editing) {
        await updateCategory(editing.id, { name: form.name, description: form.description, image: form.image });
      } else {
        await createCategory({ id: form.id!, name: form.name, description: form.description, image: form.image } as Category);
      }
      closeModal();
      await load();
    } catch (err: any) {
      alert(err?.message || 'Lưu thể loại thất bại');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Quản lý thể loại</h1>
            <p className="text-gray-600 mt-1">Quản lý các thể loại sách trong thư viện</p>
          </div>
          <Button onClick={openCreate}>
            <i className="ri-add-line mr-2"></i>
            Thêm thể loại mới
          </Button>
        </div>

        {/* Search */}
        <Card className="p-6">
          <div className="flex space-x-4">
            <div className="flex-1">
              <Input
                placeholder="Tìm kiếm thể loại..."
                icon="ri-search-line"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" onClick={() => setSearchTerm('')}>
              <i className="ri-refresh-line mr-2"></i>
              Đặt lại
            </Button>
          </div>
        </Card>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((category) => (
            <Card key={category.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                  {category.image ? (
                    <img src={category.image} alt={category.name} className="w-full h-full object-cover" />
                  ) : (
                    <i className="ri-folder-line text-gray-400 text-2xl"></i>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(category)}>
                      <i className="ri-edit-line"></i>
                    </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleDelete(Number(category.id))}
                    className="text-red-600 hover:text-red-700 border-red-300 hover:border-red-400"
                  >
                    <i className="ri-delete-bin-line"></i>
                  </Button>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {category.name}
              </h3>
              
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {category.description}
              </p>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">
                  {(category.bookCount ?? 0)} sách
                </span>
                <Link 
                  to={`/admin/books?category=${category.id}`}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Xem sách →
                </Link>
              </div>
            </Card>
          ))}
        </div>

        {(!loading && filteredCategories.length === 0) && (
          <Card className="p-12 text-center">
            <i className="ri-folder-line text-4xl text-gray-400 mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Không tìm thấy thể loại nào
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm ? 'Thử tìm kiếm với từ khóa khác' : 'Chưa có thể loại nào được tạo'}
            </p>
            {!searchTerm && (
              <Link to="/admin/categories/create">
                <Button>
                  <i className="ri-add-line mr-2"></i>
                  Thêm thể loại đầu tiên
                </Button>
              </Link>
            )}
          </Card>
        )}
        {loading && (
          <Card className="p-12 text-center text-gray-600">Đang tải...</Card>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
            <div className="px-6 py-4 border-b">
              <h3 className="text-lg font-semibold">{editing ? 'Sửa thể loại' : 'Thêm thể loại'}</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Tên thể loại</label>
                <input
                  className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Mô tả</label>
                <textarea
                  className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring"
                  rows={3}
                  value={form.description || ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 rounded bg-gray-100 overflow-hidden flex items-center justify-center">
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                  ) : (
                    <i className="ri-image-2-line text-2xl text-gray-400"></i>
                  )}
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Ảnh</label>
                  <input type="file" accept="image/*" onChange={handleFileChange} />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-2">
                <Button type="button" variant="outline" onClick={closeModal}>Hủy</Button>
                <Button type="submit">{editing ? 'Lưu' : 'Tạo'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
