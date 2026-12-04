/* ===== BỘ MÁY TRA CỨU (không dùng AI, không cần Internet) ===== */
const FALLBACK = "Xin lỗi! Hiện tại tư liệu được cung cấp chưa có thông tin chính xác về nội dung này. Bạn vui lòng đặt câu hỏi khác hoặc tham khảo thêm nguồn tài liệu lịch sử đáng tin cậy.";
const THRESHOLD = 3.2;
// Chủ đề dễ trùng từ khóa nhưng nằm ngoài tư liệu: thêm vào đây khi phát hiện trả lời nhầm
const OUT_OF_SCOPE = ["dien bien phu"];
const STOP = new Set("la gi nao the cua o tai nhu co khong bao nhieu hay va trong nam duoc cho voi ve nay do ma thi bi tu den cac nhung mot khi".split(" "));
// Nhóm từ đồng nghĩa / cách hỏi khác nhau: gặp một từ trong nhóm thì thêm cả nhóm vào truy vấn
const SYN = [
  ["chi huy","tu lenh","dung dau","chinh uy"],["ket qua","thanh qua","thu duoc","thang loi"],
  ["y nghia","tam quan trong","gia tri","tac dong","anh huong"],["don vi","luc luong","trung doan","su doan","tham gia"],
  ["vu khi","trang bi","khi tai","xe tang"],["o dau","vi tri","dia diem","nam o"],
  ["dien bien","trinh tu","giai doan","dien ra the nao"],["di tich","khu di tich","bao tang"],
  ["ai","nhan vat","la nguoi nao"],["hy sinh","anh dung","tu tran"],["giai thich","thuat ngu","nghia la"]
];
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g," ").trim();
const tok = s => norm(s).split(" ").filter(t => t && !STOP.has(t));

function build(db) {
  const df = {};
  db.forEach(e => {
    e._k = e.tu_khoa.map(norm);
    e._q = [e.tieu_de, ...e.cau_hoi].map(tok);
    e._v = new Set([...e._q.flat(), ...e._k.flatMap(k => k.split(" "))]);
    e._v.forEach(t => df[t] = (df[t] || 0) + 1);
  });
  const idf = t => Math.log(1 + db.length / (df[t] || 0.5));
  return { db, idf };
}

function search(idx, question) {
  const n = norm(question), padded = " " + n + " ";
  const qt = tok(question), qset = new Set(qt);
  SYN.forEach(g => { if (g.some(w => padded.includes(" " + w + " "))) g.forEach(w => w.split(" ").forEach(t => qset.add(t))); });
  const total = qt.reduce((s, t) => s + idx.idf(t), 0) || 1;
  const scored = idx.db.map(e => {
    // 1) từ khóa: cụm càng dài điểm càng cao
    let kw = 0;
    e._k.forEach(k => { if (padded.includes(" " + k + " ")) kw += 2 + 1.5 * k.split(" ").length; });
    // 2) độ tương đồng với câu hỏi mẫu (cosine có trọng số IDF)
    let sim = 0;
    e._q.forEach(q => {
      const inter = q.filter(t => qset.has(t)).reduce((s, t) => s + idx.idf(t), 0);
      const dn = Math.sqrt(q.reduce((s, t) => s + idx.idf(t), 0) * total) || 1;
      sim = Math.max(sim, inter / dn);
    });
    // 3) độ phủ: tỉ lệ từ quan trọng của câu hỏi có mặt trong dữ liệu mục
    const cov = qt.filter(t => e._v.has(t)).reduce((s, t) => s + idx.idf(t), 0) / total;
    // độ phủ quá thấp: câu hỏi chứa nhiều từ lạ với tư liệu (ví dụ nói về chủ đề khác) → không trả lời
    return { e, score: cov < 0.45 ? 0 : kw + 4 * sim + 3 * cov };
  }).sort((a, b) => b.score - a.score);
  const best = scored[0];
  if (!n || best.score < THRESHOLD || OUT_OF_SCOPE.some(w => padded.includes(" " + w + " "))) return { found: false, text: FALLBACK };
  const related = scored.slice(1, 3).filter(r => r.score >= THRESHOLD && r.score >= 0.6 * best.score).map(r => r.e);
  return { found: true, entry: best.e, score: best.score, related };
}
if (typeof module !== "undefined") module.exports = { build, search, norm };

/* ===== GIAO DIỆN ===== */
if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  const SUGGEST = ["Chiến thắng Đăk Tô – Tân Cảnh diễn ra khi nào?","Vành đai thép là gì?","Ai chỉ huy phía Quân giải phóng?","Kíp xe tăng 377 gồm những ai?","Kết quả của chiến thắng là gì?","Ý nghĩa của chiến thắng?","Di tích hiện nay thuộc địa phương nào?"];
  let idx, history = [];
  try { history = JSON.parse(sessionStorage.getItem("hist") || "[]"); } catch (e) {}

  function addMsg(role, content, save = true) {
    const m = document.createElement("div"); m.className = "msg " + role;
    if (typeof content === "string") content = { text: content };
    content.text.split("\n").forEach(line => {
      const p = document.createElement("p"); p.textContent = line.startsWith("- ") ? "• " + line.slice(2) : line; m.appendChild(p);
    });
    if (content.nguon) { const s = document.createElement("small"); s.textContent = "Nguồn: Tư liệu lịch sử chuẩn hóa – " + content.nguon; m.appendChild(s); }
    if (content.related && content.related.length) {
      const r = document.createElement("div"); r.className = "chips"; r.append("Có thể bạn quan tâm: ");
      content.related.forEach(q => r.appendChild(chip(q)));
      m.appendChild(r);
    }
    $("chat").appendChild(m); $("chat").scrollTop = $("chat").scrollHeight;
    if (save) { history.push({ role, content }); try { sessionStorage.setItem("hist", JSON.stringify(history)); } catch (e) {} }
  }
  const chip = q => { const b = document.createElement("button"); b.className = "chip"; b.textContent = q; b.onclick = () => ask(q); return b; };

  function ask(q) {
    q = q.trim(); if (!q || !idx) return;
    addMsg("user", q);
    const r = search(idx, q);
    addMsg("bot", r.found ? { text: r.entry.tra_loi, nguon: r.entry.nguon, related: r.related.map(e => e.cau_hoi[0]) } : r.text);
  }

  function start(db) {
    idx = build(db);
    if ($("suggest")) SUGGEST.forEach(q => $("suggest").appendChild(chip(q)));
    if (history.length) history.forEach(h => addMsg(h.role, h.content, false));
    else addMsg("bot", "Xin chào! Tôi là trợ lý tra cứu về Chiến thắng Đăk Tô – Tân Cảnh năm 1972. Tôi chỉ trả lời dựa trên tư liệu đã được cung cấp. Bạn muốn tìm hiểu nội dung nào?");
  }
  $("form").onsubmit = e => { e.preventDefault(); ask($("input").value); $("input").value = ""; };
  $("clear").onclick = () => { history = []; sessionStorage.removeItem("hist"); $("chat").innerHTML = ""; addMsg("bot", "Đã xóa lịch sử hội thoại. Mời bạn đặt câu hỏi mới.", false); };
  // Ưu tiên đọc database.json (khi chạy qua máy chủ); mở trực tiếp file thì dùng database.js
  fetch("database.json").then(r => r.json()).catch(() => window.DATABASE).then(start);
}
