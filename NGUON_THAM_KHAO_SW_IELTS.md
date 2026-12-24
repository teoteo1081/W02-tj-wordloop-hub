# NGUON_THAM_KHAO_SW_IELTS.md — nguồn tham khảo cho TOEIC Speaking/Writing và IELTS (khảo sát 2026-10-14)

> Mục đích: TJ muốn thêm thẻ "TOEIC S&W" và IELTS vào WordLoop (kế hoạch ở `PLAN_TONG.md` mục 4). File này ghi LINK nguồn, đã khảo sát được gì, lấy được gì bằng Python, và giới hạn bản quyền để máy/phiên khác hiểu ngay.
> **Nội dung các trang này có bản quyền của chủ trang.** Bản tải về chỉ để ở máy (`Desktop\TJ\_work\sw_research\pages\`), KHÔNG commit lên repo công khai. Trong game ưu tiên đề do AI sinh theo đúng dạng; trang web/sách chỉ làm bộ mẫu để hiệu chỉnh bộ chấm.

## 1. Nguồn đã khảo sát
| Nguồn | Nội dung | Kích thước chữ | Lấy bằng Python? |
|---|---|---|---|
| https://prepedu.com/vi/blog/de-thi-toeic-speaking-co-dap-an | **10 đề mẫu TOEIC Speaking + đáp án gợi ý** | ~65.000 ký tự ≈ 21.600 token, 58 ảnh | **Có — phần lớn là chữ** (cắt theo "Đề N" / "Câu N") |
| https://prepedu.com/vi/blog/de-thi-toeic-writing | **3 đề TOEIC Writing + đáp án** (Q1–5 ảnh, Q6–7 thư, Q8 bài luận), bảng tiêu chí chấm | ~20.400 ký tự ≈ 6.800 token, 48 ảnh | Chữ có; **Q1–5 nằm trong ảnh** (cần OCR/xem ảnh) |
| https://study4.com/posts/2774/tong-hop-de-thi-toeic-writing-co-dap-an/ | Tổng hợp đề TOEIC Writing có lời giải | ~19.000 ký tự ≈ 5.900 token, 48 ảnh | Chữ ít, nội dung chính ở ảnh |
| https://study4.com/posts/259/cau-truc-de-thi-ielts-chi-tiet-va-chuan-nhat-2023/ | Cấu trúc đề IELTS (Listening/Reading/Writing/Speaking, dạng câu, thời gian) | ~20.000 ký tự ≈ 6.300 token, 52 ảnh | Có (chữ) — đã dùng để đối chiếu thiết kế |
| https://prepedu.com/vi/blog/ielts-speaking-part-3-noisy-place (và `…-shopping-online-shopping`) | IELTS Speaking Part 3 theo chủ đề: câu hỏi + trả lời mẫu | ~12.000 ký tự ≈ 4.000 token/trang | Có (chữ) |
| https://prepedu.com/vi/ielts/test-practice (+ `ielts-writing-latest-real-tests-quarter-iv2025-306`, `ielts-speaking-forecast-quarter-iii2026-440`) | Trang liệt kê bộ đề IELTS: Writing = loại biểu đồ Task 1 + dạng bài Task 2; Speaking forecast = chủ đề + thẻ Part 2 | ~5.000 ký tự/trang | Chỉ **danh sách chủ đề/dạng bài** (nội dung đề chi tiết nằm sau đăng nhập/gói Pro → không lấy) |
| Sách NTV TOEIC Speaking/Writing (scan) | `Project\L07-toeic\SPEAKING & WRITING\` (PDF 292 + 104 + 202 trang, audio ~136 MB) | — | OCR (tesseract), bản quyền, không commit |

Các trang liên quan khác của prepedu (cấu trúc đề, thang điểm, từng Part): `/vi/blog/cau-truc-de-thi-toeic-speaking-and-writing`, `/vi/blog/thang-diem-toeic-writing`, `/vi/blog/toeic-writing-part-1`, `…part-2`, `…question-8-toeic-writing-part-3`, `/vi/blog/toeic-speaking-part-1-read-a-text-aloud`, `…-mo-ta-tranh-describe-a-picture-part-2`, `…part-3`, `…part-4`, `…question-11`, `/vi/blog/lo-trinh-toeic-speaking-and-writing`.

## 2. Trang Speaking prepedu — cấu trúc lấy được (đếm bằng Python)
- 10 đề mẫu × 5 dạng. Chữ theo từng dạng: Read a text aloud (**~20 đoạn đọc**), Describe a picture (ảnh ở dạng ảnh + đáp án chữ), Respond to questions (**30 câu hỏi** kèm tình huống), Respond using information (bảng thông tin — kiểm xem là chữ hay ảnh trước khi dựng), Express an opinion (**10 đề ý kiến**), mỗi dạng có "Đáp án gợi ý".
- **Lưu ý đánh số:** trang gọi "câu 3,4 = Describe a picture; câu 5,6,7 = Respond to questions; câu 8,9,10 = Respond using information; câu 11 = Express an opinion" — KHÔNG khớp chuẩn ETS (11 câu: Q1–2 đọc to; Q3 tả ảnh; Q4–6 trả lời; Q7–9 thông tin; Q10 giải pháp "Propose a solution"; Q11 ý kiến) và không thấy dạng Propose a solution. Đối chiếu với sách NTV trước khi dùng.
- Dùng được vào: kho đoạn đọc to cho shadowing (`js/readalong.js`), bộ câu hỏi Part 4–6, đề ý kiến Q11, **bộ mẫu để hiệu chỉnh bộ chấm Nói**.

## 3. Trang Writing prepedu
- 3 đề đầy đủ (Q1–5 tả ảnh có 2 từ gợi ý; Q6–7 trả lời yêu cầu bằng văn bản; Q8 bài luận) + đáp án + bảng tiêu chí (ngữ pháp, liên quan tranh; chất lượng và đa dạng câu, từ vựng, tổ chức ý). Chỉ 3 đề nên **dùng làm bộ mẫu hiệu chỉnh**, không đủ làm kho đề → đề Viết nên do AI sinh theo đúng dạng.

## 4. IELTS
- Cấu trúc đã xác nhận (study4): Listening 4 phần×10 câu/30 phút; Reading 3 bài/40 câu/60 phút; Writing 60 phút (Task 1 150 từ ≈ 20 phút chiếm 1/3 điểm, Task 2 250 từ ≈ 40 phút chiếm 2/3); Speaking 11–14 phút (Part 1 phỏng vấn, Part 2 thuyết trình theo thẻ gợi ý, Part 3 thảo luận). Academic và General khác ở Reading và Writing Task 1.
- Prepedu IELTS: bài blog Speaking Part 3 theo chủ đề có câu hỏi + trả lời mẫu (lấy được bằng Python); mục `test-practice` chỉ hé lộ **tên chủ đề/dạng bài** (rất hợp làm *ngân hàng chủ đề* cho AI sinh đề: Task 1 = loại biểu đồ, Task 2 = advantages/causes–solutions/discussion…, Speaking Part 2 = chủ đề thẻ gợi ý).

### 4b. Đợt soạn thêm 2026-12-23 (Speaking 51-70, Writing 14-23, Reading 3-4, Listening 3-4)
- Chủ đề Speaking (danh sách do thí sinh kể lại, KHÔNG chính thức): https://ielts9.io/blog/ielts-speaking-cue-cards-september-december-2026 · https://resources.cathoven.com/ielts-speaking/topics-2026 · https://www.ieltsworldly.com/september-to-december-speaking-cue-cards-topics-questions/
- Chủ đề/dạng Writing (cũng do thí sinh kể lại): https://ieltswritingpractice.app/recent-ielts-writing-questions/ · https://www.ieltsworldly.com/recent-ielts-questions-topics/ · https://allthingsielts.com/recent-exam-questions.php
- Cấu trúc Reading/Listening: trang chính thức https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-reading (và `…-format-listening`)
- Chỉ lấy chủ đề và dạng bài; bài đọc, kịch bản nghe, câu hỏi, số liệu, hình đều tự soạn. Reading/Listening 3-4 đã cho một agent làm thử không xem đáp án.
- Bản đầy đủ nằm ở bảng Supabase `ielts_sets` (`tools/sw/ielts_sets.sql`, đối chiếu: `node tools/sw/ielts_push.js check`). App hiện vẫn đọc file trong repo.

### 4c. Chủ đề đã ra thi + đề mẫu chính thức (2026-12-24, bảng Supabase `ielts_topics`)
- IELTS **không công bố đề thật** các năm trước. Bảng có 201 dòng: 177 chủ đề thí sinh kể lại trong năm 2026 (Speaking 81, Writing 64, Reading 21, Listening 11) và 24 link đề mẫu chính thức trên ielts.org.
- Chỉ ghi chủ đề tóm bằng lời mình (Anh + Việt), dạng câu, khoảng ngày, nguồn. KHÔNG chép câu hỏi, bài đọc, audio. Các dòng SimplyIELTS tháng 5 và quý 1 độ tin cậy thấp (ghi ở cột `note`).
- File: `tools/sw/ielts_topics.sql`, `tools/sw/ielts_topics.json`; đối chiếu: `node tools/sw/ielts_topics_check.js`. App CHƯA đọc bảng này; dùng làm nguồn chủ đề khi soạn đề mới.

### 4d. Đề Đọc 5-6 và Nghe 5-6 (2026-12-24)
- Chủ đề/dạng câu lấy từ `ielts_topics` (4c): https://simplyielts.com/recent-ielts-exam-questions-september-2026/ · https://simplyielts.com/recent-ielts-academic-reading-passages-may-2026-topics-and-question-types/ · https://simplyielts.com/recent-ielts-academic-reading-passages-q1-2026-quarterly-topic-review/ · https://allthingsielts.com/recent-exam-questions.php
- Bài đọc, kịch bản, câu hỏi, bản đồ tự soạn. Hai agent làm thử không xem đáp án: Nghe 80/80, Đọc 79/80 (câu lệch đã viết lại); các góp ý về câu mơ hồ và chi tiết thực tế đã sửa, số liệu thực tế soát bằng kiến thức của agent, chưa tra từng nguồn.

## 5. Bản quyền và quy tắc dùng
- `prepedu.com/robots.txt` ghi `Content-Signal: search=yes, ai-input=yes, ai-train=no` → **không dùng nội dung để huấn luyện mô hình**; chỉ đọc/tham khảo cho cá nhân. Không cào nhiều trang, không đăng lại.
- Quy tắc cho dự án: không commit nội dung tải về; nếu cần lưu đề mẫu cho game, để ở Supabase bảng riêng tư; nguồn chính của đề S&W/IELTS trong game là **đề AI sinh** + đề tự soạn.

## 6. Cách lấy tiếp (Python, gần như 0 token Claude)
```
python tools/sw-research/fetch_page.py <url> pages      # tải trang, in kích thước + mục lục + link liên quan
```
- Chữ sạch ra `pages/<slug>.txt`; tách theo "Đề N" / "Câu N" bằng regex để dựng JSON mẫu.
- Ảnh trong trang: tải về rồi OCR bằng tesseract (như quy trình ETS 2023, xem `tools/ets2023/QUY_TRINH_NAP_DE.md`), chỉ dùng Claude xem vài ảnh để kiểm.
- Dự trù: đọc cả trang bằng Claude ≈ 6–22 nghìn token (chữ) + ~1,5 nghìn mỗi ảnh; làm bằng Python ≈ 2–4 nghìn token cho mỗi nguồn (chạy + xem báo cáo).
