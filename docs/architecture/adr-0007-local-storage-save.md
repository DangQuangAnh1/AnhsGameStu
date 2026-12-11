# ADR-0007: Lưu bộ sưu tập và cài đặt bằng localStorage

## Status

Accepted (user xác nhận 2026-12-11)

## Date

2026-12-11

## Last Verified

2026-12-11

## Decision Makers

user + Claude (autonomous); chờ user xác nhận để chuyển Accepted

## Summary

Lưu hai khóa `pawspective.v1.collection` và `pawspective.v1.settings` trong localStorage, bọc sau một interface `Storage` để thay thế và để test.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Web — three.js 0.186.1 (Vite 8.3.4, TypeScript 7.0.2) |
| **Domain** | Persistence |
| **Layer** | Foundation |
| **Knowledge Risk** | LOW (API trình duyệt chuẩn; tên API không nằm trong engine-reference) |
| **References Consulted** | design/gdd/save-settings-comfort.md |
| **Post-Cutoff APIs Used** | Không khẳng định API nào từ trí nhớ |
| **Verification Required** | Thử khi localStorage bị chặn (chế độ riêng tư) và JSON hỏng |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | ADR-0002 |
| **Enables** | Các epic liên quan |
| **Blocks** | Story của hệ thống liên quan cho đến khi Accepted |
| **Ordering Note** | Xem Related |

## Context

Cần giữ kết cục đã mở giữa các lần chơi, chịu được trường hợp bị chặn hoặc dữ liệu hỏng, không phụ thuộc mạng.

## Decision

- Interface `SaveStore { load(key), save(key, value), clearAll() }`; bản triển khai localStorage và bản bộ nhớ (dự phòng + test).
- Có `version` trong JSON; JSON sai → dùng mặc định và ghi cảnh báo; lỗi ghi → giữ trong phiên và phát sự kiện `saveFailed` để UI hiện 'chưa lưu được'.
- `clearAll()` chỉ xóa khóa bắt đầu bằng `pawspective.v1.`.

### Implementation Guidelines
- **Must** đi qua `SaveStore`; **must never** gọi localStorage trực tiếp từ logic.
- **Must** loại trùng id kết cục khi gộp.
- **Must** bao `try/catch` mọi truy cập.

## Alternatives Considered

### IndexedDB
- **Pros**: Dung lượng lớn
- **Cons**: Phức tạp, không cần
- **Rejection Reason**: Dữ liệu vài KB

### Không lưu
- **Pros**: Đơn giản
- **Cons**: Mất bộ sưu tập, trái GDD
- **Rejection Reason**: Trái yêu cầu

## Consequences

### Positive
- Đơn giản, test dễ.

### Negative
- Dữ liệu mất nếu người dùng xóa dữ liệu trình duyệt.

### Neutral
- Đổi sang kho khác chỉ cần adapter mới.

## Risks

- Trình duyệt Quest chặn localStorage → dự phòng bộ nhớ, đã xử lý.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| save-settings-comfort.md | Khóa pawspective.v1.*, JSON sai → mặc định | `SaveStore` + version |
| save-settings-comfort.md | Bị chặn → chạy trong phiên, báo chưa lưu được | Bản bộ nhớ + `saveFailed` |
| save-settings-comfort.md | Xóa dữ liệu chỉ đụng khóa của game | `clearAll()` theo tiền tố |

## Performance Implications

- Không đáng kể (vài KB).

## Migration Plan

Chưa có mã; áp dụng khi viết story đầu tiên của hệ thống. **Rollback plan**: viết ADR thay thế, giữ interface.

## Validation Criteria

Test: chặn, JSON hỏng, trùng id, xóa theo tiền tố.

## Related

- `design/gdd/save-settings-comfort.md`, `ending-collection.md`
