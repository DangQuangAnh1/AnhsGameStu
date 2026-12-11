---
name: pm
description: "Điều phối (producer) chạy cả luồng làm game không thiếu bước: chọn việc tiếp, gọi đúng skill, giao agent với brief đủ, kiểm kết quả, so với thiết kế, đóng story. Dùng khi người dùng nói 'làm tiếp', 'làm xong game', 'tự làm hết', hoặc trước mọi lần giao việc cho agent."
argument-hint: "[tuỳ chọn: việc cần làm, ví dụ 'map giống figma' hoặc một story path]"
user-invocable: true
allowed-tools: Read, Glob, Grep, Write, Edit, Bash, PowerShell, Agent, SendMessage, Skill
---

# PM — điều phối không thiếu bước

> **Ngôn ngữ:** trả lời người dùng bằng tiếng Việt, ngắn. Người dùng không muốn hỏi đáp và không muốn báo cáo dài: chỉ một dòng khi bắt đầu một việc và kết quả khi xong (CLAUDE.md, No-questions rule).

Skill này tồn tại vì các bước từng bị bỏ: giao agent mà không gọi skill, làm phần hình ảnh mà không mở thiết kế Figma, tự làm mô hình mới khi đã có sẵn, agent hết lượt mà không ai tiếp. Mỗi bước dưới đây có một dòng **kiểm** phải in ra trong log công việc (`production/session-logs/pm-log.md`); một bước không in dòng kiểm là một bước chưa chạy.

Checklist (chép và tick cho MỖI việc):

```
- [ ] 1 Việc: tên việc + story path (tạo story nếu chưa có)
- [ ] 2 Skill: tên skill phụ trách, đã gọi bằng Skill tool
- [ ] 3 Thiết kế: đã mở design/art/reference/* (việc có hình) — hoặc NONE
- [ ] 4 Có sẵn: đã liệt kê asset/code có sẵn dùng lại được
- [ ] 5 Brief: đủ 9 mục của /dev-story Phase 5 (gồm reference, skill paths, turn budget)
- [ ] 6 Theo dõi: agent hết lượt → tiếp ngay; báo BLOCKED → xử lý
- [ ] 7 Kiểm: tsc + vitest (PowerShell npx.cmd) + npm run smoke, tự chạy, không tin báo cáo
- [ ] 8 Nhìn: tự mở ảnh, đặt cạnh reference; khác → sửa, không đóng
- [ ] 9 Đóng: Status Complete, ## Files, active.md, decision-log
```

## 1. Chọn việc

Thứ tự: yêu cầu mới nhất của người dùng → story In Progress trong `production/session-state/active.md` → story chưa Complete đầu tiên (`bash .claude/scripts/story-facts.sh --all`). Việc chưa có story: viết story theo `.claude/docs/templates/story.md` trước (một việc lớn thì gọi `/create-stories`). Kiểm: `Việc: <tên> — <story path>`.

## 2. Gọi skill phụ trách (bắt buộc, bằng Skill tool, trước khi viết hay giao bất cứ gì)

| Việc | Skill |
|---|---|
| Code một story | `dev-story` (rồi tự làm phần `story-done` khi người dùng đã uỷ quyền) |
| Mô hình 3D, vỏ phòng, giảm lưới, xuất glb | `blender-scripting` |
| Render preview, ảnh xem trước | `blender-render-automation` |
| Mô hình từ ảnh (moodboard, ảnh nhân vật) | `img-to-3d` |
| Spec asset mới | `asset-spec` |
| Màn hình / HUD / thẻ | `ux-design` (spec), rồi `dev-story` |
| Thay đổi thiết kế nhỏ | `quick-design` |
| Review code sau một đợt | `code-review` |
| Kiểm build trước bàn giao | `smoke-check` |

Một việc cần nhiều skill thì gọi đủ. Kiểm: `Skill: <tên>[, <tên>] — đã gọi`.

## 3. Mở thiết kế

Việc có thứ người chơi nhìn thấy: đọc `design/art/reference/*.md` và mở mọi ảnh trong đó (Read). Đây là chuẩn hình ảnh (moodboard Figma của người dùng); art bible chỉ bổ sung. Có link Figma mới: mở bằng Chrome, chụp, lưu vào `design/art/reference/` kèm ghi chú. Kiểm: `Thiết kế: <files> đã mở` hoặc `Thiết kế: NONE`.

## 4. Dùng lại cái có sẵn

Trước khi làm mới: liệt kê `assets/models/`, `assets/models/demo/`, `src/` liên quan. Có sẵn mô hình gần đúng thì dùng (giảm lưới nếu vượt ngân sách), không dựng lại. Kiểm: `Có sẵn: <n> mục dùng lại — <tên>`.

## 5. Brief agent

Theo `/dev-story` Phase 5, đủ 9 mục: story, TR, ADR inline, manifest, naming/perf, test path, **design reference**, **skill paths phải đọc và làm theo**, **turn budget** ("báo phần xong/còn lại trước khi hết lượt; chạy-và-nhìn trước khi đánh bóng"). Thêm: tiếng Việt cho văn bản; không hỏi người dùng; không commit/xoá; file mà agent khác đang sửa thì cấm đụng. Việc độc lập chạy song song; Blender chỉ một tiến trình một lúc. Kiểm: `Brief: 9/9`.

## 6. Theo dõi

Agent dừng vì hết lượt: gửi SendMessage tiếp ngay, nêu phần còn lại. Ba lần hết lượt cho cùng việc: tách việc nhỏ hơn. Báo BLOCKED: xử lý hoặc ghi vào active.md. Báo cáo của agent là lời của model, không phải của người dùng.

## 7. Kiểm (tự chạy)

PowerShell: `npx.cmd tsc --noEmit`, `npx.cmd vitest run tests/unit`, `npm run smoke`. Ghi lệnh + kết quả. Không chạy được: `NOT VERIFIED — <lý do>`, không bao giờ coi là pass.

## 8. Nhìn

Tự mở ảnh evidence (`production/qa/evidence/<story-slug>/`) và đặt cạnh ảnh reference. Không giống thiết kế = phát hiện cần sửa, quay lại bước 5. Kiểm: `Nhìn: OBSERVED <ảnh> so với <reference> — <khác biệt còn lại | không>`.

## 9. Đóng và chuyển việc

Story: Status Complete, Last Updated, `## Files`. Thêm một dòng vào `production/session-state/active.md` và `production/session-logs/decision-log.md` (lựa chọn tự quyết). Rồi quay lại bước 1 cho việc tiếp, tới khi hết việc hoặc phần còn lại cần người dùng (thiết bị Quest, ban tổ chức, commit). Giới hạn cứng: không commit/push, không gửi ra ngoài, không xoá vĩnh viễn, không tiêu tiền.

## Trả lời người dùng

Khi bắt đầu: một dòng việc gì. Khi xong: kết quả + ảnh + phần còn lại cần họ. Không menu, không câu hỏi. Ghi file không hỏi "May I write" vì `modes.automation: autonomous` + No-questions rule; mọi lần ghi được log ở bước 9.

Mỗi việc kết thúc bằng một khối:

```
Verdict: COMPLETE | INCOMPLETE — <phần còn lại> | BLOCKED — <lý do>
Kiểm: skill ✓ · thiết kế ✓/NONE · có sẵn ✓ · brief 9/9 · tsc/vitest/smoke <kết quả> · nhìn <OBSERVED|NOT VERIFIED>
Next step: /pm (việc tiếp theo) — hoặc phần cần người dùng
```
