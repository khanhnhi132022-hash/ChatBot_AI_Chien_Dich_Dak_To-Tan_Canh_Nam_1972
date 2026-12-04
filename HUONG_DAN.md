# Hướng dẫn sử dụng chatbot Đăk Tô – Tân Cảnh 1972

## Cài đặt
1. Giữ các tệp cùng một thư mục: `index.html`, `style.css`, `script.js`, `database.json`, `database.js`.
2. Nhấp đúp `index.html` để mở bằng trình duyệt. Không cần Internet, máy chủ hay API. Có thể sao chép thư mục sang máy khác hoặc USB để dùng ngoại tuyến.

## Cách hoạt động (không dùng AI tạo sinh)
Mỗi câu hỏi được chấm điểm với từng mục trong cơ sở dữ liệu bằng 3 phương pháp kết hợp: (1) khớp cụm từ khóa; (2) mở rộng từ đồng nghĩa (bảng `SYN` trong `script.js`); (3) so độ tương đồng với các câu hỏi mẫu và độ phủ từ khóa. Điểm thấp hơn ngưỡng thì bot trả lời bằng câu xin lỗi chuẩn. Câu trả lời lấy nguyên văn/sát nguyên văn từ tư liệu, kèm nguồn (Mục) và gợi ý câu hỏi liên quan.

## Bổ sung, cập nhật dữ liệu
1. Mở `database.json`, thêm một mục theo mẫu: `id`, `tieu_de`, `tu_khoa` (cụm từ khóa), `cau_hoi` (các câu hỏi mẫu), `tra_loi` (dùng `\n- ` để xuống dòng gạch đầu), `nguon`.
2. Tạo lại `database.js` (bản dùng khi mở trực tiếp tệp), chạy trong thư mục:
   `node -e "const fs=require('fs');fs.writeFileSync('database.js','window.DATABASE='+JSON.stringify(JSON.parse(fs.readFileSync('database.json','utf8')))+';')"`
3. Chạy `node test.js` để kiểm tra; thêm ca kiểm thử mới vào mảng `cases`.
4. Nếu bot trả lời nhầm một chủ đề ngoài tư liệu, thêm cụm từ đó vào `OUT_OF_SCOPE` trong `script.js`.

## Giới hạn cần biết
- Tư liệu gốc không có số trang nên nguồn được ghi theo **Mục** của tài liệu.
- Bot chỉ trả lời trong phạm vi tư liệu; không bổ sung kiến thức ngoài để bảo đảm chính xác lịch sử.
