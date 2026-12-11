# ADR-0006: Dịch vụ AI chủ nhà: máy chủ ngoài, ngân sách 3 s, mặc định tắt

## Status

Proposed

## Date

2026-12-11

## Last Verified

2026-12-11

## Decision Makers

user + Claude (autonomous); chờ user xác nhận để chuyển Accepted

## Summary

Mọi phản ứng của chủ có thoại viết sẵn; AI chỉ là phần thêm. Gọi một máy chủ nhỏ của nhóm, hạn 3,0 s, quá hạn thì bỏ; khóa API chỉ ở máy chủ, không bao giờ trong gói.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Web — three.js 0.186.1 (Vite 8.3.4, TypeScript 7.0.2) |
| **Domain** | Network / AI |
| **Layer** | Feature |
| **Knowledge Risk** | MEDIUM (STT/TTS/Web Speech không có trong engine-reference: NOT SOURCEABLE) |
| **References Consulted** | design/gdd/ai-owner-service.md; docs/engine-reference/web/ (không có trang nào về STT/TTS) |
| **Post-Cutoff APIs Used** | Không khẳng định API nào từ trí nhớ |
| **Verification Required** | Thử trên Quest 3: quyền mic, độ trễ thực; đọc tài liệu STT/TTS hiện hành trước khi viết mã |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | ADR-0002, ADR-0003 |
| **Enables** | Các epic liên quan |
| **Blocks** | Story của hệ thống liên quan cho đến khi Accepted |
| **Ordering Note** | Xem Related |

## Context

GDD yêu cầu AI không bao giờ chặn game, không có khóa trong `build:single`, bỏ câu trả về trễ, lọc nội dung và tự tắt sau 3 lỗi.

## Decision

- `AiOwnerService.ask(ctx): Promise<Line | null>` đứng sau interface; `AbortController` hủy ở 3,0 s (`AI_BUDGET_S` trong `data/config.json`).
- Chế độ mặc định **Off**; Scripted luôn hiện trước, câu AI hiện dưới nếu về kịp.
- Máy chủ trung gian giữ khóa; client chỉ biết URL. Phản hồi qua kiểm schema (`line` bắt buộc) và bộ lọc từ cấm; 3 lỗi liên tiếp thì chuyển Off.
- STT/TTS: tùy chọn, ẩn khi không có quyền mic; không viết mã cho đến khi có tài liệu hiện hành.

### Implementation Guidelines
- **Must never** đặt khóa API trong mã, dữ liệu hoặc gói build; test grep gói.
- **Must** có test cho: trễ 2,5 s hiện, 3,2 s bỏ, thiếu `line`, 3 lỗi → Off.
- **Must** để game chạy đầy đủ khi `ai.mode = off`.

## Alternatives Considered

### Gọi thẳng API từ trình duyệt
- **Pros**: Không cần máy chủ
- **Cons**: Lộ khóa, trái GDD
- **Rejection Reason**: Không an toàn

## Consequences

### Positive
- Game không phụ thuộc mạng.

### Negative
- Cần dựng và lưu trữ một máy chủ nhỏ (ngoài phạm vi repo này).

### Neutral
- Có thể tắt hoàn toàn khi demo.

## Risks

- Máy chủ chưa có / hết hạn → demo chạy ở chế độ Off.
- Độ trễ Quest thật khác dự kiến → đo ở Vertical Slice.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| ai-owner-service.md | Ngân sách 3 s, bỏ trả lời trễ, schema, bộ lọc, 3 lỗi → Off | `ask()` + AbortController + kiểm schema |
| ai-owner-service.md | Không khóa API trong build:single | Khóa chỉ ở máy chủ |

## Performance Implications

- **CPU**: không đáng kể. **Network**: một yêu cầu mỗi cảnh chọn, tối đa 3 s.

## Migration Plan

Chưa có mã; áp dụng khi viết story đầu tiên của hệ thống. **Rollback plan**: viết ADR thay thế, giữ interface.

## Validation Criteria

Test đơn vị đủ các ca trong Acceptance Criteria; grep gói không thấy khóa.

## Related

- `design/gdd/ai-owner-service.md`, `owner-reaction.md`, ADR-0009
