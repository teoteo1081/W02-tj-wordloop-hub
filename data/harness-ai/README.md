# Harness AI

Chương trình học tiếng Anh chuyên ngành và AI Engineering cho TJ. Mở [Notebook trên TJ Wordloop](https://teoteo1081.github.io/W02-tj-wordloop-hub/?sel=hub_toeic_hub,25945636-4892-49c6-93f6-7824789926fe) bằng hồ sơ có quyền trên Notebook.

## Cấu trúc và lưu trữ

Wordloop là ứng dụng HTML, CSS, JavaScript, dùng Supabase ở chế độ cloud. Bản phát hành này tái sử dụng Hub TJ, Notebook **Harness AI** và Section **Basic** đã có. Bốn module còn lại là các Section. Mỗi Page mang đúng tiêu đề tiếng Anh của một nguồn, có một Batch bài học với Block full_ và các Block nhóm tối đa 10 từ. Mỗi mục từ vựng là một dòng Word. Nội dung bài học dùng trường Block `context_passage`, với tiếng Việt và định nghĩa tiếng Anh lưu ở các trường Word mà Vocabulary đang dùng. Block full_ chứa toàn bộ Vocabulary và bài đọc gốc. Các Block nhóm từ có Vocabulary và để trống ô Reading để TJ tự tạo bài khi học. Ghi chú, bài tập và câu hỏi biên soạn được lưu trong các tệp nguồn của repository.

Master Glossary là Batch thứ hai trong Page đầu tiên để giữ cây Page theo từng bài nguồn. Batch có các Block từ vựng tra theo chữ cái. Bảng đối chiếu chín nhóm thuật ngữ dễ nhầm nằm trong repository. [Mở Master Glossary](https://teoteo1081.github.io/W02-tj-wordloop-hub/?sel=hub_toeic_hub,25945636-4892-49c6-93f6-7824789926fe,1868eabb-0c52-4bc0-bab6-ee2d3fc21fb1,76a5b131-90e2-5b89-a3c7-8dcf8543708d,45cbc3b3-7b23-5279-9cad-babee51114df).

- [Source manifest](source-manifest.json) ghi nguồn, tác giả/ngày nếu nguồn có công bố, đề mục trích dẫn, ngày xác minh và ID Page. Block full_ lưu trích đoạn nguyên văn và liên kết toàn văn. Với tài liệu có quyền tái sử dụng đã xác minh, Block này hiển thị nguyên văn tiếng Anh đầy đủ, sau đó là bản dịch tiếng Việt đầy đủ. Các bài còn lại đọc toàn văn trên website nguồn. Ngày xác minh và ngày xuất bản được ghi riêng.
- [Master Glossary](master-glossary.json) gộp mục trùng theo chữ hoa/thường, chuẩn Unicode và các [biến thể đã đối chiếu](glossary-aliases.json). Mỗi mục giữ các cách viết và đề mục nguồn. [Bảng đối chiếu](glossary-comparisons.json) giải thích cách dùng trong chương trình, gồm cách dùng **anchor** theo quy ước dự án TJ.
- [Báo cáo coverage](COVERAGE.md) ghi bài đại diện, chủ đề đã có, phạm vi kiểm tra và các hướng có thể bổ sung.

## Checkpoint cho phiên sau

Dữ liệu biên soạn nằm ở `anthropic.json`, `openai.json` và `google.json`. Manifest, glossary và các ID trên Supabase có thể tái tạo từ các tệp này. Tiếp tục từ commit nội dung đã phát hành trên `origin/main`, xác nhận bằng `git log -- data/harness-ai`, rồi chạy:

    py tools/harness_ai/curriculum.py
    py tools/harness_ai/curriculum.py --verify-cloud
    py tools/harness_ai/curriculum.py --fixture "$env:TEMP/harness-before.json"

Khi thêm một bài, nối bản ghi vào cuối tệp của nhà cung cấp để giữ vị trí cũ. Đặt ID mới, điền metadata theo trang chính thức, kiểm tra trích đoạn và đề mục, rồi chạy `--write-artifacts` để cập nhật manifest và glossary. Dùng `--install --previous-fixture "$env:TEMP/harness-before.json"` để nạp các dòng bổ sung và cập nhật glossary. Script đối chiếu dữ liệu cũ trước khi ghi, giữ nguyên ID cho các dòng đang dùng và dừng nếu thấy nội dung đã sửa ngoài phiên bản trước. Phần toàn văn và bản dịch nằm trong thư mục `readings/`, có giấy phép và bản nguồn cố định. Lệnh này phục vụ thêm bài. Nếu cần hiệu đính dữ liệu một bài đã phát hành, đối chiếu từ nguồn và xử lý riêng dòng cần cập nhật. Chạy lại `--verify-cloud` sau khi nạp. Đăng nhập bằng hồ sơ TJ để kiểm luồng từ Notebook đến Page, Original Reading, Vocabulary và Master Glossary.
