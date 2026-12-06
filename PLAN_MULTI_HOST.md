# Kế hoạch: cho thêm hồ sơ làm host phòng game riêng (KimQuat)

Trạng thái: **CHỈ KẾ HOẠCH — chưa sửa code.** Làn T (tính năng mới) đang hoãn theo CLAUDE.md; TJ quyết khi nào làm.
Ngày lập: 2026-12-06. TJ yêu cầu: anh KimQuat có link riêng, quyền admin, "được chơi game phòng của ảnh".

## Đã làm (dữ liệu, không phải code)
- Tạo hồ sơ `profiles` **KimQuat** 🍊, `is_admin = true`, id `eafc8ded-afba-4455-8c29-20f12d81d2be` (2026-12-06, TJ đồng ý).
- Link đăng nhập trang chính: `https://teoteo1081.github.io/W02-tj-wordloop-hub/?u=eafc8ded-afba-4455-8c29-20f12d81d2be`
- Gỡ quyền admin: `PATCH /rest/v1/profiles?id=eq.<id>` body `{"is_admin":false}` (hoặc bỏ tick trong "Quản lý tài khoản").

## Vì sao admin chưa đủ để làm host
Host game khoá cứng theo id hồ sơ TJ, không theo `is_admin`:
- `js/game.js:55` `HOST_PROFILE_ID`, `isTJ()` (18 chỗ gọi), `isTJPlayer()` (người chơi phải tên "TJ").
- `joinRoom`: `G.cand = isTJ() && G.profile.id === G.room.host_id && isTJPlayer()`.
- `route()`: chỉ `isTJ()` mới `openHostRoom()`; còn lại vào `DEFAULT_ROOM` "TJ".
- `js/app.js:2613` menu "🎮 Mở phòng game" + `#mi-players`, `js/gamelayer.js` chỉ hiện cho TJ.
- Tiến trình học từ game (`progUid`, các `upsert` `word_progress`/`block_progress`) ghi vào `HOST_PROFILE_ID`.

## Hướng sửa đề xuất (tối thiểu)
1. `HOST_IDS = [TJ, KimQuat]` (hoặc cột mới `profiles.can_host`, chỉ THÊM cột — cần TJ duyệt SQL trước).
2. `isHostProfile()` = `G.profile && HOST_IDS.includes(G.profile.id)`; thay cho `isTJ()` ở các chỗ quyết định **host/phòng/menu**.
3. Host candidate: `isHostProfile() && G.profile.id === G.room.host_id` + người chơi gắn đúng hồ sơ đó (thay điều kiện tên "TJ" bằng `profile_id`).
4. `openHostRoom()` đã chọn phòng theo `host_id` → KimQuat tự có phòng cố định (mã 5 ký tự, link `game.html?room=<mã>`). Phòng "TJ" + link trần giữ nguyên cho TJ.
5. Tiến trình học từ game: ghi theo `G.profile.id` của host đang chơi (không ghi đè vào TJ). Các chỗ đọc `HOST_PROFILE_ID` cho cây Notebook/⭐/lịch ôn đổi theo host hiện tại.
6. Gắn 3 người chơi "Kumquat"/"kumquat" cũ (`game_players.profile_id = null`) vào hồ sơ KimQuat nếu TJ muốn giữ lịch sử.
7. Bump `?v=` của `game.js` trong `game.html` + `game-version.json`, `app.js`/`gamelayer.js` trong `index.html`.

## Rủi ro cần QA (bắt buộc QA độc lập, dùng phòng ZZ…, không vào phòng TJ)
- 2 host cùng online: mỗi người chỉ điều khiển phòng của mình; vào phòng người kia là người chơi.
- TJ vào phòng KimQuat không giành host (và ngược lại).
- Tiến trình TJ không bị ghi lẫn từ ván của KimQuat.
- Máy từng mở link `?u=` của TJ rồi mở link KimQuat (LS_LINK ghi đè) — kiểm tra lại vai.

## Ghi chú khác
- `Anti_TJ` đang `is_admin = true` trên DB thật, trái với CLAUDE.md (đã bỏ admin 2026-09-30) — chờ TJ xác nhận có gỡ lại không.
