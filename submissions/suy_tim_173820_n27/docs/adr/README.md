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


## 2. Danh mục ADR (5 quyết định trong cùng một file)

| ID | Quyết định được ghi nhận trong mã | Tình trạng xác minh |
|---|---|---|
| [ADR-001](#adr-001) | Ghim phiên bản biểu mẫu theo lượt khám | Có hiện thực; các ca phiên bản đã chọn có bằng chứng |
| [ADR-002](#adr-002) | Nhận lượt bằng cập nhật có điều kiện trong PostgreSQL | Có hiện thực; claim đơn và biên quyền có bằng chứng, chưa thử đồng thời tại mốc 15440d92; xem bổ sung 29/12 cuối file |
| [ADR-003](#adr-003) | Lưu snapshot xác nhận bất biến; bản sửa mở lại lượt | Có hiện thực; ca sửa/xác nhận lại đã chọn có bằng chứng |
| [ADR-004](#adr-004) | Chạy luật mô phỏng nội bộ, lưu quyết định bác sĩ riêng | Có hiện thực mô phỏng; hồi quy kỹ thuật, chưa thẩm định lâm sàng hoặc phủ đầy đủ HTTP/UI |
| [ADR-005](#adr-005) | Ưu tiên nhập tay, dùng Excel làm tài liệu đối chiếu trường; nhập tệp HIS thuộc mở rộng | Quyết định phạm vi đã ghi nhận; có minh chứng nhập tay và dữ liệu giả; không coi upload/import HIS đã chạy |

## 3. Cách đọc trạng thái và minh chứng

Năm bản ghi là **ADR lập hồi cứu ngày 29/12**: bốn quyết định kiến trúc được mô tả tại [architecture.md](../architecture/architecture.md#quyết-định-kiến-trúc) và quan sát trong mã ở SHA `ed9271d`, cùng một quyết định phạm vi được ghi nhận ngày 19/11. Các phương án trong ADR-001–004 được trình bày bằng phân tích hồi cứu; ADR-005 phân biệt phương án file-first thực sự đã được đề xuất và bác bỏ với phương án đối chiếu bổ sung tại ngày lập. Đây **không phải biên bản họp hoặc bằng chứng về những cân nhắc lịch sử ngoài phần đã xác định**. Không thay đổi quyết định nghiệp vụ hoặc mốc chấm.

- [Báo cáo ngày 08/12](../../report/Test-Report-v1.md): test lịch sử trên `7581fef`, 66/67 ca đã chọn đạt, có một ca tích hợp CORS chưa đạt lúc đó.
- [Minh chứng kiểm tra bổ sung 29/12](../../report/kiem-chung-bo-sung-2026-12-29.md): working tree của bản vá trên `f81b338`, pytest 20/20 đạt, 1 cảnh báo; bootstrap local kiểm tra ba vai trò, không tạo ca trùng và giữ trạng thái khi đã nhận. Không phải một run tại commit chấm hoặc tại HEAD.
- Không cộng hai bộ số, không coi test đã chọn là nghiệm thu toàn bộ FR, không coi mock là AI lâm sàng. Chưa xác minh hai Docker wrapper mới trong môi trường có Docker trước thời điểm lập ADR.

Đây là tài liệu truy vết thiết kế; không phải biên bản nghiệm thu hay kết quả kiểm thử mới.

---

## ADR-001

**Ghim phiên bản biểu mẫu theo lượt khám**

**Ngày lập:** 29/12/2026 · **Trạng thái:** đã hiện thực, ghi nhận hồi cứu.  
**Phạm vi:** FR43, FR04 · **Mốc đối chiếu:** `ed9271d`.

### Bối cảnh

Biểu mẫu có thể thay đổi trong khi lượt khám cũ đã được tạo hoặc xác nhận. Nếu luôn dùng bản đang phát hành, trường bắt buộc mới có thể làm lượt cũ bị báo thiếu dữ liệu. [PR #1](https://github.com/tnhh175/ktpmud-project/pull/1) ngày 18–19/11 đã nêu yêu cầu bổ sung trường qua phiên bản mới và giữ mẫu/dữ liệu cũ. [UML PR #3](https://github.com/tnhh175/ktpmud-project/pull/3) thể hiện một lượt gắn một FormVersion; đây là thiết kế giai đoạn trước.

### Quyết định quan sát được

Backend chọn mẫu đã phát hành khi mở lượt, ghi `visit.form_version_id` và đọc lại đúng ID đó. Khi phát hành, bản cũ chuyển `retired`, bản mới chuyển `published`. PostgreSQL có FK `ON DELETE RESTRICT` từ lượt đến phiên bản, cùng unique index giới hạn một phiên bản phát hành trên mỗi template.

### Các phương án (phân tích hồi cứu)

- Luôn dùng mẫu đang phát hành: dễ quản lý nhưng thay đổi ngầm cấu trúc và validation lượt cũ.
- Sao chép toàn bộ mẫu vào từng lượt: bản ghi tự chứa, nhưng trùng dữ liệu và tăng chi phí lưu trữ/quản trị.
- **Ghim ID phiên bản (chọn):** tái sử dụng cấu trúc đã phát hành, truy vết rõ; phải giữ phiên bản cũ và quản lý catalog.

### Hệ quả và giới hạn

Lượt mới dùng mẫu mới; lượt cũ đọc theo phiên bản đã ghim. Không tự chuyển mẫu lượt đang xử lý. FK ngăn xóa phiên bản đang được tham chiếu, nhưng không chứng minh toàn bộ catalog hay phiên bản bất biến tại DB. Chưa nghiệm thu mọi tình huống migration và thay đổi định nghĩa dùng chung.

### Minh chứng

[Tạo lượt](../../src/src/mvp/patients.py#L880-L924) · [Đọc mẫu](../../src/src/mvp/visits.py#L2024-L2038) · [Phát hành](../../src/src/mvp/admin.py#L1396-L1418) · [Unique index](../../src/database/init.sql#L2995) · [FK](../../src/database/init.sql#L3484) · [FR43](../RTM.md#fr43). [TC06](../../src/tests/test_mvp_e2e.py#L599-L654) và [TC10](../../src/tests/test_mvp_e2e.py#L697-L733) có PY18/PY19 đạt ở `7581fef` ngày 08/12 ([Test Report](../../report/Test-Report-v1.md)). Các ca đã chọn không chứng minh mọi FR43. Bản kiểm tra [29/12](../../report/kiem-chung-bo-sung-2026-12-29.md) ghi riêng; không thay mốc chấm.

---

## ADR-002

**Nhận lượt bằng cập nhật có điều kiện**

**Ngày lập:** 29/12/2026 · **Trạng thái:** đã hiện thực, ghi nhận hồi cứu.  
**Phạm vi:** FR47–FR49 · **Mốc đối chiếu:** `ed9271d`.

### Bối cảnh

Hai bác sĩ có thể cùng nhìn một lượt đang chờ; nếu lần cập nhật sau ghi đè bác sĩ đã nhận, quyền sở hữu lượt sẽ sai. [PR #3](https://github.com/tnhh175/ktpmud-project/pull/3) nêu thiết kế hồ sơ/mở lượt/nhập tay. [Kiến trúc mốc 15/12](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/architecture/architecture.md#luồng-tiếp-nhận-và-xác-nhận) mô tả NVYT gửi và bác sĩ nhận lượt; không chứng minh thử đồng thời.

### Quyết định quan sát được

Hàng chờ truy vấn trạng thái `waiting`. API nhận lượt kiểm quyền `visits.claim`, thực hiện một UPDATE với điều kiện `id = … AND status = 'waiting'`, cùng lúc ghi `in_progress`, bác sĩ phụ trách, thời điểm nhận, tăng `row_version`. Không cập nhật được: 404 nếu lượt không tồn tại, 409 `VISIT_ALREADY_CLAIMED` nếu không còn waiting. Backend kiểm quyền trên thao tác tiếp theo; ghi audit.

### Các phương án (phân tích hồi cứu)

- Đọc trạng thái rồi UPDATE không điều kiện: đơn giản nhưng có cửa sổ race/ghi đè.
- Reservation hoặc khóa phân tán riêng: hỗ trợ điều phối đa dịch vụ nhưng tăng chi phí đồng bộ, vận hành.
- **UPDATE có điều kiện (chọn):** PostgreSQL giữ nguồn trạng thái duy nhất; một lệnh quyết định người nhận, không cần dịch vụ khóa riêng.

### Hệ quả và giới hạn

Theo thiết kế, yêu cầu đến sau không ghi đè lượt đã nhận; giao diện vẫn có thể cũ nên phải xử lý 409/tải lại. Quyền được kiểm ở máy chủ, không dựa riêng vào nút trên UI. Tại mốc lập ADR chưa chứng minh hai bác sĩ claim đồng thời; xem bổ sung 29/12 ở cuối file; không bao hàm hội chẩn hay phân công dài hạn.

### Minh chứng

[Claim và queue](../../src/src/mvp/visits.py#L145-L174) · [Kiểm quyền](../../src/src/mvp/care.py#L82-L100) · [FR49](../RTM.md#fr49) · [BDD55](../user-stories.md#bdd55) · [API](../../src/api/openapi.yaml#L3497-L3559). PY13/PY15 ([TC01](../../src/tests/test_mvp_e2e.py#L329-L378), [TC03](../../src/tests/test_mvp_e2e.py#L437-L482)) đạt claim đơn và một biên quyền ngày 08/12 ở `7581fef`. [29/12](../../report/kiem-chung-bo-sung-2026-12-29.md) thử bootstrap, nhận lượt và seed lại giữ `in_progress`. Chưa có ca claim đồng thời; không coi toàn bộ FR49 đã đạt.

---

## ADR-003

**Lưu bản chụp xác nhận và mở bản sửa**

**Ngày lập:** 29/12/2026 · **Trạng thái:** đã hiện thực, ghi nhận hồi cứu.  
**Phạm vi:** FR50, FR04 · **Mốc đối chiếu:** `ed9271d`.

### Bối cảnh

Khi cần đính chính sau xác nhận, ghi đè dữ liệu hiện hành sẽ làm mất nội dung đã xác nhận trước đó và khó truy vết lý do. [PR #1](https://github.com/tnhh175/ktpmud-project/pull/1) và [UML PR #3](https://github.com/tnhh175/ktpmud-project/pull/3) đã nêu nhu cầu lưu lịch sử phiên bản từ tháng 11. [Kiến trúc mốc 15/12](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/architecture/architecture.md#luồng-tiếp-nhận-và-xác-nhận) mô tả bước lưu bản xác nhận; cơ chế dưới đây được đối chiếu mã thật.

### Quyết định quan sát được

Khi xác nhận, backend ghi `confirmed_snapshot` vào `visit_revision`, kèm phiên bản biểu mẫu, số lần sửa, snapshot và người tạo. Mở bản sửa yêu cầu lý do tối thiểu 5 ký tự, kiểm quyền/phiên bản, khóa dòng. Backend ghi thêm `post_confirm_amendment`, đưa lượt làm việc về `in_progress`, tăng phiên bản; xác nhận lại tạo snapshot mới. Trigger PostgreSQL chặn UPDATE/DELETE trên bảng revision.

### Các phương án (phân tích hồi cứu)

- Sửa trực tiếp bản đã xác nhận: đơn giản và ít dung lượng nhưng mất trạng thái lịch sử.
- Event sourcing toàn bộ thao tác: truy vết chi tiết, nhưng tăng độ phức tạp lưu trữ, migration và tái tạo trạng thái.
- **Snapshot + bản làm việc (chọn):** đối chiếu được các lần xác nhận; đổi lại cần thêm dung lượng và quản lý phiên bản, lý do, điều kiện xác nhận lại.

### Hệ quả và giới hạn

Bản xác nhận cũ được giữ, bản mới phải xác nhận lại sau sửa; audit và snapshot bổ trợ nhau. Append-only ở DB không chứng minh cơ chế chống giả mạo bên ngoài DB, chữ ký số hoặc phục hồi đã nghiệm thu. Chưa phủ mọi dạng chỉnh sửa, xung đột đồng thời và lỗi vận hành.

### Minh chứng

[Ghi snapshot](../../src/src/mvp/visits.py#L2513-L2531) · [Kiểm lý do](../../src/src/mvp/visits.py#L2579-L2605) · [Bản sửa](../../src/src/mvp/visits.py#L2640-L2685) · [Trigger](../../src/database/init.sql#L3128) · [FR50](../RTM.md#fr50). [TC04](../../src/tests/test_mvp_e2e.py#L483-L550)/PY16 đạt kiểm lý do, giữ bản cũ, xác nhận lại ngày 08/12 tại `7581fef` ([Test Report](../../report/Test-Report-v1.md)). [29/12](../../report/kiem-chung-bo-sung-2026-12-29.md) ghi lần pytest bổ sung riêng; không thay mốc lịch sử.

---

## ADR-004

**Luật mô phỏng nội bộ, quyết định bác sĩ lưu riêng**

**Ngày lập:** 29/12/2026 · **Trạng thái:** hiện thực mô phỏng, ghi nhận hồi cứu.  
**Phạm vi:** FR16–28, FR53–54 · **Mốc đối chiếu:** `ed9271d`.

### Bối cảnh

Kết quả hỗ trợ có thể lỗi thời khi dữ liệu/quyền thay đổi; gợi ý máy không phải quyết định chuyên môn. Rà soát nguồn 22–23/10 và phạm vi nhập tay 19/11 ([ADR-005](#adr-005)) tách dữ liệu hiện thực với tích hợp tương lai. [PR #4](https://github.com/tnhh175/ktpmud-project/pull/4) là hợp đồng/stub, chưa nối dịch vụ AI ngoài. [C2 mốc 15/12](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/architecture/architecture.md#c2-container) thể hiện luật nội bộ.

### Quyết định quan sát được

M1–M4 chạy luật mô phỏng trong FastAPI. `post_run()` kiểm quyền/điều kiện, phiên bản, idempotency nếu có, rồi lưu snapshot, `input_hash`, phiên bản bộ luật và ngữ cảnh vào lần chạy. Sau chạy/kiểm schema, backend so lại quyền, phiên bản và hash; đầu vào thay đổi thì ghi thất bại. `ai_module_decision` lưu riêng quyết định bác sĩ, tham chiếu lần chạy khi nguồn AI; nguồn manual có quy tắc riêng.

### Các phương án (phân tích hồi cứu)

- Tích hợp AI ngoài ngay: tách năng lực mô hình, nhưng thiếu hợp đồng, thẩm định, bảo vệ dữ liệu và kết nối phù hợp.
- Tách mock thành microservice: mở rộng độc lập nhưng thêm overhead mạng, triển khai, đồng bộ và xác thực liên dịch vụ.
- **Luật nội bộ + quyết định riêng (chọn):** dễ tái hiện, không phụ thuộc AI ngoài; dùng chung tài nguyên backend, cần kiểm thử tải/race.

### Hệ quả và giới hạn

Giữ dấu vết lần chạy/quyết định, ngăn nhận kết quả lỗi thời theo điều kiện kiểm. Rerun giữ lịch sử; không tự sinh y lệnh. Timeout chờ không đồng nghĩa cưỡng chế dừng tác vụ. Chưa xác minh toàn bộ HTTP/UI, tải, race/stale hoặc thẩm định lâm sàng.

### Minh chứng

[Điều phối](../../src/src/mvp/workflow.py#L822-L883) · [Quyết định](../../src/src/mvp/workflow.py#L989-L1063) · [Luật](../../src/src/mvp/workflow_mock.py) · [FK](../../src/database/init.sql#L3196). [Đánh giá 08/12](../../report/Danh-gia-AI.md#3-kết-quả-theo-module) ghi 34/34 ca kỹ thuật đã chọn tại `7581fef` (gọi hàm mock trực tiếp), không phải accuracy/lâm sàng. [Test Report](../../report/Test-Report-v1.md#5-lỗi-và-giới-hạn) và [29/12](../../report/kiem-chung-bo-sung-2026-12-29.md) ghi giới hạn/phạm vi riêng.

---

## ADR-005

**Nhập tay trước, dùng Excel đối chiếu trường**

**Ngày lập:** 29/12/2026 · **Mốc quyết định phạm vi:** 19/11/2026.  
**Trạng thái:** áp dụng trong SRS/web; nhập tệp HIS thuộc mở rộng, chưa nghiệm thu.  
**Phạm vi:** FR04–05, FR54, FR08–15 · **Mốc đối chiếu:** `ed9271d`.

### Bối cảnh

Rà soát 22–23/10 phân biệt tệp Excel xuất từ HIS và dữ liệu do ứng dụng thu thập (JSON, khả năng xuất nhiều định dạng). Nhóm đề xuất nhận tệp trước rồi bổ sung biểu mẫu. Ngày 19/11, rà trình tự nghiệp vụ cho thấy tệp HIS có thể đến **sau khám**, nên nhóm không chọn file-first cho luồng chính.

### Quyết định

Tạo hồ sơ/lượt, nhập tay trước; Excel hỗ trợ đối chiếu danh sách trường, kiểu, đơn vị. Không buộc upload để bắt đầu luồng khám. FR08–15 (nhận, ánh xạ, đối chiếu và áp dụng tệp) là mở rộng. Bản hiện tại lưu nháp theo lượt, kiểm vai trò và dữ liệu, giữ trạng thái chưa biết thay vì tự suy giá trị.

### Các phương án

- **File-first (đề xuất rồi bác bỏ ngày 19/11):** có thể giảm nhập lại nếu tệp sẵn; nhưng cản luồng khám khi tệp đến sau, cần xử lý mapping và nguồn/đích.
- Nhập tay không tài liệu đối chiếu (phân tích hồi cứu): đơn giản nhưng dễ thiếu/sai trường, kiểu, đơn vị.
- **Nhập tay trước + đối chiếu Excel (chọn):** không phụ thuộc thời điểm xuất tệp; giữ cơ sở chuẩn hóa và tích hợp sau. Đổi lại phải nhập thủ công, còn nguy cơ sai/thiếu dữ liệu.

### Hệ quả và giới hạn

Luồng từ tiếp nhận đến xác nhận không chờ file. Đối chiếu Excel không đồng nghĩa upload, parse hoặc đồng bộ HIS đã chạy. Nhập tệp thật cần đặc tả, mapping, xác minh nguồn/đích và thử nghiệm riêng. Chưa đo thời gian nhập, chất lượng ánh xạ hay hiệu quả lâm sàng.

### Minh chứng

[UML PR #3](https://github.com/tnhh175/ktpmud-project/pull/3) có luồng nhập tay và nhận tệp riêng; [PR #4](https://github.com/tnhh175/ktpmud-project/pull/4) ghi rõ gateway stub. [SRS 7581fef L105](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/docs/SRS.md#L105) và [L141–149](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/docs/SRS.md#L141-L149) tách FR08–15 mở rộng và FR54 MVP. [FR05](../RTM.md#fr05) · [FR08](../RTM.md#fr08) · [FR54](../RTM.md#fr54). [TC02](../../src/tests/test_mvp_e2e.py#L379-L436)/[TC03](../../src/tests/test_mvp_e2e.py#L437-L482) có PY14/PY15 đạt ngày 08/12; [29/12](../../report/kiem-chung-bo-sung-2026-12-29.md) bootstrap synthetic nhập dữ liệu, gửi/nhận lượt; không chứng minh nhập tệp HIS.


### Bổ sung kiểm chứng ADR-002 ngày 29/12 (sau mốc lập ban đầu)

[Ca kiểm thử tranh chấp nhận/rút lượt](../xuat-sac/test-coverage.md) trên nền `15440d92` + hai test mới đã phát hai yêu cầu nhận lượt đồng thời trong PostgreSQL QA riêng: một HTTP 200 và một HTTP 409; rút trước nhận đạt, sau nhận bị chặn 403. Không thay quyết định kiến trúc, mốc lịch sử hoặc khẳng định mọi race đã được thử.
