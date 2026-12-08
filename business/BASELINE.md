# Baseline — hiện trạng sản phẩm & kinh doanh (2026-12-07)

Mọi dòng có nguồn. "Đọc DB" = truy vấn CHỈ ĐỌC qua REST với anon key công khai, chỉ lấy số đếm, không lấy tên/nội dung, lúc 2026-12-07.

## 1. Kinh doanh
| Chỉ số | Giá trị | Nguồn |
|---|---|---|
| Khách trả tiền | **0** | Không có bảng/luồng thanh toán nào trong code (`grep` payment/subscription: không có) |
| Doanh thu | **0đ** | như trên |
| Phỏng vấn khách hàng đã làm | **0** (không tìm thấy ghi chép) | README, HANDOFF, W02_COORDINATION |
| Giá đã đề xuất | Free / Giáo viên Pro 99.000đ/tháng · 790.000đ/năm / Trung tâm 2–4 triệu/năm — **GIẢ THUYẾT** | README §Chiến lược 2026-10-02 |
| Phân khúc đề xuất cũ | Giáo viên tự do / gia sư / trung tâm nhỏ — **GIẢ THUYẾT, chưa kiểm** | README 2026-10-02 |

## 2. Dùng thật (đọc DB)
| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Ván game 30 ngày (từ 2026-11-07) | **230**, trên **21/30 ngày** | 229 ở phòng TJ, 1 ở KIMQUAT (phòng tạo 2026-12-06) |
| Ván có ≥2 người chơi (30 ngày) | **107** | Lớp/nhóm chơi cùng thật, không chỉ TJ thử |
| Người chơi khác nhau (30 ngày) | **≥21** (cận dưới) | API trả tối đa 1.000 dòng kết quả nên có thể thiếu |
| Tổng ván từ đầu | 568 | |
| Phòng game | 4 (TJ, N3SHR, ZTEST, KIMQUAT) | KIMQUAT = chủ phòng riêng ngoài TJ đầu tiên |
| Hồ sơ WordLoop | 4 | Người chơi game không cần hồ sơ |
| Dòng từ vựng | 29.557 | ~7.200 từ khác nhau theo đợt đếm 2026-09-25 |

**Đọc ra:** sản phẩm đã có **tần suất dùng thật** (lớp/nhóm của TJ chơi gần như mỗi ngày) và **một host bên ngoài** vừa nhận phòng riêng. Đây là tín hiệu "có giá trị khi dùng", CHƯA phải tín hiệu "sẵn sàng trả tiền".

## 3. Năng lực sản phẩm có thể bán (đều đã có code trên `main`, trừ khi ghi khác)
- Dán bài/PDF → bộ từ + bài đọc AI + kiểm tra (Nghĩa / Từng câu / Phiếu) + SRS theo Block.
- Game nhiều người kiểu Kahoot trên đúng bộ từ đang học; đề TOEIC trong game; nghĩa 4 ngôn ngữ.
- Phòng riêng cho host ngoài (`game_rooms.host_id`, 🛠 Quản lý phòng, quy định game/Notebook theo phòng) — lên main 2026-12-06.
- Bảng (whiteboard) + chia sẻ màn hình, voice WebRTC, chat, phụ đề CC miễn phí.
- Sảnh 🏠 (danh sách phòng realtime, tạo phòng, thách đấu 1-1, báo lỗi) — **chỉ trên nhánh `feat/lobby-hub`**, chưa lên main.
- GA4 dùng chung `G-6X5S109XKM` với 4 sự kiện game/quiz.

## 4. Nợ kỹ thuật CHẶN việc thu tiền (README 2026-10-02, chưa thấy commit sửa)
1. Đăng nhập = link `?u=<uuid>` không xác minh → chiếm được tài khoản, kể cả admin.
2. RLS `shared_all` mở cho anon trên hầu hết bảng → ai có anon key (công khai) đọc/sửa/xoá được.
3. AI proxy `--no-verify-jwt` → lạm dụng chi phí.
4. Chưa backup, chưa ToS/chính sách riêng tư/hoàn tiền.
→ Có thể **thử nghiệm bán (phỏng vấn, dùng thử, cam kết)** ngay; **nhận tiền** chỉ sau khi sửa 1–4 (ước tính README: 3–6 tuần cho bước B).

## 5. Tài sản tái dùng cho kinh doanh
- `W02_COORDINATION` (private): hồ sơ nghiên cứu EA/DM/IELTS, UX audit, pipeline AGY.
- `sites/` + repo `tj-courses`, `L02-dm-site`, `L04-ea-site`, `L06-ielts-site`, `L07-toeic-site`: các site khoá học công khai — kênh nội dung sẵn có.
- `tools/handoff/` gate (nhánh `handoff/gate`), `TEAM_PROCESS.md`, `BOARD.md`: harness điều phối.
