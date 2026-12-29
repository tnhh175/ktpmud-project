# ADR-001 — Ghim phiên bản biểu mẫu theo lượt khám

**Ngày lập:** 29/12/2026 · **Trạng thái:** đã hiện thực, ghi nhận hồi cứu.  
**Phạm vi:** FR43, FR04 · **Mốc đối chiếu:** `ed9271d`.

## Bối cảnh

Biểu mẫu có thể thay đổi trong khi lượt khám cũ đã được tạo hoặc xác nhận. Nếu luôn dùng bản đang phát hành, trường bắt buộc mới có thể làm lượt cũ bị báo thiếu dữ liệu. [PR #1](https://github.com/tnhh175/ktpmud-project/pull/1) ngày 18–19/11 đã nêu yêu cầu bổ sung trường qua phiên bản mới và giữ mẫu/dữ liệu cũ. [UML PR #3](https://github.com/tnhh175/ktpmud-project/pull/3) thể hiện một lượt gắn một FormVersion; đây là thiết kế giai đoạn trước.

## Quyết định quan sát được

Backend chọn mẫu đã phát hành khi mở lượt, ghi `visit.form_version_id` và đọc lại đúng ID đó. Khi phát hành, bản cũ chuyển `retired`, bản mới chuyển `published`. PostgreSQL có FK `ON DELETE RESTRICT` từ lượt đến phiên bản, cùng unique index giới hạn một phiên bản phát hành trên mỗi template.

## Các phương án (phân tích hồi cứu)

- Luôn dùng mẫu đang phát hành: dễ quản lý nhưng thay đổi ngầm cấu trúc và validation lượt cũ.
- Sao chép toàn bộ mẫu vào từng lượt: bản ghi tự chứa, nhưng trùng dữ liệu và tăng chi phí lưu trữ/quản trị.
- **Ghim ID phiên bản (chọn):** tái sử dụng cấu trúc đã phát hành, truy vết rõ; phải giữ phiên bản cũ và quản lý catalog.

## Hệ quả và giới hạn

Lượt mới dùng mẫu mới; lượt cũ đọc theo phiên bản đã ghim. Không tự chuyển mẫu lượt đang xử lý. FK ngăn xóa phiên bản đang được tham chiếu, nhưng không chứng minh toàn bộ catalog hay phiên bản bất biến tại DB. Chưa nghiệm thu mọi tình huống migration và thay đổi định nghĩa dùng chung.

## Minh chứng

[Tạo lượt](../../src/src/mvp/patients.py#L880-L924) · [Đọc mẫu](../../src/src/mvp/visits.py#L2024-L2038) · [Phát hành](../../src/src/mvp/admin.py#L1396-L1418) · [Unique index](../../src/database/init.sql#L2995) · [FK](../../src/database/init.sql#L3484) · [FR43](../RTM.md#fr43). [TC06](../../src/tests/test_mvp_e2e.py#L599-L654) và [TC10](../../src/tests/test_mvp_e2e.py#L697-L733) có PY18/PY19 đạt ở `7581fef` ngày 08/12 ([Test Report](../../report/Test-Report-v1.md)). Các ca đã chọn không chứng minh mọi FR43. Bản kiểm tra [29/12](../../report/kiem-chung-bo-sung-2026-12-29.md) ghi riêng; không thay mốc chấm.
