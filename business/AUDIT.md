# AUDIT — Kiểm định độc lập Business Pilot (2026-12-07)

- **Người kiểm:** subagent kiểm định độc lập (Claude Opus 5.5). Người này không xây pilot và không sửa code.
- **Nhánh:** `feat/business-pilot` @ `41515d6`, worktree `D:/Python/Git/_wt_bizpilot`.
- **Rubric:** `HARNESS.md` §3.
- **Phạm vi được phép:** chỉ ghi file này. Các lần đột biến (mutation) đều tạm thời và đã hoàn nguyên. Sau khi kiểm:
  - `git diff --stat` rỗng, tức không file nào đang theo dõi bị đổi;
  - `git status --short` chỉ hiện `?? business/AUDIT.md`.

> File này nằm trong repo **PUBLIC**. Vì vậy nó cố ý không ghi tên prospect, tên người thật, số điện thoại hay UUID lấy từ DB.

## 1. Bảng deliverable

Tổng: **9 PASS · 5 FAIL · 2 BLOCKED · 2 UNKNOWN**

| # | Deliverable | Verdict | Bằng chứng | Giới hạn |
|---|---|---|---|---|
| 1 | Baseline | **PASS** | Đã đọc lại DB (GET chỉ đọc, anon key): `game_matches` tổng **568**; 30 ngày kể từ 2026-11-07 có **230** ván trên **21** ngày, chia 229 + 1 theo hai phòng; `game_rooms` có 4 phòng, mã khớp BASELINE. Mục §4 (nợ bảo mật) trung thực. | Chưa kiểm lại số "107 ván ≥2 người" và "≥21 người chơi". |
| 2 | Phân tích cơ hội | **PASS** | Kiểm ngẫu nhiên 5 URL đều khớp nội dung: Tuổi Trẻ 07/08/2026, payOS, Trustpilot Kahoot, SePay, Meetup (xem §5). Mọi dòng trong MARKET_EVIDENCE có URL, ngày truy cập và nhãn. | Một số câu trong STRATEGY nói quá (xem F3, F11). |
| 3 | So sánh phân khúc | **PASS** | Tính tay tổng có trọng số 25/25/20/20/10: CLB 4·.25 + 3·.25 + 4·.2 + 5·.2 + 4·.1 = **3.95**; gia sư = **3.75**, khớp STRATEGY. Có thanh kéo trọng số ở tab Cơ hội. | Điểm là phán đoán, STRATEGY có ghi rõ như vậy. Nhãn "bằng chứng MẠNH" cho CLB chỉ dựa trên 1 bài báo và 1 Meetup, và bài báo nói về nỗi đau của **người học**, không phải của **chủ CLB** (F11). |
| 4 | Prospect DB | **FAIL** | PROSPECTS.csv nằm trong repo private (đã kiểm `gh`: PRIVATE), có 35 dòng, 15 dòng UNVERIFIED. Đã kiểm 3 dòng với nguồn và đều khớp: dòng câu lạc bộ (Tuổi Trẻ: 50.000đ/buổi, tối thứ Ba 19–21h), dòng P17 (toplist: "đố vui có thưởng", đúng fanpage), dòng P19 (toplist: "nhớ từ vựng nhanh – lâu – sâu"). Kiểm thêm 1 dòng Toastmasters cũng khớp. CSV không có email hay số điện thoại cá nhân. **Lý do FAIL:** rubric ghi FAIL khi "nằm trong repo public". STRATEGY.md §5.2 (repo PUBLIC) chứa **4 tên prospect**, ứng với các dòng P01/P17/P18/P19. `data.js` sạch. | Nhánh **chưa push** (`git ls-remote origin feat/business-pilot` trả rỗng), nên còn sửa được trước khi lộ (F2). |
| 5 | Prototype sản phẩm thương mại | **FAIL** | Có: bảng gói/giá (STRATEGY §2), `PLANS` trong payment.js, checkout mô phỏng nội bộ. Không có prototype sản phẩm mà khách nhìn thấy: không có trang giá hay landing, không giới hạn quyền Host Free/Pro trong app, không có luồng checkout phía khách. | Nếu TJ định nghĩa deliverable này là "bảng gói + checkout mô phỏng" thì xét lại. Ngoài ra `PLANS` có gói Học viên Pro 49k, trong khi STRATEGY nói "không chọn bây giờ". |
| 6 | Chiến lược tìm khách | **PASS** | STRATEGY §4 có E1–E5 kèm tiêu chí dừng ở ngày 60. OPERATIONS §3 có kịch bản phỏng vấn kiểu Mom Test, §4 có định vị, quy ước UTM, sự kiện GA4 và 3 bài nháp. Chưa liên hệ ai, đúng luật pilot. | Chưa chạy. Chưa có dữ liệu chuyển đổi. |
| 7 | Prototype CRM | **PASS** | 5 test CRM PASS. Mutation (e), bỏ chặn `NEEDS_TJ_APPROVAL`, đã bị test bắt. Tab CRM tách THẬT/MÔ PHỎNG, nhập CSV và escape HTML khi hiển thị. | Chỉ lưu localStorage trên 1 máy (OPERATIONS §8 đã ghi). |
| 8 | Luồng thanh toán mô phỏng | **FAIL** | 27/27 test PASS và **cả 4 mutation đều bị bắt**. Tuy vậy probe độc lập ra 2 lỗi mà test vẫn xanh: **F1** (secret rỗng hoặc undefined thì webhook giả mạo vẫn được ACTIVATED) và **F5** (đơn chưa gọi `requestPayment` không có TTL, trả sau 90 ngày vẫn tự kích hoạt). Rubric ghi FAIL khi "test xanh dù logic bị phá". Thêm F3/F4/F6/F8/F9. | Đây là mô phỏng, không có tiền thật. Lỗi chỉ thành rủi ro thật nếu port nguyên logic sang Edge Function. |
| 9 | Onboarding và chăm sóc | **PASS** | Tab Chăm sóc có bảng onboarding 7 ngày, ticket có SLA 4/24/72 giờ, tự leo thang tới L3, CSAT. Có test PASS. OPERATIONS §5 có vòng cải tiến. | Ticket là mô phỏng. Nút 🐞 nằm trên nhánh khác và cần bảng chưa tạo. |
| 10 | Mô phỏng kinh tế | **FAIL** | `compute()` khớp tính tay (§4) và mọi tham số có nhãn. **Lý do FAIL:** dashboard hiện "Hoà vốn **8 khách**" ngay cạnh "Lãi/lỗ **−341.500đ**" khi có 10 khách. Hoà vốn chỉ chia chi phí cố định, bỏ qua chi phí kiếm khách (CAC), nên chủ doanh nghiệp đọc sẽ hiểu sai (F7). Kịch bản Bi quan cũng hiện hoà vốn 8 dù chi phí cao hơn. | Lỗi trình bày và định nghĩa, công thức số học thì đúng. |
| 11 | Dashboard chủ | **PASS** | Playwright 1280px và 390px, 7 tab: **0 lỗi JS/console**, `scrollWidth == clientWidth` ở mọi tab và cả hai cỡ. Có nhãn THẬT/MÔ PHỎNG/GIẢ THUYẾT. Đã thử luồng nút Thanh toán (trả đúng, gửi trùng, chuyển thiếu, staff kích hoạt bị chặn, owner bị chặn vì thiếu tiền, chữ ký giả, đối soát) và kết quả đúng. Có 18 ảnh. | Thẻ kết quả ở tab Tài chính và biểu đồ dự phóng không có nhãn riêng, chỉ có dòng nhãn chung của section. Ở 390px thanh nav bị cắt; nó cuộn được nhưng không có dấu hiệu cho người dùng biết. Còn ghi "26 bài test" (thực tế 27). `index.html:149` có tên cá nhân của một host thật (F2). |
| 12 | Tài liệu harness | **PASS** | HARNESS.md có vai trò, hợp đồng thực thi, rubric theo loại việc, verdict, khôi phục và prompt giao việc cho Codex/AGY. | Prompt A chỉ yêu cầu thử 3 mutation, không có ca quyền kích hoạt tay. |
| 13 | Kiểm định độc lập / hồi quy | **UNKNOWN** | Chính là file này: test, 5 mutation, probe và Playwright. | Người kiểm không tự chấm PASS cho việc của mình. Cần một agent hoặc phiên khác xác nhận. |
| 14 | Nhánh và PR | **BLOCKED** | Nhánh có 3 commit cục bộ, `ls-remote` trả rỗng, chưa có PR. | Chờ sửa F2 (viết lại lịch sử) rồi mới push. |
| 15 | URL demo | **BLOCKED** | Chưa push nên chưa có bản xem thử. | Chờ #14 và cấu hình Pages preview. |
| 16 | Ảnh chụp | **UNKNOWN** | Người xây không lưu ảnh nào trong repo hay ở chỗ bền. Ảnh của người kiểm (18 file) ở `C:/Users/PC/AppData/Local/Temp/claude/s/024119411128/scratchpad/qa_mh/shots/AUDIT_*.png`. | Thư mục scratchpad có thể bị xoá. Cần chép ra chỗ bền (repo private) nếu cần làm bằng chứng. |
| 17 | Handoff làm tiếp được | **FAIL** | README §4/§5 trỏ tới `business/app/index.html` (thư mục này không tồn tại; file thật là `business/index.html`) và `python -m http.server 8960` (`python` là alias hỏng trên máy này, phải dùng `py`). §6 vẫn dừng ở checkpoint 1, trong khi đã có checkpoint 2 và 3. | Người mới làm theo README sẽ mở sai đường dẫn. |
| 18 | Quyết định cho TJ | **PASS** | STRATEGY §5 có 6 quyết định xếp theo ưu tiên, mỗi quyết định có đề xuất. Dashboard tab Tổng quan có bảng "Quyết định cần TJ". | Quyết định 2 đang chứa tên prospect (F2). |

## 2. Phát hiện (xếp theo mức nghiêm trọng)

| ID | Mức | Phát hiện | Bằng chứng / tái hiện |
|---|---|---|---|
| F1 | **Cao** | **Fail-open khi thiếu secret.** `utf8(undefined)` cho ra chuỗi `"undefined"`, và `hmacHex` không kiểm khoá rỗng. Nếu biến môi trường secret bị thiếu, kẻ tấn công ký bằng `"undefined"` hoặc `""` là được kích hoạt. | Probe: `handleWebhook(st,{data},sign(data,'undefined'),undefined,…)` cho ra ACTIVATED; với secret `''` cũng ACTIVATED. Không có test nào cho ca này. |
| F2 | **Cao** (riêng tư) | **Tên lộ trong repo PUBLIC.** STRATEGY.md §5.2 có 4 tên prospect (P01/P17/P18/P19), trái README §2–§3. Tên cá nhân đầy đủ của một host thật có trong STRATEGY.md (E1, quyết định 1), OPERATIONS.md §3 và `index.html:149`. | `grep`. Các tên này đã nằm trong commit `41515d6` (và có thể cả các commit trước), nên phải viết lại lịch sử cục bộ trước lần push đầu. Nếu chỉ thêm commit xoá thì tên vẫn còn trong lịch sử public. |
| F3 | **Cao** (nếu đi thật) | **Dạng chuẩn hoá để ký khác payOS**, trong khi STRATEGY §5.4 ghi "webhook HMAC-SHA256 khớp với `lib/payment.js`", là nói quá. Các điểm khác so với docs payOS: (a) tên trường khác: payOS dùng `orderCode`, `reference`, `code:"00"`, `desc`… còn lib dùng `txnId`/`ref`/`status:"PAID"`; (b) chuỗi `"null"`/`"undefined"` không được đổi thành `""`; (c) khoá có giá trị undefined bị ghi thành `k=` thay vì bị bỏ qua; (d) object lồng nhau và mảng thành `[object Object]` hoặc `1,2`, còn payOS sắp khoá rồi `JSON.stringify`. Điểm này gây trùng chữ ký: probe cho `{a:{x:1}}` và `{a:{y:2}}` cùng một chữ ký, mảng `[1,2]` trùng với chuỗi `"1,2"`; (e) so sánh phân biệt hoa/thường; (f) không kiểm `success`/`code` ở cấp ngoài cùng. | Đã tải https://payos.vn/docs/tich-hop-webhook/kiem-tra-du-lieu-voi-signature/ ngày 2026-12-07. Chính trang docs có 2 chữ ký mẫu khác nhau cho cùng dữ liệu, nên phải thử bằng payload sandbox thật trước khi chạy thật. |
| F4 | Trung bình | **Đơn đang `review` bị tự kích hoạt khi khách trả lại đủ tiền**, khoản trả thiếu trước đó bị bỏ rơi. | Probe: trả 9.900 (review) rồi trả 99.000 thì ra ACTIVATED. Sổ cái còn 108.900, hàng chờ xem xét vẫn còn mục cũ không ai đóng, không có cờ báo phải hoàn 9.900. |
| F5 | Trung bình | **Đơn `created` (chưa gọi `requestPayment`) không có TTL**, vì `expiresAt=null` nên bước kiểm trả trễ bị bỏ qua. | Probe: trả sau 90 ngày vẫn ra ACTIVATED. Mã chuyển khoản sinh ngay lúc tạo đơn, và đánh số tuần tự (`WL00001`…) nên dễ đoán. |
| F6 | Trung bình | **Tiền tới sau khi đã hoàn bị kẹt.** Tiền vẫn vào sổ cái theo `orderId`, nhưng `refund` trả `ALREADY_REFUNDED` nên không hoàn được. Hàm `refund` luôn hoàn toàn bộ và thu hồi gói, nên không hoàn riêng được một khoản trả trùng. | Probe: hoàn rồi trả lại thì ra ORDER_CLOSED, sổ cái còn +99.000, hoàn lần nữa vẫn ALREADY_REFUNDED. Trả 2 lần (ALREADY_PAID) rồi hoàn thì hoàn 198.000 và mất gói. |
| F7 | Trung bình | **Hoà vốn gây hiểu nhầm** (xem #10). `breakEvenPayers = ceil(fixed/unit)` bỏ qua CAC. | Với số mặc định: hoà vốn 8 khách, nhưng 10 khách vẫn lỗ 341.500đ/tháng. |
| F8 | Thấp–TB | **Cùng `txnId` báo FAILED trước rồi PAID sau thì bị coi là DUPLICATE**, trả `ok:true`, nên cổng sẽ không gửi lại và khoản trả thật bị bỏ qua. | Probe 6b. Đúng hay sai tuỳ ngữ nghĩa của cổng (payOS chỉ gửi webhook khi thành công), nhưng cần ghi rõ giả định này. |
| F9 | Thấp | **Đơn `failed` không cho trả lại:** `requestPayment` báo BAD_STATE. Hàng `review` không có trạng thái đóng. Đối soát bỏ qua các bút toán hoàn tiền nên không phát hiện được khoản hoàn ghi sổ mà chưa chuyển (sau khi hoàn, đối soát vẫn ra `ok:true`). | Probe 6, 10. |
| F10 | Thấp | **Tài liệu lệch thực tế.** `economics.js` trỏ tới `business/ECONOMICS_SOURCES.md` (không tồn tại); dashboard Tài chính lại trỏ nguồn sang OPERATIONS.md. Dashboard ghi "26 bài test" (thực tế 27). README sai đường dẫn và lệnh chạy (#17). | `ls`, `grep`. |
| F11 | Thấp | **Nói quá trong STRATEGY.** (a) "Kahoot free giới hạn 10 học sinh": chính trang giá Kahoot tự mâu thuẫn (40 hay 10), và câu trích Trustpilot không nói gói free. (b) Phân khúc CLB "bằng chứng MẠNH": nỗi đau trong bài là của người học, không phải chủ CLB. (c) Trung tâm xếp hạng 3 nhưng có 3/4 prospect điểm 4 là trung tâm, chỉ dựa vào câu marketing trên toplist. | MARKET_EVIDENCE (a) đã tự ghi mâu thuẫn, nhưng STRATEGY bỏ mất lưu ý này. |
| F12 | Thông tin | **Nghiên cứu có trôi nhẹ.** Trang "payOS miễn phí 2026" không có con số 350đ; con số này chỉ VERIFIED ở trang "không cần GPKD/CCCD". Meetup hiện có 7.564 thành viên (ghi 7.563). Trang SePay tự ghi sai "tiết kiệm 29.000đ/năm". | WebFetch 2026-12-07. |

**Đã kiểm, không thấy lỗi:**
- Chống phát lại: trùng `txnId` thì chỉ ghi 1 bút toán và không cộng thêm hạn.
- So sánh chữ ký: `safeEq` chạy thời gian hằng khi độ dài bằng nhau; chỉ lộ độ dài, mà độ dài hex cố định.
- Trả thiếu rồi trả bù một phần: chặn ở UNDERPAID cho tới khi đủ, rồi owner kích hoạt tay được.
- Hoàn tiền khi đơn đang review: hoàn đúng 9.900.
- Đơn `pending` quá hạn: thành LATE_PAYMENT và vào hàng review.
- Kích hoạt khi chưa trả: bị chặn (BAD_STATE/UNDERPAID/FORBIDDEN, có ghi audit).
- Không thấy secret hay key thật trong `business/`; `sim-secret-not-real` là giá trị giả.
- `git diff origin/main --name-only` chỉ có `business/` (11 file).

## 3. Kết quả mutation (mỗi lần sửa 1 chỗ, chạy test, rồi hoàn nguyên)

| Mutation | File | Thay đổi | Test bắt? |
|---|---|---|---|
| (a) Chữ ký luôn đúng | payment.js:89 | `if (!safeEq(...))` → `if (false)` | **Có**: 2 FAIL (chữ ký sai; sửa tiền sau khi ký) |
| (b) Tắt kiểm trùng txnId | payment.js:92 | `if (st.seenTxn[...])` → `if (false)` | **Có**: 1 FAIL (webhook trùng 3 lần) |
| (c) Tắt kiểm lệch tiền | payment.js:101 | `if (amt !== ord.amount)` → `if (false)` | **Có**: 2 FAIL (chuyển thiếu; chuyển dư) |
| (d) manualActivate nhận mọi vai | payment.js:119 | `!actor \|\| actor.role !== "owner"` → `!actor` | **Có**: 1 FAIL (kích hoạt trái phép) |
| (e) Bỏ chặn NEEDS_TJ_APPROVAL | crm.js:197 | xoá dòng guard | **Có**: 1 FAIL (CRM chặn 'contacted') |

Script mutation tự ghi lại nội dung gốc sau mỗi lần sửa. Sau khi chạy xong: `node business/tests/run.js` cho **27 PASS / 0 FAIL**, và `git status` sạch, chỉ có file AUDIT.md này.

**Kết luận:** test bắt được mọi mutation được giao, nhưng chưa có test cho F1, F4 và F5. Các ca này vẫn xanh khi logic sai.

## 4. Kiểm tay kinh tế (`compute({})`, số mặc định)

| Chỉ số | Cách tính | Kết quả |
|---|---|---|
| Doanh thu | 10 × 99.000 | 990.000 |
| Phí cổng | 10 × 350 | 3.500 |
| Chi phí AI | 10 × 300 × 0,001 × 26.000 | 78.000 |
| Đóng góp | 990.000 − 3.500 − 78.000 | 908.500 |
| Chi phí cố định | 25 × 26.000 | 650.000 |
| Chi phí kiếm khách (CAC) | 4 × 150.000 | 600.000 |
| Lãi/lỗ | 908.500 − 650.000 − 600.000 | **−341.500** |
| Đóng góp/khách | 99.000 − 350 − 7.800 | 90.850 |
| Hoà vốn | ceil(650.000 / 90.850) | **8** |
| LTV | 90.850 / 0,08 | 1.135.625 |
| LTV/CAC | | 7,57 |

**Khớp 100%** với `node -e "E.compute({})"` và với dashboard. Riêng ý nghĩa con số hoà vốn bị lệch, xem F7.

## 5. Kiểm nghiên cứu (WebFetch 2026-12-07)

| Nguồn | Kết quả |
|---|---|
| Tuổi Trẻ "Young Vietnamese pay around $2…" | Đăng 07/08/2026. Khớp phí 50–100k/buổi, tên CLB, 50k/buổi, tối thứ Ba 19–21h, câu trích "opportunities … remain limited". |
| payOS (trang CCCD) | Khớp: không cần GPKD; PRO "chỉ từ 350 đồng/giao dịch"; không thu %; tổng 600 GD miễn phí; KLB/MSB-1000. Trang "miễn phí 2026" không có 350đ và MSB (F12). |
| Trustpilot Kahoot | Khớp: 3,6/5, 1.154 đánh giá; câu trích ngày 11/11/2026 ("only allowing 10 students") và 23/11/2026 ("subscription trap"). |
| SePay bảng giá | Khớp: FREE 50 GD/tháng; STARTUP 120k; SHOP 99k hoặc 70k × 12 = 840k; nhận tài khoản cá nhân. |
| Meetup | Khớp: 2.193 sự kiện; các buổi gần đây có 2 người. Thành viên nay là 7.564. |
| Prospect: dòng CLB, P17, P19 (+ 1 dòng Toastmasters) | Tên, câu trích và fanpage khớp với nguồn. Trang Toastmasters có 1 số điện thoại câu lạc bộ, nhưng CSV **không** chép lại số đó. |

Tìm email/SĐT trong PROSPECTS.csv: không thấy. Kết quả khớp duy nhất là một đoạn ID nằm trong URL bài báo, nên là dương tính giả.

## 6. Next actions (theo thứ tự)

1. **Trước lần push đầu tiên:**
   - xoá 4 tên prospect khỏi STRATEGY §5.2 (thay bằng "4 prospect điểm 4, xem PROSPECTS.csv private");
   - thay tên cá nhân của host thật trong STRATEGY, OPERATIONS và `index.html` bằng mã phòng hoặc "host phòng riêng #1";
   - **viết lại các commit cục bộ** (rebase hoặc amend) để tên không còn trong lịch sử.
   - Cuối cùng chạy lại grep tên trên `git log -p`.
2. Sửa F1:
   - `handleWebhook` từ chối khi `typeof secret !== "string" || secret.length < 16`;
   - thêm test.
3. Sửa F5: mọi đơn chưa `pending` thì không tự kích hoạt (đưa vào review) hoặc gán TTL ngay lúc tạo; thêm test.
4. Sửa F4:
   - đơn đang `review` không tự kích hoạt nữa mà để owner duyệt;
   - hoặc gắn cờ "cần hoàn phần dư";
   - thêm trạng thái đóng cho mục review.
5. F3:
   - đổi `canonical()` theo docs payOS: bỏ khoá undefined, đổi `"null"`/`"undefined"` thành `""`, mảng/object thì sắp khoá rồi JSON;
   - map tên trường payOS;
   - thử bằng payload sandbox thật;
   - sửa câu "khớp" ở STRATEGY §5.4 thành "cùng thuật toán, cần map trường".
6. F7: đổi nhãn thành "Hoà vốn chi phí cố định", hoặc thêm chỉ số "Hoà vốn gồm CAC".
7. F6, F8, F9:
   - hoàn một phần hoặc hoàn theo từng `txnId`;
   - cho đơn `failed` được trả lại;
   - đối soát cả các bút toán hoàn tiền.
8. F10, F11 và #17: sửa đường dẫn và lệnh chạy trong README (`business/index.html`, `py -m http.server`); cập nhật §6; tạo hoặc xoá tham chiếu `ECONOMICS_SOURCES.md`; sửa "26 bài test"; thêm lưu ý mâu thuẫn 40/10 của Kahoot vào STRATEGY.
9. #5: nếu cần, làm prototype khách nhìn thấy (trang giá hoặc landing, giới hạn quyền Host Free/Pro). Việc này là tính năng nên phải theo làn R/T và TJ duyệt.
10. #13: nhờ một agent hoặc phiên khác xác nhận file này. #14/#15: sau bước 1 mới push và mở PR (không merge).
11. Chép ảnh kiểm định sang `W02_COORDINATION/business/` nếu cần làm bằng chứng bền (#16).


## 7. Phản hồi của người làm (Claude chính, 2026-12-07). Đây KHÔNG phải verdict; verdict chỉ đổi sau khi kiểm lại độc lập
| Phát hiện | Đã làm | Bằng chứng |
|---|---|---|
| F1 secret rỗng | `checkSecret` (≥16 ký tự). Thiếu secret thì `handleWebhook` trả CONFIG_ERROR, `sign` ném lỗi | test "F1: …" |
| F2 tên trong repo public | Bỏ 4 tên prospect và tên host thật khỏi STRATEGY/OPERATIONS/index.html. **Viết lại lịch sử** thành 1 commit trước lần push đầu | `git log`; grep tên = 0 kết quả (file này cố ý không chép tên) |
| F3 chuẩn hoá chữ ký | null/"null"/"undefined" → rỗng. Object/mảng dùng JSON có khoá đã sắp xếp. So chữ ký không phân biệt hoa/thường. STRATEGY ghi rõ tên trường payOS khác, phải thử payload sandbox thật | test "F3: …" |
| F4 review nhận thêm tiền | Ra PAYMENT_ON_REVIEW (không tự kích hoạt). Thêm hoàn tiền MỘT PHẦN `refund(…, {amount})` | test "F4: …" |
| F5 đơn không có hạn | Đơn `created` nhận tiền thì ra NO_PAYMENT_REQUEST (vào review). Mã chuyển khoản có thêm 4 ký tự ngẫu nhiên | test "F5: …" |
| F6 tiền sau khi hoàn | `refund` hoàn theo SỐ DƯ của đơn. Trả trùng thì hoàn một phần, giữ gói | test "F6: …" |
| F7 hoà vốn | `breakEvenPayers` = (cố định + CAC tháng) / biên đơn vị. Giữ `breakEvenFixedOnly`. Đổi nhãn trên dashboard | test kinh tế (9 và 7) |
| F8 FAILED rồi PAID | Khoá chống trùng = txnId + trạng thái. Đơn `failed` được yêu cầu trả lại | test "F8: …" |
| F9 đối soát hoàn tiền | Đối soát gồm cả bút toán hoàn tiền (mã RF-…-n) | test "F9: …" |
| F10/#17 tài liệu | README: đường dẫn, lệnh `py -m http.server`, mục §6. `economics.js` trỏ nguồn đúng. Bỏ "26 bài test" | README.md |
| F11 nói quá | STRATEGY ghi rõ: nỗi đau là của người học (với chủ CLB mới là suy luận); con số 10/40 của Kahoot mâu thuẫn; lưu ý payOS | STRATEGY.md |
| #5 prototype | Tab "Gói & nâng cấp": khách chọn gói, chuyển khoản mô phỏng, quyền mở theo `entitlements()` (có test), hết hạn hoặc hoàn tiền thì về Free | test "Quyền theo gói", screenshots/m_goi.png |
| #16 ảnh | 8 ảnh ở `business/screenshots/` (d_ = 1280px, m_ = 390px) | thư mục |
| #14/#15 | Đẩy nhánh, mở PR (không merge). Demo là artifact riêng tư (GitHub Pages ở chế độ legacy, không có bản xem thử theo nhánh) | README §6 |
| Chưa làm | Hàng review chưa có trạng thái "đã xử lý". Thanh nav trên điện thoại chưa có dấu hiệu cuộn | — |
| Kết quả test | `node business/tests/run.js` → 35 PASS / 0 FAIL | — |
