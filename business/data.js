/* Dữ liệu dashboard. CHỈ số liệu công khai được/đã tổng hợp — KHÔNG đưa tên prospect vào đây (repo PUBLIC).
   real.* = đọc DB chỉ-đọc 2026-12-07 (xem BASELINE.md). segments = chấm theo MARKET_EVIDENCE.md (repo private). */
window.BIZ_DATA = {
  real: { payers: 0, revenue: 0, realHosts: 1, interviews: 0, matches30: 230, multi30: 107, players30: 21 },
  segments: [{"name":"Chủ cộng đồng / CLB nói tiếng Anh","pain":4,"pay":3,"reach":4,"fit":5,"cost":4,"ev":"Tuổi Trẻ 07/08/2026: CLB thu 50–100k/buổi, thiếu cơ hội dùng tiếng; Meetup 7.563 thành viên nhưng buổi gần đây 2 người; nội bộ: phòng TJ 230 ván/30 ngày, KIMQUAT là host ngoài đầu tiên"},{"name":"Giáo viên / gia sư tự do","pain":4,"pay":3,"reach":3,"fit":5,"cost":4,"ev":"Trustpilot 11/2026: Kahoot giới hạn 10 học sinh bản free khiến giáo viên bỏ; Kahoot Bronze 299k/tháng (App Store VN); NC 2022/2025 VN: game tăng điểm từ vựng"},{"name":"Trung tâm ngoại ngữ nhỏ","pain":3,"pay":4,"reach":3,"fit":4,"cost":2,"ev":"Toplist: nhiều trung tâm Đà Nẵng/Cần Thơ quảng cáo học mà chơi, lớp 8–14 em (gián tiếp); cần hoá đơn + nhiều giáo viên + bảo mật thật"},{"name":"Người tự học","pain":3,"pay":3,"reach":2,"fit":3,"cost":3,"ev":"Phụ huynh chi 2,1–4,5tr/tháng (Insight Asia 2026); thị trường đông: ELSA 145k, Prep 299k, Study4 1,65tr — CAC B2C cao"},{"name":"Doanh nghiệp","pain":3,"pay":4,"reach":1,"fit":2,"cost":1,"ev":"Vietcetera: 5% lao động thành thạo tiếng Anh; chu kỳ bán dài, cần hoá đơn, đối thủ lớn (British Council, WSE)"},{"name":"Creator bán khoá học","pain":2,"pay":2,"reach":2,"fit":3,"cost":3,"ev":"Không tìm được bằng chứng công khai về nỗi đau công cụ"}],
  experiments: [
    ["E1 · Phỏng vấn host thật", "Chủ phòng riêng đang dùng sẽ nói ra mức giá chấp nhận + tính năng quyết định", "1 buổi 20 phút, có con số giá + lý do", "0đ · 1 giờ TJ", "Chờ TJ duyệt"],
    ["E2 · 10 tin nhắn cho CLB/cộng đồng + gia sư (điểm 3–4 trong PROSPECTS.csv)", "≥3/10 đồng ý demo 15 phút; định vị: game cả lớp không giới hạn 10 người như Kahoot free", "≥3 lịch demo", "0đ · 2 giờ TJ", "Chờ TJ duyệt"],
    ["E3 · Dùng thử 14 ngày phòng riêng", "Host chạy ≥3 ván với lớp của họ trong 14 ngày", "≥2/5 host đạt", "0đ (hạ tầng free)", "Sau E2"],
    ["E4 · Cam kết trả trước (pre-order)", "Host chịu chuyển 99k (hoàn 100% nếu không hài lòng) để giữ phòng sau thử", "≥1 khoản chuyển thật", "0đ", "Sau E3 + bảo mật"],
    ["E5 · So giá 2 mức", "Gói 99k/tháng vs 49k/tháng/lớp nhỏ — mức nào nhiều cam kết hơn", "Tỉ lệ đồng ý theo mức", "0đ", "Khi có ≥10 demo"]
  ],
  workstreams: [["Baseline sản phẩm/kinh doanh","PM","Claude chính","—","BASELINE.md (số dùng thật đọc DB)","PASS","AUDIT #1: kiểm định viên đọc lại DB khớp 230/21/568"],
    ["Nghiên cứu thị trường + giá + cổng thanh toán","Market Researcher","Subagent nghiên cứu","—","MARKET_EVIDENCE.md (private)","PASS","AUDIT #2: 5 URL kiểm ngẫu nhiên khớp"],
    ["So sánh phân khúc","Strategist","Claude chính","Nghiên cứu","STRATEGY.md §1, tab Cơ hội","PASS","AUDIT #3: tính tay khớp 3.95/3.75"],
    ["Danh sách prospect","Acquisition","Subagent nghiên cứu","Nghiên cứu","35 prospect, 15 UNVERIFIED (private)","PASS (kiểm lại đợt 2)","AUDIT F2: tên lọt repo public — đã xoá + viết lại lịch sử; quét 48 tên/URL = 0"],
    ["Bản thử sản phẩm thương mại","PM","Claude chính","—","Tab Gói & nâng cấp + entitlements()","PASS (kiểm lại đợt 2)","AUDIT #5; test 'Quyền theo gói'"],
    ["Chiến lược có khách","Acquisition/Marketing","Claude chính","—","STRATEGY §4, OPERATIONS §3–4, SALES_KIT (private)","PASS","AUDIT #6"],
    ["CRM","CRM/CX","Claude chính","—","lib/crm.js, tab CRM","PASS","AUDIT #7 + mutation NEEDS_TJ_APPROVAL bị bắt"],
    ["Thanh toán mô phỏng","Finance/Payment","Claude chính","—","lib/payment.js","PASS (kiểm lại đợt 2)","AUDIT F1,F3–F9 → test hồi quy trong tests/run.js"],
    ["Onboarding + chăm sóc","CX","Claude chính","—","tab Chăm sóc, OPERATIONS §5","PASS","AUDIT #9"],
    ["Mô phỏng kinh tế","Finance","Claude chính","Nghiên cứu (giá/phí)","lib/economics.js, tab Tài chính","PASS (kiểm lại đợt 2)","AUDIT F7: hoà vốn nay gồm CAC"],
    ["Dashboard","Engineer","Claude chính","Tất cả","business/index.html","PASS","AUDIT #11: 0 lỗi JS, không tràn 1280/390"],
    ["Harness + handoff","Orchestrator","Claude chính","—","HARNESS.md, README.md","PASS (kiểm lại đợt 2)","AUDIT #17: sai đường dẫn/lệnh — đã sửa"],
    ["Kiểm định độc lập","Auditor + Security","Subagent kiểm định","Tất cả","AUDIT.md (9 PASS/5 FAIL/2 BLOCKED/2 UNKNOWN)","PASS (kiểm lại đợt 2)","Đợt 2: 6/6 mutation bị bắt; F3, F9 còn PARTIAL (AUDIT §8)"],
    ["Nhánh + PR","Engineer","Claude chính","Sửa F2","PR #7 (draft, không merge)","PASS (kiểm lại đợt 2)","github.com/teoteo1081/W02-tj-wordloop-hub/pull/7"],
    ["Bảo mật trước khi thu tiền","Security/Engineer","Chưa giao","TJ quyết","Đăng nhập thật + RLS","BLOCKED","README 2026-10-02"],
    ["Liên hệ khách thật","Acquisition","TJ","TJ duyệt","—","BLOCKED","Luật pilot"]]
};
