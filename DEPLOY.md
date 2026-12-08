# Hướng dẫn đưa website Xe & Ống Kính lên Online (GitHub + Supabase + Vercel)

## Bước 1: Tạo Database & Kho ảnh trên Supabase (Miễn phí)
1. Truy cập https://supabase.com và đăng nhập bằng tài khoản **GitHub**.
2. Chọn **New Project**, đặt tên (VD: `xe-va-ong-kinh`), chọn Region là **Southeast Asia (Singapore)** để tải nhanh tại Việt Nam.
3. Mở mục **SQL Editor** → tạo query mới → dán toàn bộ nội dung file `supabase/schema.sql` → bấm **Run**.
4. Tạo tài khoản cho các nhân sự Admin:
   - Vào **Authentication → Providers → Email**: tắt **Allow new users to sign up** (nếu muốn chỉ Admin tự cấp tài khoản, không cho người lạ đăng ký).
   - Vào **Authentication → Users → Add user → Create new user**: nhập Email + Mật khẩu cho từng nhân sự Admin (bật **Auto Confirm User**).
5. Lấy thông tin kết nối tại **Project Settings → API**:
   - `Project URL` (`VITE_SUPABASE_URL`)
   - `anon public key` (`VITE_SUPABASE_ANON_KEY`)

## Bước 2: Đẩy mã nguồn lên GitHub
Trong thư mục dự án, chạy:
```bash
git init
git add .
git commit -m "Initial portfolio Xe & Ong Kinh"
git branch -M main
git remote add origin https://github.com/TEN_CUA_BAN/xe-va-ong-kinh.git
git push -u origin main
```

## Bước 3: Deploy lên Vercel (Miễn phí + tự động HTTPS)
1. Truy cập https://vercel.com và đăng nhập bằng **GitHub**.
2. Bấm **Add New → Project** → chọn repo `xe-va-ong-kinh`.
3. Ở mục **Environment Variables**, thêm 2 biến đã lấy ở Bước 1:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Bấm **Deploy** (~30 giây là có link website online).

## Cách sử dụng Video nhúng (0 MB dung lượng)
- Đăng video lên **YouTube** (công khai hoặc *Không công khai / Unlisted*) hoặc **Vimeo**.
- Vào **Trang quản trị (`/#/admin`) → Quản lý dự án → Cài đặt dự án** → dán link video vào ô **Video nhúng tự động phát**.
- Website tự động chuyển sang dạng nhúng **tự chạy, tắt tiếng mặc định và lặp lại**, không tốn dung lượng database hay Storage.
