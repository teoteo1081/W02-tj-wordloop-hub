# Quy cách soạn Notebook bài đọc + từ vựng (data/notebooks/*.json)

Khuôn JSON ghi ở đầu `tools/notebooks/check.js`. Phải chạy `node tools/notebooks/check.js <file>` ra **ĐẠT HẾT**.

**Bài đọc (`marked`)**
- Tiếng Anh B2-C1, tự viết bằng lời của mình, 480-560 chữ, 4-6 đoạn ngăn bằng dòng trống. Có ý chính, ví dụ cụ thể, và chỗ giới hạn/tranh cãi. Đọc như bài báo giải thích hay, không như dàn ý. Không chép quá 8 từ liền nhau từ nguồn.
- 10 từ/cụm cần học, mỗi từ nằm trong MỘT CÂU RIÊNG, bọc `[từ]` đúng 1 lần, viết trong câu y hệt `term` (chọn dạng từ sao cho đúng ngữ pháp, không viết hoa đầu câu).
- Bộ tách câu cắt ở mọi dấu `.` `!` `?`: trong câu có từ bọc ngoặc KHÔNG dùng chữ viết tắt có chấm (U.S., e.g., Mr., Sec.) và KHÔNG dùng số thập phân. Cả bài nên tránh luôn (viết "7 and a half percent", "section 6694", "US"). Không dùng gạch dài — hay –.
- Mở bài và cấu trúc 8 bài phải khác nhau. Không câu mẫu lặp, không tổng kết sáo.

**`vi`**: khoá = term chữ thường; giá trị = bản dịch tiếng Việt tự nhiên của TRỌN câu chứa từ đó.
**`words`**: `pos` (noun, verb, adjective, phrase…), `ipa` giọng Mỹ, `level` (B2/C1/C2), `def_en` 6-20 từ, dễ hiểu, không chứa chính từ đó, đúng nghĩa trong bài; `meaning_vi` ngắn; `meaning_zh` giản thể ngắn; `meaning_es` ngắn. Không ngoặc đơn, không ghi chú, 10 nghĩa khác nhau rõ ràng (chúng thành đáp án trắc nghiệm của nhau).
**`sources`**: chỉ trang đã thật sự mở được và đọc; ưu tiên nguồn gốc (bài báo khoa học, trang chính thức). Không bịa URL.
**`facts`**: mỗi con số, ngày, tên người, khẳng định kiểm được trong bài đều có 1 dòng `{claim, url}` trỏ tới trang chứa nó. Không tìm được nguồn thì bỏ khẳng định đó khỏi bài.
