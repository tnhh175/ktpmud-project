# ADR-003 — Lưu bản chụp xác nhận và mở bản sửa

**Ngày lập:** 29/12/2026 · **Trạng thái:** đã hiện thực, ghi nhận hồi cứu.  
**Phạm vi:** FR50, FR04 · **Mốc đối chiếu:** `ed9271d`.

## Bối cảnh

Khi cần đính chính sau xác nhận, ghi đè dữ liệu hiện hành sẽ làm mất nội dung đã xác nhận trước đó và khó truy vết lý do. [PR #1](https://github.com/tnhh175/ktpmud-project/pull/1) và [UML PR #3](https://github.com/tnhh175/ktpmud-project/pull/3) đã nêu nhu cầu lưu lịch sử phiên bản từ tháng 11. [Kiến trúc mốc 15/12](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/architecture/architecture.md#luồng-tiếp-nhận-và-xác-nhận) mô tả bước lưu bản xác nhận; cơ chế dưới đây được đối chiếu mã thật.

## Quyết định quan sát được

Khi xác nhận, backend ghi `confirmed_snapshot` vào `visit_revision`, kèm phiên bản biểu mẫu, số lần sửa, snapshot và người tạo. Mở bản sửa yêu cầu lý do tối thiểu 5 ký tự, kiểm quyền/phiên bản, khóa dòng. Backend ghi thêm `post_confirm_amendment`, đưa lượt làm việc về `in_progress`, tăng phiên bản; xác nhận lại tạo snapshot mới. Trigger PostgreSQL chặn UPDATE/DELETE trên bảng revision.

## Các phương án (phân tích hồi cứu)

- Sửa trực tiếp bản đã xác nhận: đơn giản và ít dung lượng nhưng mất trạng thái lịch sử.
- Event sourcing toàn bộ thao tác: truy vết chi tiết, nhưng tăng độ phức tạp lưu trữ, migration và tái tạo trạng thái.
- **Snapshot + bản làm việc (chọn):** đối chiếu được các lần xác nhận; đổi lại cần thêm dung lượng và quản lý phiên bản, lý do, điều kiện xác nhận lại.

## Hệ quả và giới hạn

Bản xác nhận cũ được giữ, bản mới phải xác nhận lại sau sửa; audit và snapshot bổ trợ nhau. Append-only ở DB không chứng minh cơ chế chống giả mạo bên ngoài DB, chữ ký số hoặc phục hồi đã nghiệm thu. Chưa phủ mọi dạng chỉnh sửa, xung đột đồng thời và lỗi vận hành.

## Minh chứng

[Ghi snapshot](../../src/src/mvp/visits.py#L2513-L2531) · [Kiểm lý do](../../src/src/mvp/visits.py#L2579-L2605) · [Bản sửa](../../src/src/mvp/visits.py#L2640-L2685) · [Trigger](../../src/database/init.sql#L3128) · [FR50](../RTM.md#fr50). [TC04](../../src/tests/test_mvp_e2e.py#L483-L550)/PY16 đạt kiểm lý do, giữ bản cũ, xác nhận lại ngày 08/12 tại `7581fef` ([Test Report](../../report/Test-Report-v1.md)). [29/12](../../report/kiem-chung-bo-sung-2026-12-29.md) ghi lần pytest bổ sung riêng; không thay mốc lịch sử.
