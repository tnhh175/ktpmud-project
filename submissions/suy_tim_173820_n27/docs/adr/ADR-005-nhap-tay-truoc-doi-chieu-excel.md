# ADR-005 — Nhập tay trước, dùng Excel đối chiếu trường

**Ngày lập:** 29/12/2026 · **Mốc quyết định phạm vi:** 19/11/2026.  
**Trạng thái:** áp dụng trong SRS/web; nhập tệp HIS thuộc mở rộng, chưa nghiệm thu.  
**Phạm vi:** FR04–05, FR54, FR08–15 · **Mốc đối chiếu:** `ed9271d`.

## Bối cảnh

Rà soát 22–23/10 phân biệt tệp Excel xuất từ HIS và dữ liệu do ứng dụng thu thập (JSON, khả năng xuất nhiều định dạng). Nhóm đề xuất nhận tệp trước rồi bổ sung biểu mẫu. Ngày 19/11, rà trình tự nghiệp vụ cho thấy tệp HIS có thể đến **sau khám**, nên nhóm không chọn file-first cho luồng chính.

## Quyết định

Tạo hồ sơ/lượt, nhập tay trước; Excel hỗ trợ đối chiếu danh sách trường, kiểu, đơn vị. Không buộc upload để bắt đầu luồng khám. FR08–15 (nhận, ánh xạ, đối chiếu và áp dụng tệp) là mở rộng. Bản hiện tại lưu nháp theo lượt, kiểm vai trò và dữ liệu, giữ trạng thái chưa biết thay vì tự suy giá trị.

## Các phương án

- **File-first (đề xuất rồi bác bỏ ngày 19/11):** có thể giảm nhập lại nếu tệp sẵn; nhưng cản luồng khám khi tệp đến sau, cần xử lý mapping và nguồn/đích.
- Nhập tay không tài liệu đối chiếu (phân tích hồi cứu): đơn giản nhưng dễ thiếu/sai trường, kiểu, đơn vị.
- **Nhập tay trước + đối chiếu Excel (chọn):** không phụ thuộc thời điểm xuất tệp; giữ cơ sở chuẩn hóa và tích hợp sau. Đổi lại phải nhập thủ công, còn nguy cơ sai/thiếu dữ liệu.

## Hệ quả và giới hạn

Luồng từ tiếp nhận đến xác nhận không chờ file. Đối chiếu Excel không đồng nghĩa upload, parse hoặc đồng bộ HIS đã chạy. Nhập tệp thật cần đặc tả, mapping, xác minh nguồn/đích và thử nghiệm riêng. Chưa đo thời gian nhập, chất lượng ánh xạ hay hiệu quả lâm sàng.

## Minh chứng

[UML PR #3](https://github.com/tnhh175/ktpmud-project/pull/3) có luồng nhập tay và nhận tệp riêng; [PR #4](https://github.com/tnhh175/ktpmud-project/pull/4) ghi rõ gateway stub. [SRS 7581fef L105](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/docs/SRS.md#L105) và [L141–149](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/docs/SRS.md#L141-L149) tách FR08–15 mở rộng và FR54 MVP. [FR05](../RTM.md#fr05) · [FR08](../RTM.md#fr08) · [FR54](../RTM.md#fr54). [TC02](../../src/tests/test_mvp_e2e.py#L379-L436)/[TC03](../../src/tests/test_mvp_e2e.py#L437-L482) có PY14/PY15 đạt ngày 08/12; [29/12](../../report/kiem-chung-bo-sung-2026-12-29.md) bootstrap synthetic nhập dữ liệu, gửi/nhận lượt; không chứng minh nhập tệp HIS.
