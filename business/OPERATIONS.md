# Hệ vận hành kinh doanh (bản nhẹ) — từ tìm khách tới giữ chân

Nguyên tắc: **dùng cái đã có trước**. Trong pilot này không thêm nền tảng ngoài, không thêm bảng Supabase. CRM, ticket và thanh toán chạy trong `business/index.html` (localStorage máy TJ) và có test ở `business/tests/run.js`. Khi có khách trả tiền thật đầu tiên thì mới xét chuyển sang chỗ lưu bền hơn (xem §8).

## 1. Vòng đời khách và công cụ đảm nhận
| Bước | Việc | Công cụ hiện tại | Ai làm | Chỉ số |
|---|---|---|---|---|
| Tìm khách | Danh sách tổ chức công khai có nhu cầu | `W02_COORDINATION/business/PROSPECTS.csv` (private) | AI nghiên cứu → TJ chọn | Số prospect điểm 4–5 |
| Marketing | Bài đăng, video 60 giây, trang giới thiệu | Bản nháp ở §4; GA4 `G-6X5S109XKM` dùng chung | AI soạn → TJ duyệt và đăng | Lượt click UTM, số đăng ký |
| CRM | Phễu Mới → Đủ điều kiện → Đã liên hệ → Demo → Dùng thử → Trả tiền | Tab "Khách & CRM" (`lib/crm.js`) | TJ | Tỉ lệ chuyển từng bước |
| Bán | Phỏng vấn, demo trong phòng riêng, dùng thử 14 ngày | Kịch bản §3; phòng riêng như KIMQUAT, tạo trong 🛠 Quản lý phòng | TJ | Số demo, số người nói "sẽ trả" |
| Thanh toán | VietQR, nội dung chuyển khoản là mã đơn, kích hoạt tay | Tab "Thanh toán" (`lib/payment.js`, mô phỏng) | TJ | Đơn đã trả, sai lệch khi đối soát |
| Giao sản phẩm | Cấp phòng riêng (host), quyền Notebook | 🛠 Quản lý phòng (đã có trên main) | TJ | Thời gian từ lúc trả tiền tới lúc dùng được |
| Chăm sóc | Onboarding 7 ngày, ticket theo SLA, CSAT | Tab "Chăm sóc" và nút 🐞 Báo lỗi (nhánh `feat/lobby-hub`) | TJ | CSAT, ticket quá SLA |
| Giữ chân | Nhắc gia hạn trước 7 ngày, hỏi lý do khi rời | `BizPay.tick` → danh sách nhắc | TJ | Churn/tháng, tỉ lệ gia hạn |

## 2. Thanh toán: quy trình thật đề xuất (CHƯA bật, chờ TJ)
1. **Giai đoạn 0, từ 0 đến khoảng 20 đơn/tháng:**
   - Khách nhận mã VietQR tĩnh của tài khoản TJ, nội dung chuyển khoản là mã đơn `WLxxxxx`.
   - TJ xem sao kê, bấm "Owner kích hoạt tay" (bắt buộc có lý do, có ghi audit).
   - Phí 0đ. Rủi ro: chuyển sai nội dung, khi đó xử lý bằng hàng "Chờ xem xét".
2. **Giai đoạn 1, khoảng 20 đơn/tháng trở lên:**
   - Dùng cổng có webhook (PayOS/SePay; phí và yêu cầu ở `MARKET_EVIDENCE.md`).
   - Edge Function nhận webhook, kiểm HMAC theo đúng logic `lib/payment.js` (mỗi `txnId` chỉ xử lý một lần; tiền sai, đơn trễ hay đơn đã đóng thì đưa vào hàng chờ xem xét, không tự kích hoạt).
3. **Điều kiện bắt buộc trước giai đoạn 1:**
   - Có đăng nhập thật (Supabase Auth).
   - Bảng `subscriptions` có RLS `auth.uid()`.
   - Secret của webhook chỉ nằm ở Supabase secrets.
   - Chính sách hoàn tiền đã đăng công khai (đề xuất: hoàn 100% trong 7 ngày đầu).
4. **Đối soát hằng tuần:** xuất sao kê, chạy đối soát (`BizPay.reconcile`), xử lý các dòng lệch, thiếu hoặc không khớp đơn.

Các ca đã test: luồng chuẩn, gia hạn cộng dồn, chữ ký sai, sửa số tiền sau khi ký, webhook gửi trùng ba lần, thanh toán thất bại, chuyển thiếu, chuyển dư, kích hoạt trái phép (staff, không ghi lý do, đơn chưa trả), trả trễ, mã đơn không tồn tại, trả hai lần, hoàn tiền (chỉ owner, không hoàn hai lần, trả tiền vào đơn đã hoàn), hết hạn gói kèm nhắc gia hạn, đối soát bốn loại sai lệch, payload rác.

## 3. Kịch bản phỏng vấn 20 phút (theo kiểu Mom Test: hỏi chuyện đã xảy ra, không hỏi "bạn có mua không")
1. Lần gần nhất bạn soạn bài từ vựng hoặc trò chơi cho lớp là khi nào? Bạn dùng công cụ gì, mất bao lâu?
2. Phần nào trong việc đó tốn công nhất hoặc khó chịu nhất?
3. Hiện bạn trả tiền cho công cụ nào (Quizizz, Kahoot, Canva…)? Bao nhiêu? Ai trả, bạn hay trung tâm?
4. Học viên của bạn ôn từ giữa các buổi học thế nào? Bạn biết ai đã ôn bằng cách nào?
5. (Demo 5 phút: dán một đoạn tài liệu của chính họ, ra bộ từ, rồi chơi một ván game.) Phần nào bạn thấy dùng được ngay với lớp tuần sau?
6. Nếu tuần sau bạn dùng với lớp, điều gì có thể khiến bạn bỏ dở?
7. **Cam kết (đây mới là tín hiệu thật):** "Mình mở cho bạn một phòng riêng dùng thử 14 ngày. Bạn chạy một buổi với lớp nhé?" Ghi lại: đồng ý có hẹn ngày cụ thể, đồng ý chung chung, hoặc từ chối.

**Ghi lại sau mỗi buổi** (tab CRM, phần tương tác): bối cảnh, nỗi đau (trích nguyên văn), số tiền đang trả cho công cụ khác, cam kết, bước tiếp theo và ngày hẹn.

**Câu hỏi riêng cho chủ phòng riêng ngoài TJ** (người dùng host thật; TJ quyết có hỏi hay không):
- Phòng riêng đã giúp được gì?
- Mỗi tuần dùng mấy buổi, bao nhiêu người chơi?
- Nếu phải trả tiền thì mức nào là hợp lý, và tính năng nào quyết định chuyện đó?
- Anh có biết ai cần thứ tương tự không?

## 4. Marketing (bản nháp, chưa đăng)
**Định vị (giả thuyết):** "Biến tài liệu của bạn thành bài từ vựng và game cho cả lớp trong 5 phút. Học viên chơi ngay trong phòng riêng của bạn, có voice và chat."
Không dùng "TOEIC/IELTS" trong tên sản phẩm. Được viết: "luyện từ vựng cho kỳ thi TOEIC".

**Quy ước UTM** (bắt buộc với mọi link đăng ra ngoài):
`?utm_source=<facebook|zalo|tiktok|youtube|direct_msg>&utm_medium=<group_post|reel|dm|bio>&utm_campaign=wl_pilot_<yyyymm>&utm_content=<mã_bài>`
Ví dụ: `https://teoteo1081.github.io/W02-tj-wordloop-hub/game.html?room=<PHÒNG_DEMO>&utm_source=facebook&utm_medium=group_post&utm_campaign=wl_pilot_202612&utm_content=gv01`

**GA4:**
- Đang có: các sự kiện `game_started`, `game_finished`, `quiz_answered`, `tab_opened`, kèm tham số `site=wordloop`.
- Cần thêm khi TJ duyệt (là thay đổi code app, không thuộc pilot):
  - `demo_room_opened` (khi vào phòng có `utm_campaign`)
  - `trial_requested`
  - `checkout_started` (tạo đơn)
  - `purchase` (chỉ phát từ server sau khi webhook hợp lệ; không phát từ client)
- Không gửi tên hay email lên GA4.

**Phễu đo (mỗi tuần):** lượt xem bài → click UTM → vào phòng demo → xin dùng thử → chạy ván với lớp → trả tiền. Dashboard tách số thật và số mô phỏng bằng cờ `sim`.

**Ba bài nháp đầu (TJ sửa giọng rồi đăng):**
- (1) Video 60 giây: dán một bài báo → bộ từ → cả lớp chơi game.
- (2) Bài viết trong nhóm giáo viên: "Mình cần 5 thầy cô dùng thử miễn phí 14 ngày, đổi lại 20 phút góp ý."
- (3) Story: ảnh chụp sảnh 🏠 có phòng thách đấu 1-1.

## 5. Onboarding và chăm sóc
- **Onboarding 7 ngày:** bảng trong tab "Chăm sóc". Mốc chính: có ít nhất 1 Block từ tài liệu của khách vào ngày 1, có ít nhất 1 ván có từ 3 người chơi vào ngày 2.
- **SLA ticket:** Cao 4 giờ / Thường 24 giờ / Thấp 72 giờ. Quá hạn thì tự leo thang L2, rồi L3 (L3 nghĩa là TJ gọi trực tiếp).
- **Nguồn ticket:**
  - Nút 🐞 Báo lỗi (ghi cả thông tin thiết bị và nhật ký voice). Đang trên nhánh `feat/lobby-hub`; cần bảng `game_issues`, đang chờ TJ chạy SQL.
  - Tin Zalo của khách.
- **CSAT:** sau mỗi ticket đã xử lý (1–5★). Sau 30 ngày hỏi thêm NPS: "Bạn có giới thiệu cho đồng nghiệp không?"
- **Vòng cải tiến:** mỗi thứ Hai gom ticket, CSAT và lý do rời đi thành tối đa 3 việc sản phẩm. TJ chọn việc nào làm; làm trên nhánh `fix/…` như thường lệ.

## 6. Bảo mật và pháp lý: phải xong trước khi nhận tiền thật
Theo đánh giá README ngày 02/10, các điểm sau **chưa sửa**:
- Đăng nhập bằng link `?u=`.
- RLS đang mở (`shared_all`).
- AI proxy chạy `--no-verify-jwt`.
- Chưa có backup.
- Chưa có ToS và chính sách riêng tư.

Thu tiền khi các điểm này chưa sửa thì khách trả tiền có thể bị người khác đọc hoặc xoá dữ liệu. **Pilot này chứng minh được luồng vận hành, chưa chứng minh sẵn sàng bán.**

## 7. Nguồn số liệu tài chính
Mọi tham số trong `lib/economics.js` đều mang nhãn `ASSUMPTION`, trừ những số có link trong `W02_COORDINATION/business/MARKET_EVIDENCE.md`. Chi phí AI khoảng 0,001 USD/lượt và Supabase Pro khoảng 25 USD/tháng lấy từ README ngày 02/10 và chưa đo lại.

## 8. Khi nào chuyển CRM ra khỏi localStorage
Khi có từ 10 khách thật trở lên, hoặc cần dùng trên hai máy. Lựa chọn, TJ quyết:
- Google Sheet riêng.
- Bảng Supabase **có RLS chỉ owner**, làm sau khi đã có đăng nhập thật.

Không tạo bảng CRM trên Supabase khi RLS còn mở.
