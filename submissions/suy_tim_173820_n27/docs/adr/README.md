# C4 và nhật ký quyết định kiến trúc (ADR) — HFCARE N27

**Ngày lập:** 29/12/2026. **Phạm vi:** hồ sơ bổ sung mức Xuất sắc, tách khỏi điểm nền mức Đạt.  
**Nguồn đối chiếu:** [PR #90, mã nguồn ed9271d](https://github.com/tnhh175/ktpmud-project/tree/ed9271db1e41fac16fefcf84293271100296211c/submissions/suy_tim_173820_n27); giữ nguyên [mốc chấm 531cd38](https://github.com/tnhh175/ktpmud-project/commit/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0).

## 1. Vị trí minh chứng C4

| Mức | Phạm vi | Tài liệu / sơ đồ |
|---|---|---|
| C1 — System context | HFCARE và ba vai trò sử dụng bản web: nhân viên y tế, bác sĩ, quản trị viên | [Kiến trúc, C1](../architecture/architecture.md#c1-ngữ-cảnh-hệ-thống) · [Draw.io](../diagrams/HFCARE_N27.drawio), tab 16 / Hình 3.15 |
| C2 — Container | Web SPA (HTML/CSS/JS); FastAPI/Python; PostgreSQL. Giao diện được backend phục vụ; M1–M4 chạy trong backend, không phải dịch vụ AI độc lập | [Kiến trúc, C2](../architecture/architecture.md#c2-container) · Draw.io tab 17 / Hình 3.16 · [Compose](../../src/compose.yaml) |
| C3 — Component | Các thành phần bên trong backend: router, xác thực/quyền, hồ sơ và lượt, quản trị, workflow M1–M4, truy cập dữ liệu và ghi nhật ký | [Kiến trúc, C3](../architecture/architecture.md#c3-thành-phần-backend) · Draw.io tab 18 / Hình 3.17 · [Mã backend](../../src/src/mvp/) |
| C4 — Code (bổ sung) | Điều phối lần chạy mô phỏng tại `post_run()` | [Kiến trúc, C4](../architecture/architecture.md#c4-mã-nguồn-thành-phần-hỗ-trợ-m1m4) · Draw.io tab 19 / Hình 3.18 · [workflow.py](../../src/src/mvp/workflow.py#L822-L883) |

C1–C3 đáp ứng góc nhìn được yêu cầu; C4 mức mã nguồn chỉ là minh họa bổ sung. Các sơ đồ kiến trúc ở đây mô tả bản web hiện thực. Sơ đồ kiến trúc đích có HIS/EMR, HL7/FHIR hoặc cổng bệnh nhân không đồng nghĩa đã triển khai. Railway là môi trường đã hết hạn; dùng Compose/local theo [README](../../README.md). Không suy diễn sơ đồ thành bằng chứng triển khai độc lập từng container logic.

### Mốc phát triển liên quan đến các quyết định

- Rà soát yêu cầu ngày 22–23/10/2026: phân biệt tệp Excel xuất từ HIS với dữ liệu do ứng dụng thu thập (định dạng JSON và khả năng xuất nhiều định dạng được đề cập). Đây là làm rõ **nguồn và cách sử dụng dữ liệu trong phạm vi thiết kế**, không chứng minh đã có kết nối hoặc parser bệnh viện chạy thật.
- Ngày 18–19/11/2026: [PR #1 — thiết kế CSDL MVP](https://github.com/tnhh175/ktpmud-project/pull/1) ghi nhận phiên bản biểu mẫu và yêu cầu giữ nguyên mẫu/dữ liệu lịch sử. Trong rà soát ngày 19/11, nhóm chuyển từ hướng nhận tệp trước sang **nhập tay trước, đối chiếu Excel để chuẩn hóa trường**, do tệp HIS có thể đến sau lượt khám. [PR #3 — thiết kế UML](https://github.com/tnhh175/ktpmud-project/pull/3) cho thấy luồng nhập tay và luồng nhận tệp được thiết kế riêng; [PR #4 — hợp đồng và gateway stub](https://github.com/tnhh175/ktpmud-project/pull/4) ghi rõ nhập tệp lúc đó chưa được xử lý thật. [SRS: luồng nhập tay tại L105](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/docs/SRS.md#L105) và [phạm vi FR08–FR15 tại L141–149](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/docs/SRS.md#L141-L149) chốt FR08–FR15 là mở rộng và luồng nhập tay không phụ thuộc upload.
- Rà soát kiến trúc ngày 15/12/2026 tổng hợp bốn quyết định kỹ thuật tương ứng ADR-001 đến ADR-004. [Bản kiến trúc ở mốc rà soát e5317721](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/architecture/architecture.md) đã thể hiện C1, C2, ERD và luồng tiếp nhận/xác nhận; đây **chưa phải bộ ADR**. Bản [architecture.md hiện tại](../architecture/architecture.md#quyết-định-kiến-trúc) và mã nguồn đi kèm làm rõ bốn quyết định. ADR-005 bổ sung riêng quyết định phạm vi 19/11.


## 2. Danh mục ADR

| ID | Quyết định được ghi nhận trong mã | Tình trạng xác minh |
|---|---|---|
| [ADR-001](ADR-001-ghim-phien-ban-bieu-mau.md) | Ghim phiên bản biểu mẫu theo lượt khám | Có hiện thực; các ca phiên bản đã chọn có bằng chứng |
| [ADR-002](ADR-002-nhan-luot-co-dieu-kien.md) | Nhận lượt bằng cập nhật có điều kiện trong PostgreSQL | Có hiện thực; claim đơn và biên quyền có bằng chứng, chưa thử đồng thời hai yêu cầu |
| [ADR-003](ADR-003-ban-chup-va-ban-sua.md) | Lưu snapshot xác nhận bất biến; bản sửa mở lại lượt | Có hiện thực; ca sửa/xác nhận lại đã chọn có bằng chứng |
| [ADR-004](ADR-004-luat-mo-phong-noi-bo.md) | Chạy luật mô phỏng nội bộ, lưu quyết định bác sĩ riêng | Có hiện thực mô phỏng; hồi quy kỹ thuật, chưa thẩm định lâm sàng hoặc phủ đầy đủ HTTP/UI |
| [ADR-005](ADR-005-nhap-tay-truoc-doi-chieu-excel.md) | Ưu tiên nhập tay, dùng Excel làm tài liệu đối chiếu trường; nhập tệp HIS thuộc mở rộng | Quyết định phạm vi đã ghi nhận; có minh chứng nhập tay và dữ liệu giả; không coi upload/import HIS đã chạy |

## 3. Cách đọc trạng thái và minh chứng

Năm bản ghi là **ADR lập hồi cứu ngày 29/12**: bốn quyết định kiến trúc được mô tả tại [architecture.md](../architecture/architecture.md#quyết-định-kiến-trúc) và quan sát trong mã ở SHA `ed9271d`, cùng một quyết định phạm vi được ghi nhận ngày 19/11. Các phương án trong ADR-001–004 được trình bày bằng phân tích hồi cứu; ADR-005 phân biệt phương án file-first thực sự đã được đề xuất và bác bỏ với phương án đối chiếu bổ sung tại ngày lập. Đây **không phải biên bản họp hoặc bằng chứng về những cân nhắc lịch sử ngoài phần đã xác định**. Không thay đổi quyết định nghiệp vụ hoặc mốc chấm.

- [Báo cáo ngày 08/12](../../report/Test-Report-v1.md): test lịch sử trên `7581fef`, 66/67 ca đã chọn đạt, có một ca tích hợp CORS chưa đạt lúc đó.
- [Minh chứng kiểm tra bổ sung 29/12](../../report/kiem-chung-bo-sung-2026-12-29.md): working tree của bản vá trên `f81b338`, pytest 20/20 đạt, 1 cảnh báo; bootstrap local kiểm tra ba vai trò, không tạo ca trùng và giữ trạng thái khi đã nhận. Không phải một run tại commit chấm hoặc tại HEAD.
- Không cộng hai bộ số, không coi test đã chọn là nghiệm thu toàn bộ FR, không coi mock là AI lâm sàng. Chưa xác minh hai Docker wrapper mới trong môi trường có Docker trước thời điểm lập ADR.

Đây là tài liệu truy vết thiết kế; không phải biên bản nghiệm thu hay kết quả kiểm thử mới.
