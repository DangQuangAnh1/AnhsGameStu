# ADR-0002: Mô-đun logic thuần dữ liệu, bus sự kiện, dependency injection

## Status

Accepted (user xác nhận 2026-12-11)

## Date

2026-12-10

## Last Verified

2026-12-10

## Decision Makers

user + Claude (autonomous); chờ user xác nhận để chuyển Accepted

## Summary

Cần một cách tổ chức mã để kiểm thử luật chơi mà không cần WebGL và để các hệ thống không gọi chéo nhau. Quyết định: logic game (điểm, bậc, kết cục, nhặt bóng, Boss) là hàm thuần trên dữ liệu, không import three.js; các hệ thống nói chuyện qua một bus sự kiện có kiểu; phụ thuộc truyền vào bằng tham số, không dùng singleton toàn cục.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Web — three.js 0.186.1, TypeScript 7.0.2 |
| **Domain** | Core |
| **Layer** | Foundation |
| **Knowledge Risk** | LOW (mẫu thiết kế thuần TypeScript; TypeScript 7 có thay đổi cấu hình: đọc `breaking-changes.md` khi chỉnh `tsconfig`) |
| **References Consulted** | `docs/engine-reference/web/VERSION.md`, `breaking-changes.md` (mục TypeScript) |
| **Post-Cutoff APIs Used** | Không |
| **Verification Required** | `npm test` và `npm run build` chạy sạch sau khi dựng khung module |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | None |
| **Enables** | mọi epic logic (situation, owner, ending, fetch, boss) |
| **Blocks** | Mọi story logic |
| **Ordering Note** | Viết trước khi tạo cấu trúc thư mục `src/game/` |

## Context

### Problem Statement
Coding standards yêu cầu logic có thể kiểm thử bằng dependency injection, giá trị theo dữ liệu. Game có nhiều hệ thống chạm nhau (13 hệ thống).

### Current State
Scaffold có `src/game/rules.ts` và `src/hook.ts` (khung mẫu), chưa có logic.

### Constraints
- Test nhanh bằng Vitest (không cần trình duyệt).
- Không bật lại vòng phụ thuộc vòng tròn.
- Thời gian hạn chế.

### Requirements
- Logic kiểm thử được không cần render.
- Một nơi duy nhất sở hữu từng dữ liệu (module ownership trong `architecture.md`).

## Decision

1. Thư mục `src/game/<module>/` cho từng mô-đun; mô-đun logic (`boss`, `situation`, `owner`, `ending`, `fetch`, `day`) **không import `three`**.
2. Giao tiếp bằng **bus sự kiện có kiểu** (`EventBus<Events>`): `enteredInteractZone`, `sceneResult`, `reactionShown`, `dayEnded`, `endingUnlocked`, ...; đồng bộ, không giữ trạng thái toàn cục.
3. Phụ thuộc được truyền khi khởi tạo (`createDay({ bus, story, rng, clock })`); số ngẫu nhiên đi qua một bộ tạo có seed (`rng`) để test lặp lại.
4. Mô-đun chạm engine (`world`, `input`, `ui`, `audio`) nằm ở `src/engine/` và chỉ nói chuyện với logic qua bus và interface.
5. Dữ liệu từ `data/*.json`, kiểm tra bằng bộ kiểm lược đồ lúc nạp.

### Architecture Diagram
```
data/*.json ─► loaders ─► logic modules (pure) ◄─► EventBus ◄─► engine modules (three.js, WebXR, WebAudio)
```

### Key Interfaces
`EventBus<E>`: `on(type, cb)`, `emit(type, payload)`, `off`. `Rng`: `next(): number` (có seed).

### Implementation Guidelines
- **Must** đặt hằng số/giá trị tuning vào dữ liệu, không viết cứng.
- **Must never** dùng singleton toàn cục cho trạng thái game.
- **Must never** import `three` từ `src/game/*` (trừ `src/engine/*`).
- Mọi hàm công khai có doc comment.

## Alternatives Considered

### Alternative 1: Mô-đun gọi trực tiếp nhau
- **Description**: import chéo giữa các hệ thống.
- **Pros**: ít mã bus.
- **Cons**: vòng phụ thuộc, khó test, khó thay thế.
- **Estimated Effort**: thấp lúc đầu, cao về sau.
- **Rejection Reason**: trái standard "dependency injection over singletons".

### Alternative 2: ECS đầy đủ
- **Description**: entity-component-system.
- **Pros**: mở rộng tốt.
- **Cons**: quá nặng cho 13 hệ thống nhỏ, chưa có thư viện được chọn.
- **Estimated Effort**: cao.
- **Rejection Reason**: không cần ở quy mô này.

## Consequences

### Positive
- Test logic nhanh; thay thế được từng mô-đun; ít lỗi chéo.

### Negative
- Cần viết bus và quy ước sự kiện; hơi nhiều khung.

### Neutral
- Giữ khả năng chuyển sang ECS về sau.

## Risks
- Sự kiện bị phát nhiều lần hoặc sai thứ tự → định nghĩa tập sự kiện cố định và test thứ tự.
- Quá nhiều sự kiện làm khó theo dõi → bật log sự kiện ở chế độ dev.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| day-flow-scenes.md | nhận `enteredInteractZone`, gửi kết quả bốn buổi | sự kiện trên bus |
| situation-choice.md / owner-reaction.md / ending-collection.md | luật thuần, kiểm bằng test | logic không phụ thuộc engine |
| ball-fetch-minigame.md | điểm đáp có seed, lặp lại được | `Rng` có seed |
| boss-traits.md | khác biệt Boss kiểm bằng test | dữ liệu + hàm thuần |

## Performance Implications
- **CPU**: bus đồng bộ, chi phí không đáng kể.
- **Memory**: không đáng kể.
- **Load Time**: không.
- **Network**: không.

## Migration Plan
Dựng lại `src/game/` từ khung mẫu của scaffold; xóa mã mẫu `rules.ts` khi có module thật.

**Rollback plan**: chưa có mã phụ thuộc; có thể đổi khung trước khi viết logic.

## Validation Criteria
Toàn bộ logic có test Vitest chạy không cần WebGL; không file nào trong `src/game/` import `three` (kiểm bằng grep trong CI).

## Related
- `docs/architecture/architecture.md` (Module Ownership, API Boundaries)
- `.claude/docs/coding-standards.md`
