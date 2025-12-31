# Lọc acc LQ - Web Version

Đây là phiên bản web của ứng dụng lọc tài khoản Liên Quân Mobile với giao diện hiện đại và dễ sử dụng.

## 📋 Tính năng

### Bộ Lọc
- **Tướng**: Lọc theo số lượng tướng (hỗ trợ range, e.g: 1-120)
- **Skins**: Lọc theo số lượng skin (hỗ trợ range)
- **Level**: Lọc theo mức tối thiểu
- **Sò**: Lọc theo số tích lũy
- **Quân Huy**: Lọc theo điểm Quân Huy
- **SS/SSS/ANIME**: Lọc theo số skin SSS/Anime
- **Lần nạp**: Lọc theo số lần nạp tiền
- **Rank**: Lọc theo hạng (Đồng, Bạc, Vàng, Kim Cương, ...)
- **Tình Trạng**: Lọc theo trạng thái tài khoản
- **Facebook**: Kiểm tra trạng thái Facebook (YES/NO)
- **Countries**: Lọc theo quốc gia
- **Presence Flags**: Lọc các tài khoản có/không email, CMND, SĐT, v.v.
- **Quick Search**: Tìm kiếm nhanh theo bất kỳ trường nào

### Thao tác
- **Load file**: Tải dữ liệu từ file `.txt`
- **Paste data**: Dán dữ liệu trực tiếp
- **Run filters**: Chạy bộ lọc
- **Export TXT**: Xuất kết quả thành file `.txt`
- **Export User:Pass**: Xuất cặp username:password
- **Clear output**: Xóa kết quả
- **Reset filters**: Đặt lại tất cả bộ lọc
- **Show filters**: Hiển thị bộ lọc đang kích hoạt

## 🚀 Cách sử dụng

### 1. Khởi chạy
- Mở file `index.html` bằng trình duyệt web (Chrome, Firefox, Edge, Safari, ...)

### 2. Tải dữ liệu
**Cách 1: Load file**
1. Click nút "Load file"
2. Chọn file `.txt` chứa dữ liệu tài khoản
3. Có thể chọn nhiều file cùng lúc

**Cách 2: Paste data**
1. Click nút "Paste data"
2. Dán dữ liệu vào modal
3. Click "Done" để hoàn tất

### 3. Thiết lập bộ lọc
- Nhập các điều kiện lọc ở panel bên trái
- Có thể để trống để bỏ qua bộ lọc đó
- Click "Hiển thị" để xem bộ lọc đang kích hoạt

### 4. Chạy bộ lọc
- Click nút "Run filters"
- Kết quả sẽ hiển thị ở panel "Kết Quả"

### 5. Xuất dữ liệu
- **Export TXT**: Tất cả kết quả được xuất thành file `results.txt`
- **Export User:Pass**: Chỉ cặp username:password được xuất thành file `userpass.txt`

## 📝 Định dạng dữ liệu

Mỗi tài khoản phải là một dòng, hỗ trợ các định dạng:

```
username:password | level:50 | rank:Kim Cương | heroes:120 | skins:500

result = user:pass | Level: 50 | Rank: Kim Cương | Heroes: 120 | Skins: 500

user:pass | lv:50 | Rank: Kim Cương | Hero: 120 | Skin: 500 | Sò: 1000 | QH: 5000 | SS: 10 | SSS: 5 | Anime: 3

Bất kỳ định dạng nào có chứa user:pass và các thông tin khác
```

### Các field được hỗ trợ
- **username/user/user:pass**: Tên tài khoản
- **level/lv**: Mức độ
- **rank**: Hạng
- **heroes/hero**: Số tướng
- **skins/skin**: Số skin
- **Sò/so**: Số tích lũy
- **QH/quân huy**: Quân Huy
- **SS**: Số skin SSS
- **SSS**: Số skin SSS (thay thế)
- **ANIME**: Số skin Anime
- **countries/country**: Quốc gia
- **facebook/fb**: Trạng thái Facebook (YES/NO/LIVE/DIE)
- **status/tình trạng**: Trạng thái tài khoản
- **ban**: Trạng thái ban
- **email**: Có email (YES/NO)
- **cmnd/cccd**: Có CMND
- **authen**: Xác thực
- **sdt**: Có số điện thoại

## 🎨 Giao diện

### Layout
- **Panel trái**: Bộ lọc và các tùy chọn
- **Panel phải**: Dữ liệu đầu vào
- **Giữa**: Nút hành động
- **Dưới**: Kết quả và log

### Tính năng giao diện
- Responsive design (tự điều chỉnh kích thước)
- Dark mode friendly colors
- Smooth animations và transitions
- Modal popup cho paste data
- Log real-time

## 📋 Ví dụ

### Ví dụ 1: Lọc tài khoản full Kim Cương
```
Tướng: 1-120
Skins: 50-
Rank: Kim Cương
Level: >=30
```

### Ví dụ 2: Lọc tài khoản có Facebook
```
Facebook: YES
Level: >=20
```

### Ví dụ 3: Quick search
```
Quick search: Kim Cương
```
Tìm tất cả dòng chứa "Kim Cương"

## 🛠️ Hỗ trợ Range

### Các cách viết range
```
1-120          # Từ 1 đến 120
>=50           # Từ 50 trở lên
>50            # Lớn hơn 50
<=100          # Tối đa 100
<100           # Nhỏ hơn 100
50             # Tối thiểu 50 (mặc định)
=100           # Chính xác 100
50,100-200     # Nhiều range cùng lúc
```

## 🔧 Công nghệ

- **HTML5**: Cấu trúc giao diện
- **CSS3**: Styling và responsive design
- **Vanilla JavaScript**: Không cần framework/library

## 📱 Trình duyệt hỗ trợ

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 💾 Yêu cầu

- Trình duyệt hiện đại với hỗ trợ ES6
- JavaScript được bật
- Không cần cài đặt hoặc máy chủ

## 📄 Giấy phép

Miễn phí sử dụng và phân phối

## 🤝 Đóng góp

Nếu bạn tìm thấy bug hoặc muốn thêm tính năng, vui lòng liên hệ hoặc tạo issue.

## 📞 Hỗ trợ

Nếu bạn có bất kỳ câu hỏi hoặc gặp sự cố, vui lòng:
1. Kiểm tra phần "Log" để xem thông báo lỗi
2. Kiểm tra định dạng dữ liệu đầu vào
3. Thử reset bộ lọc và chạy lại

---

**Phiên bản**: 1.0  
**Cập nhật lần cuối**: 2025-12-31
