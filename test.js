// Chạy: node test.js  — kiểm tra nhiều cách hỏi cùng một nội dung
const { build, search } = require("./script.js");
const idx = build(require("./database.json"));
const cases = [
 ["Chiến thắng Đăk Tô – Tân Cảnh diễn ra vào năm nào?","tong-quan"],["Chiến dịch Bắc Tây Nguyên bắt đầu và kết thúc khi nào","tong-quan"],
 ["Đăk Tô Tân Cảnh ở đâu vậy?","vi-tri"],["Khu vực này cách Kon Tum bao xa?","vi-tri"],
 ["vanh dai thep la gi","vanh-dai-thep"],["Hệ thống phòng thủ của địch gồm những gì","vanh-dai-thep"],
 ["Căn cứ E42 có gì đặc biệt?","e42"],["Sân bay Phượng Hoàng nằm đâu","dak-to-2"],
 ["Ai chỉ huy phía quân giải phóng?","chi-huy-ta"],["Tư lệnh Mặt trận B3 là ai?","chi-huy-ta"],
 ["Quân ta có những đơn vị nào tham gia?","don-vi-ta"],["Trung đoàn nào đánh E42?","don-vi-ta"],
 ["Quân ta dùng vũ khí gì?","vu-khi-ta"],["Tư lệnh Sư đoàn 22 là ai?","le-duc-dat"],
 ["Điểm cao 1015 bị chiếm ngày nào?","tuyen-ngoai"],["Mấy giờ thì làm chủ căn cứ E42?","gd2"],
 ["Giai đoạn 3 diễn ra thế nào","gd3"],["Đăk Tô 2 được giải phóng khi nào","gd3"],
 ["Kíp xe tăng 377 gồm những ai?","kip-377"],["Nguyễn Nhân Triển quê ở đâu","kip-377"],
 ["Xe tăng 377 bắn cháy bao nhiêu xe địch?","chien-cong-377"],["Xe tăng 377 là bảo vật quốc gia không?","vinh-danh-377"],
 ["Kết quả của chiến thắng là gì?","ket-qua"],["Thành quả đạt được sau trận đánh?","ket-qua"],
 ["Chiến thắng có ý nghĩa như thế nào?","y-nghia"],["Tầm quan trọng của chiến thắng","y-nghia"],
 ["Nghệ thuật quân sự của trận đánh?","nghe-thuat"],["Hiện nay di tích thuộc tỉnh nào?","dia-gioi"],
 ["Cụm cứ điểm liên hoàn nghĩa là gì","tn-cum-cu-diem"],["Việt Nam hóa chiến tranh là gì?","tn-vn-hoa"],
 ["Hoàng Minh Thảo là ai?","hoang-minh-thao"],["Ai bị bắt sống ở Tân Cảnh?","vi-van-binh"],
 ["Giá bitcoin hôm nay bao nhiêu?",null],["Trận Điện Biên Phủ diễn ra năm nào?",null]
];
let ok = 0;
cases.forEach(([q, exp]) => {
  const r = search(idx, q), got = r.found ? r.entry.id : null, pass = got === exp; if (pass) ok++;
  console.log((pass ? "ĐẠT " : "SAI  ") + q + "  →  " + got + (pass ? "" : "  (mong đợi: " + exp + ")") + (r.found ? "  [" + r.score.toFixed(1) + "]" : ""));
});
console.log(`\nKết quả: ${ok}/${cases.length}`);
