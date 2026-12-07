# Harness điều phối AI — Business Pilot

Tái dùng harness có sẵn, không dựng lại: `TEAM_PROCESS.md` (3 cổng tiền kiểm / làm / hậu kiểm), `BOARD.md` (bảng nhận việc), `HANDOFF.md` (checkpoint tạm), skill `execution-contract`, `risk-adaptive-audit`, `rubric-engineering`, `/qa`. File này chỉ thêm phần riêng cho làn kinh doanh.

## 1. Vai trò → người làm thật (không giả vờ có agent)
| Vai | Phiên này | Ghi chú |
|---|---|---|
| Lead Orchestrator, Product Manager, Software Engineer, Finance/Payment, CRM/CX, Business Strategist | Claude Code chính (Opus 5.5) | Một agent gánh nhiều vai; tách bạch bằng bước kiểm độc lập |
| Market Researcher + Customer Acquisition (tìm prospect) | Subagent nghiên cứu (general-purpose, chạy nền) | Ghi vào repo PRIVATE `W02_COORDINATION/business/` |
| Security Reviewer + Independent Auditor | Subagent kiểm định riêng, KHÔNG được sửa code | Chấm PASS/FAIL/BLOCKED/UNKNOWN vào `AUDIT.md` |
| Digital Marketing (nội dung, UTM, landing) | Claude chính — bản nháp; TJ duyệt trước khi đăng | Không đăng bài/nhắn ai |
| Codex / Antigravity | **Chưa chạy gì trong pilot này** | Prompt giao việc sẵn ở §5 |

## 2. Hợp đồng thực thi (mẫu ngắn, dùng cho mọi việc)
```
VIỆC: <một câu>        NGƯỜI LÀM: <agent>        NGƯỜI KIỂM: <agent khác>
ĐẦU RA: <file/đường dẫn>
ĐẠT KHI: <tiêu chí đo được, ≤5 dòng>
BẰNG CHỨNG: <lệnh chạy được / link nguồn / ảnh chụp>
KHÔNG ĐƯỢC: <ranh giới — xem README §2>
LEO THANG KHI: <điều kiện phải hỏi TJ>
```

## 3. Rubric nghiệm thu (theo loại việc)
| Loại | PASS khi | FAIL khi |
|---|---|---|
| Code (lib) | `node business/tests/run.js` 0 FAIL; mỗi ca lỗi bắt buộc (sai chữ ký, trùng, sai tiền, kích hoạt trái phép, hết hạn, hoàn tiền) có assert riêng; kiểm định viên đổi thử 1 dòng logic thì test phải bắt được | Có ca bắt buộc không assert, hoặc test xanh dù logic bị phá |
| Giao diện | Mở được ở 1280px và 390px không tràn ngang; số liệu mô phỏng có nhãn; không lỗi console | Số mô phỏng không nhãn; tràn ngang; lỗi JS |
| Nghiên cứu | Mỗi con số có URL + ngày truy cập + nhãn VERIFIED/ASSUMPTION; kiểm ngẫu nhiên 5 URL thì nội dung khớp | Có số/khách bịa, URL chết, trích không khớp |
| Prospect | Chỉ tổ chức/trang công khai; bằng chứng nhu cầu đọc được ở nguồn; không thông tin cá nhân | Có SĐT/email cá nhân, bịa, hoặc nằm trong repo public |
| Tài liệu | Người mới đọc README là làm tiếp được, không cần hỏi lại TJ | Thiếu đường chạy test, thiếu ranh giới |

**Verdict:** PASS (đủ bằng chứng, người kiểm ≠ người làm) · FAIL (kiểm ra lỗi, ghi lỗi) · BLOCKED (chờ TJ/điều kiện ngoài, ghi chờ gì) · UNKNOWN (chưa kiểm được). Không bao giờ ghi PASS khi chính người làm tự chấm.

## 4. Khôi phục & checkpoint
- Mốc gốc: nhánh rẽ từ `origin/main` `ea63512`. Pilot chỉ thêm thư mục `business/` → gỡ hoàn toàn = xoá nhánh, không ảnh hưởng app.
- Không có thay đổi DB/dịch vụ ngoài nào → không cần khôi phục ngoài git.
- Mỗi khối việc xong: commit + cập nhật `README.md §6` và `AUDIT.md`. Sắp hết hạn mức: ghi "đang làm dở gì, bước kế" vào `README.md §6` rồi commit trước.
- Vòng học (learning loop): sau mỗi phỏng vấn/khách thật → ghi vào CRM (interaction) + cập nhật điểm phân khúc trong `data.js` + 1 dòng "đã học được gì" ở `STRATEGY.md §Nhật ký học`.

## 5. Prompt giao việc sẵn (copy cho Codex / Antigravity)
**A. Kiểm định độc lập (bất kỳ agent nào):**
> Repo `W02-tj-wordloop-hub`, nhánh `feat/business-pilot`, chỉ thư mục `business/`. Đọc `business/README.md` và `business/HARNESS.md`. KHÔNG sửa code. Chạy `node business/tests/run.js`. Thử phá 3 chỗ trong `lib/payment.js` (vd bỏ kiểm chữ ký, bỏ kiểm trùng txnId, bỏ kiểm số tiền) xem test có bắt không, rồi hoàn nguyên. Mở `business/index.html` qua http.server ở 1280px và 390px. Ghi verdict từng deliverable vào `business/AUDIT.md` theo rubric §3.

**B. Bước kỹ thuật kế tiếp (chỉ khi TJ duyệt):**
> Thiết kế (chưa chạy) migration Supabase cho `subscriptions`/`payments` có RLS `auth.uid()`, Edge Function `payos-webhook` verify HMAC theo `lib/payment.js`. Chỉ viết file SQL/TS + test, không deploy, không chạy SQL.
