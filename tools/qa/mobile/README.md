# Bài tự thử Game/Bảng trên điện thoại và máy tính (2026-12-19, game v492)

Chạy từ thư mục này: `node notebook_pages.js`. Không cần bật server: `h.js` tự phục vụ file trong repo.

An toàn: phòng giả `ZZ_QA_1219`, realtime giả, Supabase chỉ ĐỌC thật (mọi lệnh ghi bị chặn), không vào phòng "TJ". Bài mới phải đi qua `h.js`.

Biến môi trường: `WK=1` = lõi Safari (hồ sơ iPhone 13), không đặt = Chrome; `PH=1` = host dùng điện thoại (bài `notebook_pages`); `W=360` = bề rộng điện thoại; `REPO=<thư mục>` = thử một bản khác để so; `SHOTS=<thư mục>` = nơi lưu ảnh chụp (mặc định thư mục tạm của máy). Đường dẫn Playwright trong `h.js` là của máy TJ.

| File | Thử gì |
|---|---|
| `dong_bo_host.js` (`phone` = host điện thoại) | Host đổi bài/màn, người chơi theo kịp |
| `notebook_pages.js` | Cột Pages đi cùng Notebook khi Bảng đang mở |
| `mang_cham.js` | Bấm Game khi kho tải chậm 9 giây |
| `chon_the_bai.js` | Chọn thẻ TOEIC/EA/…, chọn bài, Bảng |
| `bang_tieng_me_de.js`, `ep_tieng.js` | Tiếng mẹ đẻ trên Bảng, ma trận 🔒 ép tiếng |
| `toeic_bo_cuc.js` | Đáp án TOEIC không bị thanh chat che |
| `speaking_gio.js`, `speaking_gio_webkit.js` | Đồng hồ 11 câu Speaking |
| `thoi_gian_mo.js` | Đo thời gian mở web |

Lưu ý: app mở 3–20 giây trong bộ thử, nên một dòng SAI lẻ có thể do chờ chưa đủ; chạy lại trước khi kết luận. Không giả lập được: giọng đọc và micro của iPhone thật.
