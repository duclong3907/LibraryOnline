# Backend (Node.js + Express + MongoDB)

## Cấu hình môi trường
Tạo file `.env` trong thư mục `be`:

```
MONGO_URL=mongodb://127.0.0.1:27017/thuvien
PORT=5000
# JWT cho xác thực (nên thay bằng chuỗi bí mật riêng)
JWT_SECRET=dev-secret
```

Hoặc dùng URL Mongo riêng của bạn (Atlas/VPS...):

```
MONGO_URL=mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority
```

## Chạy dự án
```
npm install
npm run dev
```

- API chạy tại: http://localhost:5000
- Ảnh upload phục vụ tại đường dẫn `/uploads/<filename>`
- Frontend đã cấu hình proxy `/api` trỏ về cổng 5000

## Chạy MongoDB bằng Docker (khuyên dùng)
- Yêu cầu: cài Docker Desktop
- Tại thư mục `be`:
```
npm run mongo:up
# hoặc (Windows)
scripts\mongo-up.bat
# hoặc (Git Bash/mac/Linux)
scripts/mongo-up.sh
```
- Tắt và xóa volume:
```
npm run mongo:down
# hoặc
scripts\mongo-down.bat
scripts/mongo-down.sh
```
- Mongo chạy tại: `mongodb://127.0.0.1:27017`
- Mongo Express UI: `http://localhost:8081`

## Upload ảnh
- Endpoint: `POST /api/upload`
- Form field: `image`
- Trả về: `{ url: "/uploads/<filename>" }`

## Kiểm tra kết nối DB
- Endpoint: `GET /api/health/db` trả về trạng thái kết nối Mongoose (`connected/connecting/...`)

## Authentication (JWT)
- Đăng ký: `POST /api/auth/register` body: `{ email, password, name? }`
- Đăng nhập: `POST /api/auth/login` body: `{ email, password }`
- Lấy thông tin người dùng: `GET /api/me` với header `Authorization: Bearer <token>`
- Seed sẵn admin: email `admin@example.com`, pass `admin123`

## Seed dữ liệu
- Lần chạy đầu, server sẽ seed từ `data/books.json` và `data/categories.json` nếu CSDL trống.
- Chủ động seed (upsert theo `id`):
```
npm run seed
```
- Reseed (xóa collections rồi insert lại):
```
npm run reseed
```
- Users seed: cấu hình trong `data/users.json` (mật khẩu ở dạng plaintext, script sẽ tự hash). Mặc định gồm 1 admin và 4 user với mật khẩu mẫu.

