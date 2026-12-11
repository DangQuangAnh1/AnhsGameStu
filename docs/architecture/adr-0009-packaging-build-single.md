# ADR-0009: Đóng gói: build thường và build:single, không khóa trong gói

## Status

Accepted (user xác nhận 2026-12-11)

## Date

2026-12-11

## Last Verified

2026-12-11

## Decision Makers

user + Claude (autonomous); chờ user xác nhận để chuyển Accepted

## Summary

Hai đường đóng gói: `npm run build` (thư mục `dist/`) để dev và `npm run build:single` (một tệp HTML) để nộp. Bản nộp lọc tài sản `allowed_for_submission` và không chứa khóa bí mật.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Web — three.js 0.186.1 (Vite 8.3.4, TypeScript 7.0.2) |
| **Domain** | Build / Release |
| **Layer** | Foundation |
| **Knowledge Risk** | MEDIUM (Vite 8 + vite-plugin-singlefile 2.3.3: kiểm cấu hình theo breaking-changes.md) |
| **References Consulted** | docs/engine-reference/web/VERSION.md, breaking-changes.md |
| **Post-Cutoff APIs Used** | Không khẳng định API nào từ trí nhớ |
| **Verification Required** | `npm run build` và `npm run build:single` đều chạy; grep gói không thấy khóa; bản nộp lọc tài sản theo ADR-0005 |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | ADR-0003, ADR-0005 |
| **Enables** | Các epic liên quan |
| **Blocks** | Story của hệ thống liên quan cho đến khi Accepted |
| **Ordering Note** | Xem Related |

## Context

Cuộc thi cần một sản phẩm chạy được dễ chia sẻ; cần bảo đảm không lộ khóa và đúng luật tài sản.

## Decision

- Script `tools/check-submission` (khi có) kiểm: không chuỗi giống khóa API; mọi tài sản trong gói có `allowed_for_submission: true`.
- JSON và phông nhúng vào gói single.

### Implementation Guidelines
- **Must** chạy kiểm tra nộp bài trước khi phát hành.
- **Must never** commit tệp `.env` hay khóa.

## Alternatives Considered

### Chỉ có build thường
- **Pros**: Đơn giản
- **Cons**: Khó chia sẻ
- **Rejection Reason**: Cần một tệp để nộp

## Consequences

### Positive
- Nộp được một tệp; kiểm tra tự động.

### Negative
- Gói lớn nếu nhiều .glb.

### Neutral
- Có thể host thư mục `dist/`.

## Risks

- Kích thước gói single quá lớn khi nhúng nhiều model → dùng dist/ hoặc nén.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| ai-owner-service.md | Không khóa API trong build:single | Kiểm gói trước khi nộp |
| world-asset-loading.md | Chỉ tài sản hợp lệ | Lọc theo provenance |

## Performance Implications

- Tải trang: kích thước gói ảnh hưởng thời gian tải.

## Migration Plan

Chưa có mã; áp dụng khi viết story đầu tiên của hệ thống. **Rollback plan**: viết ADR thay thế, giữ interface.

## Validation Criteria

Kiểm tra nộp bài chạy sạch.

## Related

- ADR-0003, ADR-0005, ADR-0006
