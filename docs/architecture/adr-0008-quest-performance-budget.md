# ADR-0008: Ngân sách hiệu năng Quest 3 và cách đo

## Status

Accepted (user xác nhận 2026-12-11)

## Date

2026-12-11

## Last Verified

2026-12-11

## Decision Makers

user + Claude (autonomous); chờ user xác nhận để chuyển Accepted

## Summary

Chốt ngân sách (72 fps / 13,9 ms, ≤ 25 000 tam giác và ≤ 100 draw call mỗi cảnh, ≤ 128 MB texture+mesh) và bắt buộc có bộ đếm trong game cùng một lần đo trên Quest ở mỗi cột mốc.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Web — three.js 0.186.1 (Vite 8.3.4, TypeScript 7.0.2) |
| **Domain** | Rendering / Performance |
| **Layer** | Foundation |
| **Knowledge Risk** | MEDIUM (chỉ đo được trên thiết bị; không có số liệu trong engine-reference) |
| **References Consulted** | `.claude/docs/technical-preferences.md`; design/gdd/world-asset-loading.md |
| **Post-Cutoff APIs Used** | Không khẳng định API nào từ trí nhớ |
| **Verification Required** | Đo trên Quest 3: khung hình, draw call, tam giác, bộ nhớ cảnh Bếp và Sân |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | ADR-0001 |
| **Enables** | Các epic liên quan |
| **Blocks** | Story của hệ thống liên quan cho đến khi Accepted |
| **Ordering Note** | Xem Related |

## Context

Quest 3 trình duyệt có giới hạn chặt; cần số đo thật thay vì suy đoán. Ngân sách chung từ `technical-preferences.md` (150 draw call, 512 MB) là trần; dự án đặt mục tiêu chặt hơn.

## Decision

- Bộ đếm `renderer.info` hiển thị trong chế độ dev (`?perf=1`) và ghi `sceneTriangles`, `sceneDrawCalls`.
- Biện pháp mặc định: gộp vật tĩnh, texture ≤ 32 màu theo art bible, vật liệu dùng chung, không bóng thời gian thực nặng.
- Mốc đo bắt buộc: cuối Vertical Slice trên Quest 3 thật; kết quả ghi vào `production/qa/` kèm ảnh chụp.
- Vượt ngân sách thì cắt chi tiết trước khi thêm tính năng.

### Implementation Guidelines
- **Must** hiển thị bộ đếm ở chế độ dev.
- **Must never** tuyên bố đạt 72 fps nếu chưa đo trên thiết bị.
- **Must** đo cảnh Sân khi bóng bay (xấu nhất).

## Alternatives Considered

### Không đặt ngân sách
- **Pros**: Nhanh
- **Cons**: Rủi ro tụt khung trong kính, gây say
- **Rejection Reason**: Không chấp nhận được

## Consequences

### Positive
- Có số liệu để quyết cắt giảm.

### Negative
- Cần thời gian đo trên thiết bị.

### Neutral
- Ngân sách có thể chỉnh sau khi đo.

## Risks

- Không có Quest tại thời điểm làm → chỉ đo máy tính; ghi rõ chưa đo Quest.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| world-asset-loading.md | ≤ 25 000 tam giác, ≤ 100 draw call, tải ≤ 3 s, ≤ 128 MB | Ngân sách + bộ đếm + mốc đo |
| ball-fetch-minigame.md | Cảnh Sân 72 fps | Đo ở cảnh xấu nhất |

## Performance Implications

- 13,9 ms mỗi khung; UI canvas chỉ vẽ lại khi đổi (ADR-0004).

## Migration Plan

Chưa có mã; áp dụng khi viết story đầu tiên của hệ thống. **Rollback plan**: viết ADR thay thế, giữ interface.

## Validation Criteria

Biên bản đo trên Quest 3 có ảnh chụp; hoặc ghi rõ NOT MEASURED.

## Related

- ADR-0001, ADR-0004, `design/art/art-bible.md` Section 8
