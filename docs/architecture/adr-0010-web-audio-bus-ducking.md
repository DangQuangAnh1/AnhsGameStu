# ADR-0010: Âm thanh: Web Audio với bus, ducking và mở khóa sau thao tác

## Status

Proposed

## Date

2026-12-11

## Last Verified

2026-12-11

## Decision Makers

user + Claude (autonomous); chờ user xác nhận để chuyển Accepted

## Summary

Âm thanh qua một mô-đun `audio` đứng sau interface, nghe sự kiện từ bus, có bus nhạc nền/hiệu ứng/giọng và ducking khi chủ nói; chỉ bắt đầu sau nút Bắt đầu.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Web — three.js 0.186.1 (Vite 8.3.4, TypeScript 7.0.2) |
| **Domain** | Audio |
| **Layer** | Presentation |
| **Knowledge Risk** | HIGH (engine-reference không có trang Web Audio: NOT SOURCEABLE) |
| **References Consulted** | design/gdd/audio.md; docs/engine-reference/web/ không có trang Web Audio |
| **Post-Cutoff APIs Used** | Không khẳng định API nào từ trí nhớ |
| **Verification Required** | Đọc tài liệu Web Audio hiện hành trước khi viết mã; thử trên Quest 3: bắt đầu sau thao tác, ducking, đỉnh ≤ −3 dBFS |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | ADR-0002 |
| **Enables** | Các epic liên quan |
| **Blocks** | Story của hệ thống liên quan cho đến khi Accepted |
| **Ordering Note** | Xem Related |

## Context

GDD audio yêu cầu ducking ≥ 7 dB trong ≤ 0,2 s, đỉnh ≤ −3 dBFS, không lỗi khi chưa có thao tác, thiếu tệp không làm hỏng game. Chi tiết API Web Audio chưa có nguồn trong repo.

## Decision

- Interface `AudioPlayer { play(cue), setBusGain(bus, g), duck(bus, db, ms) }`; mô-đun nghe sự kiện bus (ADR-0002).
- Triển khai bằng Web Audio của trình duyệt, **chỉ sau khi đọc tài liệu hiện hành** (NOT SOURCEABLE ở repo).
- Tệp thiếu → cảnh báo, không lỗi; mỗi cue có phụ đề/cue nhìn thấy đi kèm.

### Implementation Guidelines
- **Must** mở ngữ cảnh âm thanh sau thao tác người chơi.
- **Must** có bản câm (null player) để test không cần trình duyệt.

## Alternatives Considered

### Dùng thư viện âm thanh
- **Pros**: Nhanh
- **Cons**: Thêm phụ thuộc chưa kiểm
- **Rejection Reason**: Không cần ở quy mô này

## Consequences

### Positive
- Test được bằng null player.

### Negative
- Cần xác minh API khi viết.

### Neutral
- Có thể thay bằng thư viện sau.

## Risks

- API khác trí nhớ → bắt buộc đọc tài liệu trước khi viết mã.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| audio.md | Bắt đầu sau thao tác, không lỗi khi chưa có thao tác | Mở khóa sau nút Bắt đầu |
| audio.md | Ducking và đỉnh −3 dBFS | `duck()` + giới hạn bus |
| audio.md | Tệp thiếu thì cảnh báo | Phát qua interface, bắt lỗi |

## Performance Implications

- CPU thấp; bộ nhớ theo số mẫu âm nạp.

## Migration Plan

Chưa có mã; áp dụng khi viết story đầu tiên của hệ thống. **Rollback plan**: viết ADR thay thế, giữ interface.

## Validation Criteria

Test với null player; đo ducking và đỉnh bằng giá trị cấu hình.

## Related

- ADR-0002, `design/gdd/audio.md`
