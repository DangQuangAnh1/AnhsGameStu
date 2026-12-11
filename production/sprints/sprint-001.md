# Sprint 1 — 2026-12-11 20h00 đến 2026-12-12 04h00 (8 giờ đầu của khung thi 24 giờ)

## Sprint Goal
Lõi logic của một ngày (điều khiển máy tính, Boss, bốn buổi, chọn lựa, bậc kết cục) chạy đúng bằng test Vitest, trước khi dựng cảnh và tài sản 3D.

## Goal Prerequisites
| Needed to show the goal | Status |
|-------------------------|--------|
| None: mục tiêu chỉ gồm logic và test, không có gì để chạy hay hiển thị | exists |

## Capacity
- Tổng: 8 giờ (giờ 0–8 của khung thi); một người + Claude
- Buffer (20%): 1,6 giờ cho việc phát sinh
- Khả dụng: 6,4 giờ, trong khi Must Have ước lượng 14 giờ và Should Have 5 giờ: **kế hoạch đang vượt công suất** theo ước lượng chuẩn. Chưa có vận tốc thật nên chưa biết Claude làm nhanh hơn bao nhiêu; không giả định. Thứ tự cắt nếu thiếu giờ (từ cuối lên): ending-001, situation-001, day-001, rồi input-003. Lõi bắt buộc: world-001, boss-001, input-001, input-002.

## Tasks

### Must Have (Critical Path)
| ID | Task | Agent/Owner | Est. | Dependencies | Acceptance Criteria |
|----|------|-------------|------|-------------|-------------------|
| world-001 | Bus sự kiện, Rng có seed và loadAll() | Claude + người dùng | 2 giờ (M) | None | EventBus có kiểu: on/emit/off đồng bộ; Rng có seed cho kết quả lặp lại |
| boss-001 | Ba bản ghi Boss trong dữ liệu và mặc định an toàn | Claude + người dùng | 1 giờ (S) | None | speedMultiplier bằng 1,3 / 1,0 / 0,7 đúng thứ tự Chanh Vàng / Thầy Đồ / Bánh Bao; mọi cặp Boss chênh ≥ 0,3 |
| input-001 | Nhập liệu máy tính và camera 0,45 m | Claude + người dùng | 2 giờ (M) | None | Độ cao camera so với sàn bằng 0,45 m ± 0,01 m (đọc CAMERA_HEIGHT từ cấu hình) |
| input-002 | Di chuyển theo Boss, vùng chết, trượt dọc tường | Claude + người dùng | 2 giờ (M) | story trước trong epic | Chanh Vàng nghiêng hết cỡ đi thẳng 5 s được 10,4 m ± 0,2 m; Bánh Bao được 5,6 m ± 0,2 m |
| input-003 | Vùng tương tác và khóa di chuyển | Claude + người dùng | 1 giờ (S) | story trước trong epic | Chó cách NPC 1,5 m vào vùng: enteredInteractZone phát đúng một lần; ở 1,7 m không phát |
| day-001 | Máy trạng thái bốn buổi | Claude + người dùng | 2 giờ (M) | None | Thứ tự cảnh luôn là Bếp → Pet Town → Sân → Phòng khách rồi Kết cục |
| situation-001 | Dữ liệu tình huống và SceneResult | Claude + người dùng | 2 giờ (M) | None | Mỗi cảnh chọn có đúng 4 lựa chọn điểm 0–3 trong data/story.json (test dữ liệu) |
| ending-001 | Tính bậc và kết cục bí mật | Claude + người dùng | 2 giờ (M) | None | Tổng điểm 10, 7, 4, 0 cho bậc 0, 1, 2, 3; 9, 6, 3 cho 1, 2, 3 |

### Should Have
| ID | Task | Agent/Owner | Est. | Dependencies | Acceptance Criteria |
|----|------|-------------|------|-------------|-------------------|
| owner-001 | Phản ứng viết sẵn ≤ 0,3 s và pose mặc định | Claude + người dùng | 1 giờ (S) | None | Chọn bất kỳ lựa chọn: câu react đúng hiện trong ≤ 0,3 s kể cả khi AI tắt |
| ui-001 | Thẻ canvas trên quad và hitTest theo uv | Claude + người dùng | 4 giờ (L) | None | Thẻ ở 2 m: chữ thân cao ≥ 5,2 cm, tiêu đề ≥ 8,7 cm (đo) |

### Nice to Have
| ID | Task | Agent/Owner | Est. | Dependencies | Acceptance Criteria |
|----|------|-------------|------|-------------|-------------------|
| (không có: tài sản 3D và spike WebXR dời sang Sprint 2) | | | | | |

## Carryover from Previous Sprint
| Task | Reason | New Estimate |
|------|--------|-------------|
| (đây là sprint đầu) | | |

## Risks
| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Sprint vượt công suất (14 giờ Must / 6,4 giờ khả dụng) | Cao | Cao | Cắt theo thứ tự ghi ở Capacity; đo vận tốc sau 2 story đầu |
| Ước lượng chưa hiệu chỉnh (chưa có vận tốc thật) | Cao | Trung bình | Đo vận tốc cuối Sprint 1, chỉnh Sprint 2 |
| Tài sản 3D ~15 giờ dự kiến (PR-PHASE-GATE) dồn về cuối | Cao | Cao | Chạy img-to-3d nền (GPU) song song với code; đóng băng tài sản mới ở giờ thứ 18 |
| Luật cuộc thi phủ cả code và thoại, chưa hỏi ban tổ chức | Trung bình | Cao | Người dùng hỏi trước 20h00 11/12; chỉ viết tài liệu trước giờ thi nếu luật nghiêm |
| WebXR chưa kiểm trên Quest (NOT SOURCEABLE) | Trung bình | Cao | Story spike input-004 ở Sprint 2, đọc tài liệu hiện hành trước khi viết |

## Dependencies on External Factors
- Ban tổ chức xác nhận luật tái sử dụng tài sản (ADR-0005).
- Quyền truy cập Quest 3 cho spike WebXR (Sprint 2).

## Definition of Done for this Sprint
- [ ] All Must Have tasks completed
- [ ] All tasks pass acceptance criteria
- [ ] QA plan exists (`production/qa/qa-plan-sprint-001-[date].md`, from `/qa-plan sprint`)
- [ ] All Logic/Integration stories have passing unit/integration tests
- [ ] Smoke check passed (`/smoke-check sprint`)
- [ ] QA sign-off report: APPROVED or APPROVED WITH CONDITIONS (`/team-qa sprint`)
- [ ] No S1 or S2 bugs in delivered features
- [ ] Design documents updated for any deviations
- [ ] Code reviewed and merged

> PR-SPRINT skipped — Lean mode. QA plan: run `/qa-plan sprint` trước khi bắt đầu viết mã.

## Kế hoạch các sprint sau (tham khảo, chưa cam kết)
- Sprint 2 (giờ 8–16): spike WebXR (input-004), asset-loader (world-002, -003), situation-002, owner-002/003, ending-002/003, ui-002/003, boss-002, day-002/003, tài sản MVP (1 Boss, chủ, trộm, cảnh Bếp + Sân).
- Sprint 3 (giờ 16–24): đóng băng tài sản giờ 18, đo Quest, build:single, kiểm bản nộp (world-004), đánh bóng, chụp bằng chứng.
