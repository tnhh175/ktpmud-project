# ADR-002 — Nhận lượt bằng cập nhật có điều kiện

**Ngày lập:** 29/12/2026 · **Trạng thái:** đã hiện thực, ghi nhận hồi cứu.  
**Phạm vi:** FR47–FR49 · **Mốc đối chiếu:** `ed9271d`.

## Bối cảnh

Hai bác sĩ có thể cùng nhìn một lượt đang chờ; nếu lần cập nhật sau ghi đè bác sĩ đã nhận, quyền sở hữu lượt sẽ sai. [PR #3](https://github.com/tnhh175/ktpmud-project/pull/3) nêu thiết kế hồ sơ/mở lượt/nhập tay. [Kiến trúc mốc 15/12](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/architecture/architecture.md#luồng-tiếp-nhận-và-xác-nhận) mô tả NVYT gửi và bác sĩ nhận lượt; không chứng minh thử đồng thời.

## Quyết định quan sát được

Hàng chờ truy vấn trạng thái `waiting`. API nhận lượt kiểm quyền `visits.claim`, thực hiện một UPDATE với điều kiện `id = … AND status = 'waiting'`, cùng lúc ghi `in_progress`, bác sĩ phụ trách, thời điểm nhận, tăng `row_version`. Không cập nhật được: 404 nếu lượt không tồn tại, 409 `VISIT_ALREADY_CLAIMED` nếu không còn waiting. Backend kiểm quyền trên thao tác tiếp theo; ghi audit.

## Các phương án (phân tích hồi cứu)

- Đọc trạng thái rồi UPDATE không điều kiện: đơn giản nhưng có cửa sổ race/ghi đè.
- Reservation hoặc khóa phân tán riêng: hỗ trợ điều phối đa dịch vụ nhưng tăng chi phí đồng bộ, vận hành.
- **UPDATE có điều kiện (chọn):** PostgreSQL giữ nguồn trạng thái duy nhất; một lệnh quyết định người nhận, không cần dịch vụ khóa riêng.

## Hệ quả và giới hạn

Theo thiết kế, yêu cầu đến sau không ghi đè lượt đã nhận; giao diện vẫn có thể cũ nên phải xử lý 409/tải lại. Quyền được kiểm ở máy chủ, không dựa riêng vào nút trên UI. Chưa chứng minh hai bác sĩ claim đồng thời; không bao hàm hội chẩn hay phân công dài hạn.

## Minh chứng

[Claim và queue](../../src/src/mvp/visits.py#L145-L174) · [Kiểm quyền](../../src/src/mvp/care.py#L82-L100) · [FR49](../RTM.md#fr49) · [BDD55](../user-stories.md#bdd55) · [API](../../src/api/openapi.yaml#L3497-L3559). PY13/PY15 ([TC01](../../src/tests/test_mvp_e2e.py#L329-L378), [TC03](../../src/tests/test_mvp_e2e.py#L437-L482)) đạt claim đơn và một biên quyền ngày 08/12 ở `7581fef`. [29/12](../../report/kiem-chung-bo-sung-2026-12-29.md) thử bootstrap, nhận lượt và seed lại giữ `in_progress`. Chưa có ca claim đồng thời; không coi toàn bộ FR49 đã đạt.
