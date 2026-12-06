# Coverage · Harness AI

Đợt đầu ngày 2026-12-06 có **23 bài** từ Anthropic/Claude (6), OpenAI/Codex (8) và Google Antigravity/Gemini/ADK (9). Mỗi bài có sáu Block, bốn câu hỏi phỏng vấn có gợi ý Anh–Việt và bộ từ chọn theo ngữ cảnh kỹ thuật. Tổng cộng **281 mục từ theo bài**, **247 mục Master Glossary** sau khi gộp biến thể và **92 câu hỏi**.

| Module | Bài đại diện | Nội dung đã học |
| --- | --- | --- |
| Basic | Building effective agents · A practical guide to building agents | Mô hình agentic, agent và workflow, chaining, routing, song song, tool use, guardrails, giám sát và can thiệp của con người. |
| Context, specifications & repository | Effective context engineering for AI agents · Harness engineering · Custom instructions with AGENTS.md · Prompt design strategies · Rules | Prompt, context, context window, ưu tiên chỉ dẫn, prompt chaining, repo như nguồn tham chiếu có thẩm quyền, execution plan, acceptance criteria, ràng buộc kiến trúc, đặc tả tính năng và progressive disclosure. |
| Skills, tools & permissions | Agent Skills của Anthropic và Google · Shell + Skills + Compaction · Model Context Protocol (MCP) · Agent permissions · Reviewing artifacts | Skill theo nhu cầu, tài nguyên đi kèm, MCP, công cụ cục bộ và từ xa, quyền theo thao tác, sandbox, phân quyền mạng, artifact và tín hiệu duyệt. |
| Orchestration, state & recovery | How we built our multi-agent research system · Effective harnesses for long-running agents · Run long horizon tasks with Codex · Introducing the Agents API · Developer’s guide to multi-agent patterns in ADK · Compress agent context for performance · Unrolling the Codex agent loop | Orchestrator–worker, subagents, delegation, handoff, đường chạy tuần tự và song song, state bền vững, memory, compaction, checkpoint, khôi phục, agent loop, caching và chi phí token. |
| Evaluation, evidence & observability | Demystifying evals for AI agents · Evaluation best practices · Why evaluate agents | Eval theo tiêu chí và hành trình thực thi, rubric, grader, trace, regression, feedback loop, failure analysis, human calibration và tiêu chí hoàn thành dựa trên bằng chứng. |

**Mức độ bao phủ.** Anchor và execution contract xuất hiện trong ví dụ quy trình và bảng thuật ngữ. Các nguồn chính thức liên quan dùng các tên như system of record, durable plan, acceptance criteria và checkpoint. Thiết kế theo đặc tả được thực hành qua yêu cầu tính năng và execution plan. Những hướng đọc thêm gồm cách quản lý phiên bản đặc tả ở quy mô lớn, chi phí quan sát trong production, vòng đời MCP và so sánh thực nghiệm nhiều kiểu memory.

**Kiểm tra nguồn.** Mỗi URL chính thức trả HTTP 200 khi đối chiếu. Tiêu đề và đề mục được xác minh trên nguồn HTML hoặc Markdown chính thức. Tất cả 23 trích đoạn khớp văn bản nguồn và dài tối đa 20 từ. Các tài liệu cập nhật liên tục chưa có ngày xuất bản hoặc tên tác giả hiển thị để trống trường tương ứng. Ví dụ, ghi chú ứng dụng và gợi ý trả lời được biên soạn riêng để học.

**Kiểm tra giao diện độc lập.** Edge Chromium ở 1280px và 390px dựng được 164 Reading Block với mã Wordloop, gồm 23 trích đoạn và liên kết chính thức. Cả 528 dòng từ theo bài và Master Glossary hiển thị qua Vocabulary. Phép đo cuối ghi nhận 0 đoạn đọc tràn ngang. QA ban đầu phát hiện bảy đoạn glossary tràn do URL dài. Đã chuyển tham chiếu trong Block sang tiêu đề và đề mục trong khi giữ URL trong dữ liệu nguồn.

**Kiểm tra dữ liệu cloud.** Lần nạp và lần đọc lại độc lập khớp 743 dòng nội dung được quản lý, gồm 4 Section mới, 23 Page, 24 Batch, 164 Block và 528 Word. Hub TJ, Notebook có sẵn và Section Basic được tái sử dụng theo ID. Script nạp không cập nhật quyền truy cập hoặc dữ liệu của Notebook khác.
Kiểm tra thêm qua luồng Wordloop và dữ liệu Supabase bằng hồ sơ TJ ở 1280px và 390px: mở một Page trong mỗi module, vào Original Reading bằng nút học, đối chiếu liên kết, mở Vocabulary và tra Master Glossary. Cả hai kích thước đều đạt.

## Toàn văn và bản dịch trong Vocabulary

Bản cập nhật đưa hai tài liệu [Compress agent context for performance](https://adk.dev/context/compaction/) và [Why evaluate agents](https://adk.dev/evaluate/) vào đúng Block **02 · Vocabulary** của từng Page. Mỗi tài liệu có toàn văn tiếng Anh trước, bản dịch tiếng Việt ở dưới. Các khối mã giữ nguyên trong hai bản. Đợt kiểm tra đối chiếu nội dung và thứ tự trên web nguồn với bản đã ghim. Hình được giữ dưới dạng chú thích và tham chiếu.

- [Nguồn đã ghim của Context compression](https://github.com/google/adk-docs/blob/1fb25c4db054c7142e3bfa02ff0bf5d4183250b3/docs/context/compaction.md)
- [Nguồn đã ghim của Why evaluate agents](https://github.com/google/adk-docs/blob/628ed49787f83414995efd1b68f927778bad673f/docs/evaluate/index.md)
- [Giấy phép Apache 2.0 đi kèm](readings/LICENSE-ADK.txt)

Các bộ 10 từ giữ nguyên. Với 21 bài chưa xác minh được giấy phép đăng toàn văn, phần xem trước giữ trích đoạn và liên kết nguồn. Quyền phát hành của hai văn bản ADK được xác minh theo kho tài liệu chính thức.
Cả hai bản song ngữ đã được mở bằng luồng Vocabulary trên Supabase ở 1280px và 390px. Kiểm tra so khớp toàn bộ nội dung hiển thị với dữ liệu đã kiểm nguồn, thứ tự Anh–Việt, liên kết nguồn và phạm vi hiển thị theo Block.

## Cấu trúc Block theo bài mẫu Wordloop

Mỗi Page hiện có một Block Full chứa toàn bộ từ và bài đọc gốc, cùng các Block Vocabulary tối đa 10 từ. TJ có thể tự tạo Reading cho các nhóm từ lúc học. Master Glossary trong app chỉ gồm các Block có từ vựng. Source manifest, ghi chú, ứng dụng, câu hỏi và bảng phân biệt thuật ngữ được giữ trong repository để tra cứu.
Đối chiếu cây Supabase sau khi nạp: 23 Page, 23 Block Full, 46 Block nhóm từ, 25 Block Master Glossary và 809 dòng Word. Cả 94 Block đều có từ vựng.

## Bổ sung bài trọng tâm của Anthropic và OpenAI

Danh mục cập nhật có 25 bài, gồm 7 Anthropic, 9 OpenAI và 9 Google. Tổng cộng 310 mục từ theo bài và 275 mục Master Glossary. Hai bài mới dùng cấu trúc Full, Block 1 và Block 2 của Wordloop, với trích đoạn nguyên văn và liên kết tới toàn văn.

- Anthropic phân tích kiến trúc planner–generator–evaluator, reset context, hợp đồng từng sprint và chi phí kiểm thử lại. [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)
- OpenAI phân tích các cách đưa Codex vào quy trình nghiệp vụ, từ CLI/SDK đến App Server, với công cụ và phê duyệt do ứng dụng quản lý. [Codex as a platform](https://developers.openai.com/blog/codex-as-a-platform)

## Cấu trúc hiện tại

Cả 25 Page mở bài đọc gốc trong Block 1. Từ vựng theo bài nằm trong các Block nhóm tối đa 10 từ. Hai tài liệu được phép đăng toàn văn tiếp tục hiển thị tiếng Anh rồi tiếng Việt. Kiểm tra dữ liệu xác nhận 310 mục từ theo bài và 275 mục Master Glossary.
