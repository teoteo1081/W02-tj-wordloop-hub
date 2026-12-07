# WordLoop Business Pilot — ANCHOR + HANDOFF (đọc file này trước tiên)

> Nhánh: `feat/business-pilot` (worktree `D:/Python/Git/_wt_bizpilot`, rẽ từ `origin/main` @ `ea63512`, 2026-12-07).
> Chủ & người quyết định cuối: **TJ**. Điều phối: Claude Code (Opus 5.5). Không merge vào `main`, không triển khai production.

## 1. Mục tiêu (bất biến)
Có **khách hàng trả tiền thật đầu tiên** + mô hình vận hành lặp lại được, an toàn, có lãi.
Demo chạy được ≠ kinh doanh đã kiểm chứng. Chỉ nhu cầu thật + tiền thật + khách hài lòng mới tính là kiểm chứng.

## 2. Ranh giới quyền (permission boundaries)
| Được tự làm | Phải hỏi TJ |
|---|---|
| Code/test/tài liệu trong `business/` trên nhánh này | Liên hệ bất kỳ khách/prospect nào (CRM chặn bước `contacted` khi chưa `approveContact` bởi owner) |
| Dữ liệu mô phỏng, localStorage, artifact riêng tư | Thanh toán thật, mở tài khoản cổng thanh toán, tiêu tiền |
| Nghiên cứu web công khai (cấp tổ chức) | Thêm bảng/cột Supabase, đổi RLS, đổi cài đặt GitHub Pages |
| Push nhánh `feat/business-pilot`, mở PR (không merge) | Merge vào `main`; công khai dữ liệu khách |

**Tuyệt đối không:** đụng phòng KIMQUAT / phòng TJ / dữ liệu người dùng thật; ghi Supabase (RLS đang mở `shared_all` — ai có anon key cũng đọc được); commit dữ liệu prospect vào repo này (**repo PUBLIC**).

## 3. Nơi để dữ liệu
- **Repo này (PUBLIC):** chỉ code, test, dữ liệu MÔ PHỎNG, tài liệu không có thông tin khách.
- **`D:/Python/Git/W02_COORDINATION/business/` (repo PRIVATE):** `MARKET_EVIDENCE.md`, `PROSPECTS.csv`, `PROSPECTS_NOTES.md`, tài liệu bán hàng/outreach. Dashboard nạp `PROSPECTS.csv` bằng nút "Nhập CSV" (chỉ vào localStorage máy TJ, không gửi đi đâu).

## 4. Cấu trúc
```
business/
  README.md          ← anchor + handoff (file này)
  BASELINE.md        ← hiện trạng sản phẩm/kinh doanh có bằng chứng
  STRATEGY.md        ← xếp hạng phân khúc, mô hình, thí nghiệm, kênh có khách
  OPERATIONS.md      ← vòng đời khách: CRM → bán → thanh toán → onboarding → chăm sóc → giữ chân; UTM/GA4
  HARNESS.md         ← điều phối AI: vai trò, hợp đồng thực thi, rubric, verdict, khôi phục
  AUDIT.md           ← kết quả kiểm định độc lập (PASS/FAIL/BLOCKED/UNKNOWN)
  lib/payment.js     ← máy trạng thái thanh toán mô phỏng (HMAC kiểu PayOS, idempotency, đối soát)
  lib/crm.js         ← CRM + ticket/SLA/CSAT + nhập CSV
  lib/economics.js   ← mô phỏng kinh tế (mọi tham số gắn VERIFIED/ASSUMPTION)
  tests/run.js       ← `node business/tests/run.js` (phải 0 FAIL)
  index.html + data.js ← Business Owner Dashboard 8 tab (có tab "Gói & nâng cấp" = bản thử sản phẩm phía khách)
  screenshots/       ← ảnh desktop 1280 (d_) + điện thoại 390 (m_)
```

## 5. Cách chạy
```
node business/tests/run.js
py -m http.server 8960   # (máy TJ: "python" là alias Store hỏng) từ gốc worktree → http://localhost:8960/business/
```

## 6. Trạng thái (cập nhật mỗi checkpoint) — xem bảng deliverable ở `AUDIT.md`
- 2026-12-07 checkpoint 1–3: lib, dashboard, baseline (số đọc DB), nghiên cứu + 35 prospect (repo private), chiến lược.
- 2026-12-07 checkpoint 5: kiểm lại độc lập đợt 2 (AUDIT §8) — 6/6 mutation bị bắt; F3 (tên trường payOS, sandbox thật) và F9 (đóng hàng review) còn PARTIAL; #15 BLOCKED (demo riêng tư).
- 2026-12-07 checkpoint 4: kiểm định độc lập (AUDIT.md: 9 PASS / 5 FAIL / 2 BLOCKED / 2 UNKNOWN) → đã sửa F1–F11 + thêm tab Gói, 35 test PASS. **Chờ một lượt kiểm định lại độc lập** (prompt A trong HARNESS.md §5) trước khi đổi verdict.
- Demo riêng tư (chỉ TJ mở): https://claude.ai/artifact/V3PMdnJAgcGL1iJHEV6CRd — bản chụp các file business/ lúc publish; dữ liệu mô phỏng lưu localStorage của người xem.

## 7. Làm tiếp (cho Claude / Codex / Antigravity)
1. Đọc §2–§3. `git -C D:/Python/Git/_wt_bizpilot log --oneline -10` để biết đã tới đâu; `node business/tests/run.js` phải 0 FAIL trước khi sửa gì.
2. Việc kế tiếp nằm ở `AUDIT.md` mục "Next actions" và `STRATEGY.md` mục "Quyết định của TJ".
3. Mỗi thay đổi: hợp đồng ngắn (mục tiêu đo được + bằng chứng) → làm → test → ghi `AUDIT.md` → commit. Người làm KHÔNG tự chấm PASS cho việc của mình — cần một agent/phiên khác kiểm.
