# IELTS Speaking PDF (notebook "PDF file > IELTS")

100 chủ đề IELTS Speaking, mỗi chủ đề 1 file PDF 7 trang (Part 1, cue card + sơ đồ ghi chú, Part 3,
từ vựng, bài nói mẫu Part 2 tô màu mở đầu / từ nối / câu giờ, mẫu Part 3, "Bí kíp nói lưu loát" 1/10…10/10 xoay vòng).

- Nội dung: `data/01.txt` … `data/10.txt` (mỗi file 10 chủ đề = 1 Page). Định dạng dòng ghi ở đầu `build.js`.
- Dựng PDF: cần font Poppins ở `fonts/` + `fonts/local.css` (tải từ Google Fonts, không commit), rồi `node build.js` → `out/`.
  Script tự kiểm: đủ mục, trùng câu hỏi, tràn trang.
- Tải lên kệ 📁 (R2, Worker tj-shelf): `python3 upload_shelf.py` → thư mục `PDF file/IELTS Speaking/Nhom NN - …`.
- Dòng Supabase: `python3 mkrows.py` → `out/rows.json` (notebook `nb_pdf_ielts`, section `nb_pdf_ielts_s1`,
  pages `nb_pdf_ielts_p01..p10`, blocks `nb_pdf_ielts_t001..t100`, meta.officialUrl + meta.toc).
- Các đường dẫn `/tmp/ie/...` trong script là chỗ làm tạm lúc dựng; sửa lại nếu chạy ở chỗ khác.
