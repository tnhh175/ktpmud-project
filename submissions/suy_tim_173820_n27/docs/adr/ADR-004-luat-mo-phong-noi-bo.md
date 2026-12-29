# ADR-004 — Luật mô phỏng nội bộ, quyết định bác sĩ lưu riêng

**Ngày lập:** 29/12/2026 · **Trạng thái:** hiện thực mô phỏng, ghi nhận hồi cứu.  
**Phạm vi:** FR16–28, FR53–54 · **Mốc đối chiếu:** `ed9271d`.

## Bối cảnh

Kết quả hỗ trợ có thể lỗi thời khi dữ liệu/quyền thay đổi; gợi ý máy không phải quyết định chuyên môn. Rà soát nguồn 22–23/10 và phạm vi nhập tay 19/11 ([ADR-005](ADR-005-nhap-tay-truoc-doi-chieu-excel.md)) tách dữ liệu hiện thực với tích hợp tương lai. [PR #4](https://github.com/tnhh175/ktpmud-project/pull/4) là hợp đồng/stub, chưa nối dịch vụ AI ngoài. [C2 mốc 15/12](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/architecture/architecture.md#c2-container) thể hiện luật nội bộ.

## Quyết định quan sát được

M1–M4 chạy luật mô phỏng trong FastAPI. `post_run()` kiểm quyền/điều kiện, phiên bản, idempotency nếu có, rồi lưu snapshot, `input_hash`, phiên bản bộ luật và ngữ cảnh vào lần chạy. Sau chạy/kiểm schema, backend so lại quyền, phiên bản và hash; đầu vào thay đổi thì ghi thất bại. `ai_module_decision` lưu riêng quyết định bác sĩ, tham chiếu lần chạy khi nguồn AI; nguồn manual có quy tắc riêng.

## Các phương án (phân tích hồi cứu)

- Tích hợp AI ngoài ngay: tách năng lực mô hình, nhưng thiếu hợp đồng, thẩm định, bảo vệ dữ liệu và kết nối phù hợp.
- Tách mock thành microservice: mở rộng độc lập nhưng thêm overhead mạng, triển khai, đồng bộ và xác thực liên dịch vụ.
- **Luật nội bộ + quyết định riêng (chọn):** dễ tái hiện, không phụ thuộc AI ngoài; dùng chung tài nguyên backend, cần kiểm thử tải/race.

## Hệ quả và giới hạn

Giữ dấu vết lần chạy/quyết định, ngăn nhận kết quả lỗi thời theo điều kiện kiểm. Rerun giữ lịch sử; không tự sinh y lệnh. Timeout chờ không đồng nghĩa cưỡng chế dừng tác vụ. Chưa xác minh toàn bộ HTTP/UI, tải, race/stale hoặc thẩm định lâm sàng.

## Minh chứng

[Điều phối](../../src/src/mvp/workflow.py#L822-L883) · [Quyết định](../../src/src/mvp/workflow.py#L989-L1063) · [Luật](../../src/src/mvp/workflow_mock.py) · [FK](../../src/database/init.sql#L3196). [Đánh giá 08/12](../../report/Danh-gia-AI.md#3-kết-quả-theo-module) ghi 34/34 ca kỹ thuật đã chọn tại `7581fef` (gọi hàm mock trực tiếp), không phải accuracy/lâm sàng. [Test Report](../../report/Test-Report-v1.md#5-lỗi-và-giới-hạn) và [29/12](../../report/kiem-chung-bo-sung-2026-12-29.md) ghi giới hạn/phạm vi riêng.
