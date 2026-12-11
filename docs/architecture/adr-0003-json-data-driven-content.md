# ADR-0003: Nội dung điều khiển bằng dữ liệu JSON

## Status

Accepted (user xác nhận 2026-12-11)

## Date

2026-12-10

## Last Verified

2026-12-10

## Decision Makers

user + Claude (autonomous); chờ user xác nhận để chuyển Accepted

## Summary

Câu chữ, điểm, ngưỡng, kết cục, Boss, kệ hàng và bố cục cảnh cần chỉnh nhanh mà không biên dịch lại. Quyết định: lưu trong `data/story.json`, `data/scenes/*.json`, `data/config.json`, nạp lúc khởi động và kiểm lược đồ.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Web — Vite 8.3.4, TypeScript 7.0.2 |
| **Domain** | Core |
| **Layer** | Foundation |
| **Knowledge Risk** | MEDIUM (Vite 8 đổi cách nhập tài sản/JSON: đọc `breaking-changes.md` trước khi cấu hình) |
| **References Consulted** | `docs/engine-reference/web/breaking-changes.md`, `VERSION.md` |
| **Post-Cutoff APIs Used** | Không khẳng định; cách nhập JSON của Vite 8 cần kiểm |
| **Verification Required** | `npm run build` và `npm run build:single` đóng gói đúng các tệp JSON |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | ADR-0002 |
| **Enables** | tất cả GDD có dữ liệu |
| **Blocks** | story nạp dữ liệu |
| **Ordering Note** | Sau ADR-0002 |

## Context

### Problem Statement
Coding standards: giá trị gameplay phải ở cấu hình ngoài. Game có nhiều chữ tiếng Việt và số cần chỉnh.

### Current State
Scaffold có `data/config.json` mẫu.

### Constraints
- Bản `build:single` phải mang cả dữ liệu.
- Tiếng Việt UTF-8.

### Requirements
- Chỉnh câu chữ/điểm mà không đổi mã.
- Kiểm tra dữ liệu hỏng lúc nạp (không sập game).

## Decision

- `data/story.json`: Boss, cảnh, lựa chọn (4 lựa chọn, điểm 0–3, `react`, `pose`, kết cục theo Boss), bậc `tiers`, `endings`, `secret`, `affinity`, `shop`.
- `data/scenes/<id>.json`: tài sản, vị trí, va chạm, vùng đi được, điểm neo UI.
- `data/config.json`: hằng số (tốc độ, bán kính, ngân sách, 3 s AI...).
- Một hàm `loadAll()` đọc, kiểm lược đồ (tự viết, không thêm thư viện), áp mặc định có cảnh báo cho trường thiếu theo các Edge Cases trong GDD.
- Bản `build:single` nhúng JSON vào gói.

### Architecture Diagram
`data/*.json` → `loadAll()` → đối tượng đã kiểm → truyền vào các mô-đun (DI).

### Key Interfaces
`loadAll(): Promise<GameData>`; `GameData { story, scenes, config }`.

### Implementation Guidelines
- **Must** có test kiểm dữ liệu: mỗi (Boss, bậc) có kết cục; mỗi cảnh chọn đúng 4 lựa chọn; nhãn lựa chọn không dài hơn hai dòng.
- **Must never** viết chữ hiển thị hay điểm vào mã.

## Alternatives Considered

### Alternative 1: Viết cứng trong TypeScript
- **Pros**: có kiểu tĩnh, không cần nạp.
- **Cons**: trái coding standards, sửa chữ phải biên dịch.
- **Estimated Effort**: thấp.
- **Rejection Reason**: không data-driven.

### Alternative 2: CSV/Google Sheets
- **Pros**: người không code sửa được.
- **Cons**: thêm bước đồng bộ, rủi ro mạng, tiếng Việt qua CSV dễ lỗi.
- **Estimated Effort**: trung bình.
- **Rejection Reason**: JSON đủ cho nhóm nhỏ.

## Consequences

### Positive
- Chỉnh nhanh; kiểm thử dữ liệu; một nguồn sự thật.

### Negative
- Cần kiểm lược đồ tự viết.

### Neutral
- Có thể sinh JSON từ công cụ khác sau.

## Risks
- Dữ liệu sai làm game hỏng → kiểm lúc nạp và giá trị mặc định có cảnh báo.
- Cách Vite 8 nhập JSON thay đổi → kiểm ở build đầu tiên.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| situation-choice.md | Dữ liệu ở `data/story.json`; 4 lựa chọn mỗi cảnh | cấu trúc JSON + test |
| ending-collection.md | `tiers`, `endings`, `secret` ở dữ liệu | cùng tệp |
| world-asset-loading.md | Cảnh mô tả bằng tệp, mã không chứa tọa độ | `data/scenes/*.json` |
| boss-traits.md | Ba bản ghi Boss | `story.json` → `bosses` |
| pet-town-shop.md | Sản phẩm mẫu | `story.json` → `shop` |

## Performance Implications
- **CPU**: nạp một lần, không đáng kể.
- **Memory**: vài chục KB.
- **Load Time**: không đáng kể.
- **Network**: bản dev nạp từ tệp; `build:single` nhúng sẵn.

## Migration Plan
Không có mã cũ; sao chép cấu trúc từ demo cũ chỉ khi chấp nhận quy tắc cuộc thi (ADR-0005).

**Rollback plan**: giữ lược đồ phiên bản (`version` trong JSON).

## Validation Criteria
Test dữ liệu chạy sạch; thay đổi một câu thoại không cần biên dịch lại bản dev.

## Related
- ADR-0002, ADR-0005
- `design/gdd/situation-choice.md`, `ending-collection.md`, `world-asset-loading.md`
