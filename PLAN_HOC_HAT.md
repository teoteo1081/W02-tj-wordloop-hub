# PLAN_HOC_HAT.md: thẻ "Học hát" (bản thiết kế, CHƯA viết code)

Lập 2026-12-23, đọc code ở `main` e190b04 (game v497). Người đọc: AI khác vào kiểm thiết kế. Đọc `CLAUDE.md` trước.
Trạng thái: TJ chọn **để sau**. Chưa có bảng, cột hay dòng code nào cho phần này. Không làm khi TJ chưa duyệt.

## 1. TJ đã chốt gì

| Điều | Lời TJ / lựa chọn |
|---|---|
| Mục đích | "Tập trung vào xem cách hát thôi", "xem cách tập đọc tiếng Anh, cách nhấn nhá". Học được nghĩa luôn |
| Ngôn ngữ | Bài tiếng Anh, Tây Ban Nha, Trung, Việt |
| Màn chính | Lời to + dấu cách hát. Khuông nhạc chỉ bật khi cần |
| Hai kiểu tập | "có tập từng lời và full lời" |
| Chấm điểm, mic | Không chấm điểm. Không mic (cả web đã bỏ mic 2026-12-20) |
| Thêm bài | TJ tự dán lời và lưu, "chỗ tạo giống bài học Learning". Sau này TJ tự thêm, web lấy từ Supabase |
| Lưu lời có bản quyền | "Lưu như bài đọc thường". TJ đã được báo là người ngoài có khoá công khai của web đọc được |
| Ai thấy | Chỉ phòng TJ. Chạy ổn rồi mới mở |
| Vị trí thẻ | Sau Dictation |
| Bài đầu | Nàng Thơ, MV: https://youtu.be/Zzn9-ATB9aU |

Ngoài phạm vi bản đầu: chấm điểm, thu âm, tự nhận nốt nhạc từ video, tải video/nhạc về, đồng bộ cả phòng hát chung.

**Không chép lời bài hát có bản quyền vào repo, file test, log hay plan này.** Repo là public. Khi thử thì dùng lời tự viết.

## 2. Luồng thêm bài

1. TJ mở Notebook "Học hát", bấm **+ Thêm bài hát**: tên bài, ca sĩ, tiếng của bài, link YouTube, ô dán lời.
2. App tách mỗi dòng dán thành một dòng hát. Dòng trống ngăn đoạn. Nhãn như `[Chorus]` hoặc `(Điệp khúc)` thành tên đoạn, không phải lời.
3. AI điền **bản nháp**: nghĩa từng dòng (vi, en, zh, es), dấu cách hát, 8 đến 10 từ đáng học. AI lỗi thì vẫn lưu được lời, phần còn thiếu để trống và có nút điền lại. Không bịa.
4. **Gắn giờ:** video chạy, TJ bấm phím cách hoặc nút to mỗi khi sang dòng mới. Chỉnh từng dòng bằng ±0.2 giây. Bỏ qua bước này vẫn lưu được, khi đó bài chỉ tập bằng cách tự cuộn.
5. TJ xem, sửa, bấm Lưu. Sửa lại lúc nào cũng được. Chưa lưu mà rời màn thì hỏi lại.

Sửa lời sau khi đã gắn giờ: dòng giữ `id` riêng, chỉ dòng mới hoặc dòng bị đổi mới mất giờ. Không được gắn theo số thứ tự dòng.

## 3. Màn học

**Từng lời:** một dòng to giữa màn, nghĩa ngay dưới.
- Phát đúng đoạn của dòng rồi tự dừng. Nút: nghe lại, lặp (1, 3, 5 lần, mãi), chậm (0.5, 0.75, 1), dòng trước, dòng sau.
- Bấm một từ để tra và lưu ⭐ bằng `Reader` sẵn có.
- Có thể gộp 2 dòng liền nhau để tập nối hơi.

**Full lời:** chạy cả bài, dòng đang hát sáng lên và tự cuộn.
- Bấm dòng nào thì nhảy tới dòng đó. Bật/tắt riêng: nghĩa, dấu cách hát, khuông nhạc.
- Người dùng tự cuộn thì ngừng cuộn theo cho tới lần bấm phát kế tiếp (giống quyết định đã chốt cho bài đọc).

Đổi qua lại giữa hai kiểu thì giữ nguyên dòng đang đứng. Cả hai dùng chung một bài đã lưu.

**Dấu cách hát:** nhấn (chữ đậm), ngắt hơi `|`, ngân `~`, nối âm `‿`, lên giọng `↗`, xuống giọng `↘`. Luôn có chú giải bấm vào xem được. Tiếng Trung thêm pinyin. Tiếng Anh thêm trọng âm và chỗ nối âm.

**Khuông nhạc:** chỉ hiện khi TJ có nhập nốt cho dòng đó. Không đoán nốt từ lời.

## 4. Dữ liệu

Dùng lại cây Hub > Notebook > Section > Page > Batch > Block. **Một bài hát = một Block**, để ôn, chơi game và phân quyền Notebook chạy như bài thường.

- `blocks.context_passage`: lời bài, từ cần học bọc `[từ]`, giống bài đọc.
- `words`: 8 đến 10 từ của bài.
- Cột mới `blocks.song` (jsonb, mặc định null). Chỉ THÊM cột. Block có `song` khác null là bài hát.

```json
{ "v": 1, "lang": "en", "artist": "…", "yt": "<id video>", "offset": 0,
  "lines": [ { "id": "l1", "sec": "Verse 1", "t": 12.4, "end": 16.1,
      "text": "lời dòng này, không có dấu ngoặc",
      "mean": { "vi": "…", "en": "…", "zh": "…", "es": "…" },
      "marks": [ { "at": 4, "len": 5, "k": "stress" }, { "at": 9, "k": "breath" } ],
      "pinyin": "", "notes": null } ] }
```

`marks.at` là vị trí ký tự trong `text`. Sửa `text` thì phải tính lại hoặc xoá dấu của dòng đó.
`song.lines` là bản gốc; `context_passage` được sinh ra từ nó mỗi lần lưu. Không cho sửa hai nơi.

SQL dự kiến (chạy TRƯỚC khi đưa code lên, chỉ khi TJ đồng ý): `alter table blocks add column if not exists song jsonb;`

## 5. Điều đã kiểm trong code, ảnh hưởng thiết kế

1. **`Context.gapSentences` làm rớt từ ở lời bài hát.** Regex `[^.!?\n]+[.!?]+` bỏ qua dòng không có dấu chấm nếu sau nó còn dòng có dấu chấm. Đã chạy thử 3 dòng, chỉ dòng cuối có dấu chấm: chỉ còn từ của dòng cuối. Lời hát thường như vậy. Hướng xử lý: khi sinh `context_passage` cho bài hát thì thêm dấu chấm cuối dòng nếu thiếu. Không sửa regex chung.
2. **`Context.parseMeta` bỏ mọi khoá lạ.** Nhét `song` vào META sẽ mất khi đọc lại, nên cần cột riêng.
3. **`words.term` luôn là tiếng Anh**, nghĩa các tiếng khác ở `meaning_vi/zh/es`; game đổi tiếng học qua `tgtWord` (`js/game.js`). Bài tiếng Việt, Trung hay Tây Ban Nha vẫn phải lưu `term` tiếng Anh, từ trong lời nằm ở cột nghĩa tương ứng. Hệ quả: `[từ]` trong lời không khớp `term`, nên dạng điền chỗ trống của các bài này cần cách ghép riêng. **Điểm yếu nhất của thiết kế, cần soi kỹ.**
4. **RLS mở** (`shared_all`): ai có khoá công khai đều đọc và cả SỬA được bài hát. Ẩn thẻ không phải bảo mật.
5. Thẻ nằm ở `js/learn.js` (`PAGES`, `data-learn`), trang con là iframe trong `learn/`. Đề xuất `learn/sing/`. Chỉ hiện khi `tjRoom()` đúng và hồ sơ là TJ (`isTJ()`).
6. Chưa có chỗ nào trong app nhúng YouTube IFrame API.

## 6. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Lời có bản quyền đọc được từ ngoài | TJ đã chấp nhận. Trước khi mở thẻ cho người khác phải hỏi lại TJ. Đường lùi: bảng riêng có khoá |
| Chủ video cấm nhúng, video bị gỡ hoặc chặn vùng | Báo rõ, vẫn cho xem lời và dấu hát, cho đổi link |
| Quảng cáo làm lệch giờ | Đọc giờ từ player, không dùng đồng hồ riêng |
| iPhone chặn tự phát | Lần phát đầu phải từ cú chạm. Đặt `playsinline` |
| Lặp đoạn không chính xác tuyệt đối | Hỏi giờ player khoảng 10 lần/giây, chừa 0.15 giây hai đầu |
| Giọng đọc của app chồng lên video | Bấm nghe từ thì dừng video trước |
| AI dịch sai hoặc đánh dấu sai | Luôn là nháp, TJ sửa được, ghi nhãn "AI điền" tới khi TJ lưu |
| Lời gửi cho Gemini để điền nháp | Nói rõ trên nút. Có thể bỏ qua AI, tự điền tay |

## 7. Thứ tự làm (khi TJ cho làm)

1. Màn học với bài mẫu tự viết, chưa đụng Supabase: từng lời, full lời, video, dấu cách hát.
2. Màn thêm bài + gắn giờ, lưu tạm trên máy.
3. Thêm cột `song`, lưu và đọc Supabase qua `DB.xxx()`.
4. Từ vựng của bài vào ôn và game. AI điền nháp.
5. Khuông nhạc.

Mỗi bước: nhánh `feat/hoc-hat`, chưa lên `main` tới khi TJ xem. Bump `?v=`.

## 8. Nghiệm thu

- Dán lời có dòng trống, nhãn đoạn, dòng lặp, dòng không dấu câu: không mất dòng, không mất từ.
- Lưu, tải lại trang, mở ở máy khác: lời, giờ, dấu, nghĩa giống hệt.
- Chèn một dòng ở giữa: giờ và dấu của các dòng khác giữ nguyên.
- Từng lời: dừng đúng cuối dòng, lệch không quá 0.3 giây, cả ở tốc độ 0.75.
- Full lời: dòng sáng đúng sau khi tua, tạm dừng, đổi tốc độ.
- Chrome và WebKit, 390px, xoay ngang, mạng chậm, bấm liên tiếp. iPhone thật phải nhờ TJ.
- Phòng khác không thấy thẻ. Từ vựng, TOEIC, Dictation không đổi.
- Thử bằng phòng ZZ, không vào phòng TJ.

## 9. Nhờ AI kiểm trả lời

Mỗi ý ghi: đồng ý hoặc không, bằng chứng (file:dòng hoặc cách chạy lại), đề nghị sửa. Đừng viết code.

1. Mục 5.3: có cách nào gọn hơn để bài không phải tiếng Anh vẫn chơi được mọi dạng câu?
2. Một bài = một Block có hợp lý không, hay cần bảng `songs` riêng? Bảng riêng đổi lại mất gì?
3. Thêm dấu chấm cuối dòng khi sinh `context_passage` có làm hỏng phần đọc to, dịch câu hay Dictation không?
4. Chỗ nào khác tải cả `blocks` khiến cột `song` làm nặng kho hoặc làm vỡ export/import, nhân bản Notebook, `starter.json`?
5. `song` và `context_passage` lệch nhau bằng đường nào (nút Dùng bài này, Tạo lại, AI ghi đè)?
6. Lặp đoạn YouTube trên iPhone có đạt 0.3 giây không?
7. Còn quyết định nào của TJ mà plan này hiểu sai hoặc bỏ sót?

## 10. Còn chờ TJ quyết

- Khi mở thẻ cho người khác: giữ lời đọc được công khai, hay chuyển sang bảng có khoá?
- Kết quả tập có ghi vào tiến trình học không? Đề xuất: không, giống Dictation.
