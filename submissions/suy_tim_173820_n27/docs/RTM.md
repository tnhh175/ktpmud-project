# Ma trận truy vết yêu cầu RTM

**Phiên bản:** 0.4 (bổ sung truy vết Xuất sắc) · **Ngày cập nhật:** 29/12/2026

Chuỗi truy vết: **Mã yêu cầu → User Story → Use Case → Schema CSDL → API**; bổ sung BDD, tham chiếu mã kiểm thử và trạng thái xác minh. Danh mục gồm 54 FR, 13 NFR, 41 Story, 62 Use Case và 65 BDD, có phân biệt bản hiện tại/mô phỏng/mở rộng.

Căn cứ thiết kế ban đầu: `submit/suy_tim-173820_n27@1ddde1f` (web đồng bộ `demo/web@78fab9f`). Bản RTM đối chiếu v0.4 dựa trên PR #90 tại [`ed9271d`](https://github.com/tnhh175/ktpmud-project/commit/ed9271db1e41fac16fefcf84293271100296211c), không đổi mốc chấm lịch sử `531cd38`. Schema tại [init.sql](../src/database/init.sql), API tại [openapi.yaml](../src/api/openapi.yaml); đây là bản khởi tạo CSDL mới, không tự là migration nâng cấp CSDL demo. [Bảng truy vết trọng tâm](xuat-sac/traceability.md) chọn 14 dòng chức năng/nhóm chức năng để người chấm đọc nhanh; vẫn giữ toàn bộ 54 FR và 13 NFR trong tài liệu này.

## Mục lục

- [1. Quy ước và trạng thái](#quy-uoc)
- [2. Mục tiêu nghiệp vụ](#muc-tieu)
- [3. Ma trận FR](#rtm-fr)
- [4. Schema CSDL](#schema)
- [5. API](#api)
- [6. BDD và kiểm thử](#kiem-chung)
- [7. NFR](#rtm-nfr)
- [8. Độ phủ và cập nhật](#cap-nhat)

<a id="quy-uoc"></a>

## 1. Quy ước và trạng thái

- Mỗi FR có thể liên kết nhiều Story, Use Case, bảng và API; không ép quan hệ một–một.
- **Phạm vi** khác **hiện thực** và **kết quả kiểm thử**. “Có mã/hợp đồng” chỉ là kết quả đọc mã và đối chiếu tên, chưa có nghĩa giao diện đủ hoặc test đạt.
- Dòng mở rộng giữ mã cũ nhưng không được tính như chức năng MVP đã có. Nhóm DB/API mở rộng không có bảng/endpoint vật lý được xác nhận thì ghi rõ, không tạo tên endpoint giả.
- Mã DB/API là nhóm tra cứu trong tài liệu, không phải bảng hoặc operationId. Mục 4–5 liệt kê tên thật khi có.
- BDD là tiêu chí hành vi; một ca đạt không chứng minh toàn bộ FR đạt. Mục 6.1 tách rõ bằng chứng 08/12 trên `7581fef` với bằng chứng local ngày 29/12 trên bản vá kỹ thuật từ `f81b338` được tích hợp vào `a427a4f` (tại `ed9271d` chỉ đổi tài liệu). Lần cập nhật RTM này không tự chạy test mới. Chưa có minh chứng tương ứng không đồng nghĩa lỗi.
- Ưu tiên P1/P2/P3 giữ đúng [SRS, mục 4](SRS.md#chuc-nang) và mục yêu cầu phi chức năng, không dùng ưu tiên để khẳng định phạm vi MVP. Cách đọc tương ứng Must/Should/Could ở phần đã chọn triển khai; yêu cầu P1 nhưng ở giai đoạn mở rộng vẫn không là cam kết bản hiện tại.
- Không thay yêu cầu mong muốn chỉ để hợp thức hóa hạn chế hoặc lỗi của code.

<a id="muc-tieu"></a>

## 2. Mục tiêu nghiệp vụ

| Mã | Mục tiêu và phạm vi |
| --- | --- |
| <a id="ob1"></a>OB1 | Hồ sơ, biểu mẫu, tài khoản và quản trị theo quyền. |
| <a id="ob2"></a>OB2 | Ghi và đối chiếu dữ liệu theo lượt/thời điểm, giữ lịch sử. |
| <a id="ob3"></a>OB3 | Tiếp nhận, kiểm tra và chuẩn bị dữ liệu: nhập tay ở bản hiện tại; nhập file là mở rộng. Cập nhật phạm vi so với mục tiêu nhập file của bản trước. |
| <a id="ob4"></a>OB4 | Hỗ trợ chẩn đoán và cận lâm sàng: bản hiện tại mô phỏng, chuyên môn thực tế cần thẩm định. |
| <a id="ob5"></a>OB5 | Hỗ trợ phương án điều trị và rà soát thuốc: mô phỏng và quyết định có người chịu trách nhiệm. |
| <a id="ob6"></a>OB6 | Theo dõi, tái khám và hỗ trợ bệnh nhân: mở rộng; ghi chú theo dõi trong lượt chưa là hệ thống lịch hẹn/nhắc. |

<a id="rtm-fr"></a>

## 3. Ma trận FR theo chuỗi truy vết

Đọc nội dung FR cùng phạm vi và ranh giới ở mỗi dòng. Các liên kết tới nhóm DB/API có trạng thái mở rộng chỉ là nơi quản lý phần việc tương lai, không là bằng chứng hiện thực.

| Mã / Yêu cầu nghiệp vụ | Phạm vi | Ưu tiên (SRS) | User Story | Use Case | Schema | API | Hiện thực / giới hạn |
| --- | --- | --- | --- | --- | --- | --- | --- |
| <a id="fr01"></a>**FR01** — Tra cứu/tạo hồ sơ bệnh án theo người bệnh, cấp mã BN-xxxxx; lưu hành chính, mã nguồn khi có và thời điểm tạo. | MVP hiện tại | P1 | [US-001](user-stories.md#us-001) | [UC1.01](<use-case.md#uc1-01>), [UC1.02](<use-case.md#uc1-02>), [UC1.03](<use-case.md#uc1-03>) | [DB01](#db01), [DB13](#db13) | [API02](#api02) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr02"></a>**FR02** — Liên kết tài khoản bệnh nhân với hồ sơ sau xác minh để xem phần đã công bố. | Giai đoạn mở rộng | P3 | [US-002](user-stories.md#us-002), [US-026](user-stories.md#us-026) | [UC1.04](<use-case.md#uc1-04>), [UC6.01](<use-case.md#uc6-01>) | [DB01](#db01), [DB10](#db10), [DB11](#db11) | [API13](#api13) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr03"></a>**FR03** — Quản lý khung giờ, sức chứa và lịch hẹn; tra cứu, cập nhật theo quyền. | Giai đoạn mở rộng | P1 | [US-003](user-stories.md#us-003), [US-023](user-stories.md#us-023) | [UC1.05](<use-case.md#uc1-05>), [UC1.06](<use-case.md#uc1-06>) | [DB14](#db14), [DB11](#db11) | [API12](#api12) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr04"></a>**FR04** — NVYT mở lượt khám đúng bệnh nhân, gắn phiên bản biểu mẫu và quản lý trạng thái đến khi bác sĩ xác nhận. | MVP hiện tại | P1 | [US-004](user-stories.md#us-004) | [UC1.07](<use-case.md#uc1-07>), [UC1.12](<use-case.md#uc1-12>) | [DB01](#db01), [DB02](#db02), [DB03](#db03), [DB13](#db13) | [API03](#api03) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr05"></a>**FR05** — NVYT nhập phần tiếp nhận được phép; bác sĩ được phân công nhập và lưu nháp dữ liệu chuyên môn, tiền sử, dị ứng, thuốc và xét nghiệm theo lượt. | MVP hiện tại | P1 | [US-005](user-stories.md#us-005) | [UC1.08](<use-case.md#uc1-08>) | [DB02](#db02), [DB03](#db03), [DB04](#db04), [DB13](#db13) | [API04](#api04) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr06"></a>**FR06** — Ghi chỉ định bác sĩ; nhập/cập nhật kết quả cận lâm sàng vào đúng lượt. | Hiện thực một phần | P1 | [US-006](user-stories.md#us-006) | [UC1.09](<use-case.md#uc1-09>), [UC1.10](<use-case.md#uc1-10>) | [DB02](#db02), [DB04](#db04) | [API04](#api04), [API09](#api09) | Có một phần, chưa bao phủ toàn bộ mục tiêu. Hiện có nhập kết quả tại visit_lab_result và gợi ý M2; chưa có y lệnh test_order độc lập. |
| <a id="fr07"></a>**FR07** — Tra cứu bệnh án, thuốc và lịch sử khám/điều trị theo lượt, nguồn và phiên bản. | MVP hiện tại | P1 | [US-007](user-stories.md#us-007) | [UC1.11](<use-case.md#uc1-11>) | [DB01](#db01), [DB02](#db02), [DB04](#db04), [DB09](#db09) | [API02](#api02), [API03](#api03) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr08"></a>**FR08** — Nhận file từ HIS qua người có quyền; lưu nguồn, thời điểm và mã lần nhập, báo lỗi đọc. | Giai đoạn mở rộng | P1 | [US-008](user-stories.md#us-008) | [UC2.01](<use-case.md#uc2-01>) | [DB06](#db06), [DB07](#db07) | [API08](#api08) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr09"></a>**FR09** — Cấu hình/áp dụng ánh xạ cột và đối chiếu mã người bệnh, lượt với liên kết đã xác minh. | Giai đoạn mở rộng | P1 | [US-008](user-stories.md#us-008), [US-031](user-stories.md#us-031) | [UC2.02](<use-case.md#uc2-02>), [UC2.11](<use-case.md#uc2-11>) | [DB01](#db01), [DB02](#db02), [DB06](#db06), [DB07](#db07) | [API07](#api07), [API08](#api08) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr10"></a>**FR10** — Kiểm tra cấu trúc, kiểu, giá trị, đơn vị và thông tin định danh cần cho lần nhập. | Giai đoạn mở rộng | P1 | [US-008](user-stories.md#us-008) | [UC2.03](<use-case.md#uc2-03>) | [DB03](#db03), [DB06](#db06), [DB07](#db07) | [API08](#api08) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr11"></a>**FR11** — Chuẩn hóa tên/mã/đơn vị/ngày giờ theo quy tắc đã xác định, giữ giá trị gốc và dấu vết. | Giai đoạn mở rộng | P1 | [US-008](user-stories.md#us-008) | [UC2.04](<use-case.md#uc2-04>) | [DB06](#db06), [DB07](#db07) | [API08](#api08) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr12"></a>**FR12** — Kiểm soát dữ liệu trùng, bản sửa và xung đột với dữ liệu hiện có. | Giai đoạn mở rộng | P1 | [US-036](user-stories.md#us-036) | [UC2.05](<use-case.md#uc2-05>) | [DB04](#db04), [DB07](#db07), [DB13](#db13) | [API08](#api08) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr13"></a>**FR13** — Hiển thị xem trước; bác sĩ chọn phần đủ điều kiện và xác nhận ghi vào bệnh án sản phẩm. | Giai đoạn mở rộng | P1 | [US-036](user-stories.md#us-036) | [UC2.01](<use-case.md#uc2-01>) | [DB01](#db01), [DB02](#db02), [DB04](#db04), [DB06](#db06), [DB07](#db07) | [API08](#api08) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr14"></a>**FR14** — Tra cứu lần nhập theo mã, nguồn, hồ sơ/lượt, thời gian, trạng thái và lỗi. | Giai đoạn mở rộng | P1 | [US-009](user-stories.md#us-009) | [UC2.07](<use-case.md#uc2-07>), [UC2.12](<use-case.md#uc2-12>) | [DB07](#db07), [DB13](#db13) | [API08](#api08) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr15"></a>**FR15** — Khắc phục và xử lý lại lần nhập lỗi/chờ; kiểm tra trạng thái trước thử lại. | Giai đoạn mở rộng | P1 | [US-011](user-stories.md#us-011) | [UC2.09](<use-case.md#uc2-09>) | [DB04](#db04), [DB06](#db06), [DB07](#db07) | [API08](#api08) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr16"></a>**FR16** — Lấy dữ liệu bệnh án, kiểm tra đối tượng và điều kiện đầu vào Diagnosis. | Mô phỏng trong bản demo | P2 | [US-012](user-stories.md#us-012) | [UC3.05](<use-case.md#uc3-05>) | [DB02](#db02), [DB04](#db04), [DB08](#db08) | [API09](#api09), [API20](#api20) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr17"></a>**FR17** — Diagnosis cung cấp nhận định/phân loại và các đầu ra đã đặc tả, kèm căn cứ hoặc giới hạn. | Mô phỏng trong bản demo | P2 | [US-012](user-stories.md#us-012) | [UC3.01](<use-case.md#uc3-01>) | [DB08](#db08) | [API09](#api09) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr18"></a>**FR18** — Lab/Test gợi ý xét nghiệm/thăm dò, lý do và ưu tiên theo dữ liệu, kết quả Diagnosis liên quan. | Mô phỏng trong bản demo | P2 | [US-013](user-stories.md#us-013) | [UC3.02](<use-case.md#uc3-02>) | [DB04](#db04), [DB08](#db08) | [API09](#api09) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr19"></a>**FR19** — Đánh giá lại hỗ trợ khi có kết quả mới hoặc dữ liệu liên quan thay đổi. | Mô phỏng trong bản demo | P2 | [US-016](user-stories.md#us-016) | [UC3.08](<use-case.md#uc3-08>) | [DB04](#db04), [DB08](#db08) | [API09](#api09) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr20"></a>**FR20** — Treatment gợi ý phương án theo bệnh cảnh, dữ liệu thực đo, bệnh đồng mắc và thuốc. | Mô phỏng trong bản demo | P2 | [US-014](user-stories.md#us-014) | [UC3.03](<use-case.md#uc3-03>) | [DB04](#db04), [DB08](#db08) | [API09](#api09) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr21"></a>**FR21** — Nêu điều kiện cá thể hóa, giới hạn và yêu cầu theo dõi đi cùng phương án Treatment. | Mô phỏng trong bản demo | P2 | [US-014](user-stories.md#us-014) | [UC3.03](<use-case.md#uc3-03>) | [DB08](#db08) | [API09](#api09) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr22"></a>**FR22** — MedSafety rà soát tương tác, chống chỉ định, trùng, liều/nguy cơ theo quy tắc và dữ liệu liên quan. | Mô phỏng trong bản demo | P2 | [US-015](user-stories.md#us-015) | [UC3.04](<use-case.md#uc3-04>) | [DB04](#db04), [DB08](#db08) | [API09](#api09) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr23"></a>**FR23** — Hiển thị thuốc/yếu tố liên quan, mức cảnh báo, lý do, căn cứ và gợi ý xử lý khi nguồn có. | Mô phỏng trong bản demo | P2 | [US-015](user-stories.md#us-015) | [UC3.06](<use-case.md#uc3-06>) | [DB08](#db08) | [API09](#api09) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr24"></a>**FR24** — Liên kết dữ liệu và đầu ra liên quan theo Diagnosis → Lab/Test → Treatment → MedSafety. | Mô phỏng trong bản demo | P2 | [US-016](user-stories.md#us-016) | [UC3.01](<use-case.md#uc3-01>), [UC3.02](<use-case.md#uc3-02>), [UC3.03](<use-case.md#uc3-03>), [UC3.04](<use-case.md#uc3-04>), [UC3.05](<use-case.md#uc3-05>) | [DB04](#db04), [DB08](#db08) | [API09](#api09), [API20](#api20) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr25"></a>**FR25** — Lưu và cho Bác sĩ/nhân viên y tế có quyền xem các lần hỗ trợ, đầu vào/phiên bản, kết quả, căn cứ/cảnh báo và trạng thái cần xem lại. | Mô phỏng trong bản demo | P2 | [US-016](user-stories.md#us-016) | [UC3.06](<use-case.md#uc3-06>), [UC3.07](<use-case.md#uc3-07>) | [DB08](#db08) | [API09](#api09) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr26"></a>**FR26** — Báo lỗi, quá thời gian hoặc chưa hỗ trợ khi không đánh giá được; giữ dữ liệu đã nhập. | Mô phỏng trong bản demo | P2 | [US-016](user-stories.md#us-016) | [UC3.05](<use-case.md#uc3-05>), [UC3.06](<use-case.md#uc3-06>) | [DB08](#db08), [DB13](#db13) | [API09](#api09), [API20](#api20) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr27"></a>**FR27** — Bác sĩ ghi/xác nhận kết luận hoặc chưa đủ bằng chứng và hướng xử trí trong bệnh án. | Hiện thực một phần | P1 | [US-017](user-stories.md#us-017) | [UC4.01](<use-case.md#uc4-01>) | [DB02](#db02), [DB04](#db04), [DB08](#db08), [DB13](#db13) | [API04](#api04), [API09](#api09) | Có một phần, chưa bao phủ toàn bộ mục tiêu. Hiện có dữ liệu chẩn đoán/ghi chú và quyết định module; chưa coi đó là đủ quy trình kết luận lâm sàng đã được bệnh viện nghiệm thu. |
| <a id="fr28"></a>**FR28** — Ghi phản hồi chấp nhận, điều chỉnh hoặc từ chối gợi ý liên quan. | Mô phỏng trong bản demo | P1 | [US-017](user-stories.md#us-017) | [UC4.02](<use-case.md#uc4-02>) | [DB08](#db08), [DB09](#db09) | [API09](#api09) | Có hợp đồng lưu quyết định chấp nhận/đầu ra thủ công theo điều kiện; phản hồi từ chối độc lập chưa được chứng minh. Chưa thẩm định lâm sàng.  |
| <a id="fr29"></a>**FR29** — Lập/sửa dự thảo; bác sĩ xem xét và xác nhận phiên bản kế hoạch cụ thể. | Hiện thực một phần | P1 | [US-019](user-stories.md#us-019), [US-018](user-stories.md#us-018) | [UC4.03](<use-case.md#uc4-03>), [UC4.06](<use-case.md#uc4-06>) | [DB02](#db02), [DB04](#db04), [DB08](#db08) | [API04](#api04), [API09](#api09) | Có một phần, chưa bao phủ toàn bộ mục tiêu. Hiện có quyết định M3 và dữ liệu lượt; chưa có care_plan_version độc lập hoặc quy trình ký kế hoạch đầy đủ. |
| <a id="fr30"></a>**FR30** — Nhập/sửa phương án thuốc, yêu cầu MedSafety và xem lại khi dữ liệu ảnh hưởng đổi. | Hiện thực một phần | P1 | [US-018](user-stories.md#us-018) | [UC4.04](<use-case.md#uc4-04>), [UC3.04](<use-case.md#uc3-04>) | [DB02](#db02), [DB04](#db04), [DB08](#db08) | [API04](#api04), [API09](#api09) | Có một phần, chưa bao phủ toàn bộ mục tiêu. Hiện có dữ liệu nhiều thuốc, phương án mô phỏng M3 và rà soát M4; không phải phần mềm kê đơn đã kiểm định. |
| <a id="fr31"></a>**FR31** — Ghi hướng dẫn, nội dung theo dõi và mốc/điều kiện tái khám trong kế hoạch. | Hiện thực một phần | P1 | [US-018](user-stories.md#us-018) | [UC4.05](<use-case.md#uc4-05>) | [DB02](#db02), [DB04](#db04), [DB08](#db08) | [API04](#api04), [API09](#api09) | Có một phần, chưa bao phủ toàn bộ mục tiêu. Có thể ghi nội dung theo dõi trong dữ liệu/đầu ra; chưa có lịch hẹn hoặc nhắc thuốc hoạt động. |
| <a id="fr32"></a>**FR32** — Điều chỉnh kế hoạch đã xác nhận bằng phiên bản mới, có lý do và xác nhận lại. | Giai đoạn mở rộng | P1 | [US-020](user-stories.md#us-020) | [UC4.07](<use-case.md#uc4-07>), [UC4.06](<use-case.md#uc4-06>) | [DB09](#db09), [DB10](#db10), [DB14](#db14), [DB13](#db13) | [API10](#api10) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr33"></a>**FR33** — Chọn và công bố phần kết quả, kế hoạch đã xác nhận được phép cho bệnh nhân. | Giai đoạn mở rộng | P1 | [US-021](user-stories.md#us-021) | [UC4.08](<use-case.md#uc4-08>) | [DB09](#db09), [DB10](#db10), [DB11](#db11) | [API11](#api11) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr34"></a>**FR34** — Thay thế hoặc thu hồi nội dung đã công bố, giữ lý do và lịch sử. | Giai đoạn mở rộng | P1 | [US-022](user-stories.md#us-022) | [UC4.09](<use-case.md#uc4-09>) | [DB10](#db10), [DB13](#db13) | [API11](#api11) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr35"></a>**FR35** — Bệnh nhân chọn khám mới/tái khám, thông tin cơ bản và khung giờ còn chỗ; đặt/xem lịch. | Giai đoạn mở rộng | P3 | [US-023](user-stories.md#us-023) | [UC5.01](<use-case.md#uc5-01>), [UC5.02](<use-case.md#uc5-02>) | [DB01](#db01), [DB11](#db11), [DB14](#db14) | [API12](#api12) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr36"></a>**FR36** — Xem kết quả, thuốc, hướng dẫn và kế hoạch theo dõi đã công bố, có thời điểm áp dụng. | Giai đoạn mở rộng | P3 | [US-024](user-stories.md#us-024) | [UC5.03](<use-case.md#uc5-03>) | [DB09](#db09), [DB10](#db10), [DB11](#db11) | [API13](#api13) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr37"></a>**FR37** — Tạo/hiển thị thông báo theo sự kiện được chọn, quản lý chưa đọc/đã đọc. | Giai đoạn mở rộng | P3 | [US-025](user-stories.md#us-025) | [UC5.04](<use-case.md#uc5-04>) | [DB10](#db10), [DB11](#db11), [DB14](#db14) | [API14](#api14) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr38"></a>**FR38** — Nhắc lịch hẹn đã xác nhận; cập nhật/hủy nhắc tương lai khi lịch đổi. | Giai đoạn mở rộng | P3 | [US-025](user-stories.md#us-025) | [UC5.05](<use-case.md#uc5-05>) | [DB14](#db14) | [API14](#api14) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr39"></a>**FR39** — Nhắc thuốc theo kế hoạch hiện hành đã xác nhận, được công bố và đủ thời điểm dùng. | Giai đoạn mở rộng | P3 | [US-025](user-stories.md#us-025) | [UC5.06](<use-case.md#uc5-06>) | [DB09](#db09), [DB10](#db10), [DB14](#db14) | [API14](#api14) | Chưa thuộc bản chạy hiện tại.  |
| <a id="fr40"></a>**FR40** — Quản lý tài khoản, đăng nhập/đăng xuất và khóa/mở khóa; một trang đăng nhập cho NVYT, bác sĩ và Admin. | MVP hiện tại | P1 | [US-027](user-stories.md#us-027), [US-029](user-stories.md#us-029) | [UC6.02](<use-case.md#uc6-02>), [UC6.03](<use-case.md#uc6-03>), [UC6.05](<use-case.md#uc6-05>) | [DB11](#db11), [DB13](#db13) | [API01](#api01), [API15](#api15) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr41"></a>**FR41** — Admin quản lý mẫu, trường dữ liệu và danh mục dùng chung: mã, nhãn, kiểu, đơn vị, lựa chọn, trạng thái; có nguồn chuyên môn khi cần. | Hiện thực một phần | P1 | [US-030](user-stories.md#us-030) | [UC6.08](<use-case.md#uc6-08>), [UC6.07](<use-case.md#uc6-07>) | [DB03](#db03), [DB12](#db12), [DB13](#db13) | [API06](#api06) | Có một phần, chưa bao phủ toàn bộ mục tiêu. Có bản nháp/xem trước/phát hành từ cấu trúc hỗ trợ; chưa chứng minh thêm/sửa mọi loại định nghĩa trường hoặc CRUD danh mục tổng quát. |
| <a id="fr42"></a>**FR42** — Cấp, thay đổi, thu hồi quyền theo vai trò và phạm vi thao tác; bác sĩ có quyền chuyên môn trên lượt đã nhận. | MVP hiện tại | P1 | [US-029](user-stories.md#us-029) | [UC6.06](<use-case.md#uc6-06>) | [DB11](#db11), [DB13](#db13) | [API15](#api15) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi. Có ma trận quyền và kiểm tra backend; phải xác minh riêng khả năng truy cập màn hình phân quyền, không suy UI đã đủ từ endpoint. |
| <a id="fr43"></a>**FR43** — Lưu phiên bản mẫu và gắn mỗi lượt với cấu trúc đã dùng; áp dụng mẫu mới cho lượt mới. | MVP hiện tại | P1 | [US-030](user-stories.md#us-030) | [UC6.08](<use-case.md#uc6-08>) | [DB02](#db02), [DB03](#db03), [DB13](#db13) | [API06](#api06), [API03](#api03) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr44"></a>**FR44** — Sao lưu và khôi phục dữ liệu ứng dụng cùng mẫu/phiên bản và tham chiếu tệp cần thiết. | Vận hành; chưa nghiệm thu | P1 | [US-035](user-stories.md#us-035) | [UC6.12](<use-case.md#uc6-12>) | [DB01](#db01), [DB02](#db02), [DB03](#db03), [DB04](#db04), [DB08](#db08), [DB11](#db11), [DB13](#db13) | Không yêu cầu API riêng | Công cụ/quy trình vận hành; chưa thực thi khôi phục. Yêu cầu vận hành; chưa có API/UI sao lưu và chưa chạy thử khôi phục trong lần cập nhật này. |
| <a id="fr45"></a>**FR45** — Ghi/tra cứu nhật ký theo người, thời gian, thao tác, đối tượng và lần nhập liên quan. | MVP hiện tại | P1 | [US-033](user-stories.md#us-033) | [UC6.09](<use-case.md#uc6-09>) | [DB13](#db13), [DB11](#db11) | [API16](#api16) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr46"></a>**FR46** — Khôi phục truy cập qua phương thức xác minh hoặc người hỗ trợ có quyền. | MVP hiện tại | P1 | [US-028](user-stories.md#us-028) | [UC6.04](<use-case.md#uc6-04>) | [DB11](#db11), [DB13](#db13) | [API01](#api01) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr47"></a>**FR47** — NVYT gửi lượt tiếp nhận vào hàng chờ. | MVP hiện tại | P1 | [US-037](user-stories.md#us-037) | [UC1.13](<use-case.md#uc1-13>) | [DB02](#db02), [DB04](#db04), [DB13](#db13) | [API03](#api03) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr48"></a>**FR48** — NVYT rút lượt đang chờ để bổ sung tiếp nhận. | MVP hiện tại | P1 | [US-038](user-stories.md#us-038) | [UC1.14](<use-case.md#uc1-14>) | [DB02](#db02), [DB13](#db13) | [API03](#api03) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr49"></a>**FR49** — Bác sĩ xem hàng chờ và nhận lượt khám. | MVP hiện tại | P1 | [US-039](user-stories.md#us-039) | [UC1.15](<use-case.md#uc1-15>) | [DB02](#db02), [DB13](#db13) | [API03](#api03) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr50"></a>**FR50** — Bác sĩ tạo bản điều chỉnh dữ liệu sau xác nhận lượt. | MVP hiện tại | P1 | [US-040](user-stories.md#us-040) | [UC1.16](<use-case.md#uc1-16>) | [DB02](#db02), [DB04](#db04), [DB13](#db13) | [API03](#api03), [API04](#api04) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr51"></a>**FR51** — Người dùng y tế có quyền tạo, tra và hủy yêu cầu đổi trạng thái hồ sơ. | MVP hiện tại | P1 | [US-041](user-stories.md#us-041) | [UC6.13](<use-case.md#uc6-13>) | [DB01](#db01), [DB15](#db15), [DB13](#db13) | [API19](#api19) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr52"></a>**FR52** — Admin duyệt/từ chối yêu cầu và quản lý trạng thái hồ sơ, kể cả hàng loạt. | MVP hiện tại | P1 | [US-042](user-stories.md#us-042) | [UC6.14](<use-case.md#uc6-14>) | [DB01](#db01), [DB15](#db15), [DB13](#db13) | [API19](#api19) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi.  |
| <a id="fr53"></a>**FR53** — Bác sĩ hoàn tất quy trình bốn module mô phỏng. | Mô phỏng trong bản demo | P1 | [US-043](user-stories.md#us-043) | [UC4.10](<use-case.md#uc4-10>) | [DB08](#db08), [DB13](#db13) | [API09](#api09) | Có mã/hợp đồng mô phỏng; chưa thẩm định lâm sàng.  |
| <a id="fr54"></a>**FR54** — Kiểm tra và chuẩn bị dữ liệu nhập tay cho từng thao tác và hợp đồng đầu vào module. | MVP hiện tại | P1 | [US-044](user-stories.md#us-044) | [UC2.13](<use-case.md#uc2-13>) | [DB02](#db02), [DB03](#db03), [DB04](#db04), [DB08](#db08) | [API04](#api04), [API09](#api09), [API20](#api20) | Có mã/hợp đồng liên quan; cần kiểm chứng thực thi. Chuẩn bị/xuất đầu vào phụ thuộc phiên bản hợp đồng; API xuất có điều kiện riêng, không đồng nhất với quyền chạy workflow. |

### 3.1 Tiêu chí nghiệm thu của từng FR

| FR | Tiêu chí |
| --- | --- |
| [FR01](#fr01) | Mã duy nhất, ổn định; không buộc có CCCD hoặc dữ liệu khám mới tạo được; cảnh báo trùng định danh. |
| [FR02](#fr02) | Không khớp/chưa xác minh chưa cấp quyền; CCCD đơn lẻ không đủ quyền xem. |
| [FR03](#fr03) | Không vượt sức chứa; lịch hẹn chưa tự tạo lượt khám; quản lý nhân viên và kênh bệnh nhân dùng chung dữ liệu. |
| [FR04](#fr04) | Lượt mới ở intake; xác nhận chuyển sang confirmed theo điều kiện dữ liệu, quyền và an toàn. Gửi, rút và nhận lượt được đặc tả riêng ở FR47–FR49. |
| [FR05](#fr05) | Lưu đúng phiên bản biểu mẫu; chưa điền khác Chưa rõ, 0, false và danh sách đã xác nhận rỗng; chặn sửa vượt quyền và xung đột phiên bản. |
| [FR06](#fr06) | Phân biệt gợi ý, chỉ định và kết quả thực đo; giữ đơn vị, thời điểm, nguồn; không tự tạo kết quả đo. |
| [FR07](#fr07) | Dữ liệu cũ không hiện như mới; nhận diện rõ bệnh nhân/lượt; nội trú ở mức tóm tắt được cung cấp. |
| [FR08](#fr08) | Đọc tệp đúng mẫu; lỗi chỉ rõ; không tự yêu cầu kết nối hoặc mô phỏng HIS/LIS/PACS. |
| [FR09](#fr09) | Mơ hồ/sai mã chưa ghi; không đoán theo tên hay lượt đang mở; cấu hình có phạm vi và phiên bản. |
| [FR10](#fr10) | Chỉ rõ dòng/trường lỗi hoặc thiếu; dữ liệu lỗi không được ghi như hợp lệ. |
| [FR11](#fr11) | Truy được quy tắc; phép đổi chưa rõ giữ chờ; NULL không tự thay thành giá trị bình thường. |
| [FR12](#fr12) | Thử lại cùng thao tác không nhân bản; thay đổi mới được đối chiếu, không bỏ qua chỉ vì từng nhập cùng tệp. |
| [FR13](#fr13) | Thấy đúng hồ sơ/lượt, giá trị mới/cũ và xung đột; không ghi trước xác nhận; thông báo đúng phần đã lưu. |
| [FR14](#fr14) | Truy được phần đã ghi/chưa ghi; chưa rõ kết quả không báo thành công; giới hạn dữ liệu theo quyền. |
| [FR15](#fr15) | Không ghi trùng hoặc ghi đè dữ liệu đã sửa mà không đối chiếu; giữ lịch sử từng lần xử lý. |
| [FR16](#fr16) | Nêu phần thiếu/ngoài phạm vi; chỉ tạo kết quả được phép theo điều kiện. |
| [FR17](#fr17) | Đối chiếu ca kỳ vọng được rà soát; dự báo chỉ bật khi có phương pháp và kiểm định phù hợp. |
| [FR18](#fr18) | Gợi ý chưa là chỉ định hoặc kết quả thực đo; có căn cứ và điều kiện áp dụng. |
| [FR19](#fr19) | Tạo lần đánh giá mới, giữ bản cũ; xét thời điểm kết quả theo quy tắc đã xác định. |
| [FR20](#fr20) | Gợi ý không tự thành kế hoạch/đơn chính thức; không dùng xét nghiệm được đề xuất như kết quả đo. |
| [FR21](#fr21) | Gắn đúng phương án; chưa có quyết định bác sĩ không tự tạo lịch hoặc nhắc thuốc chính thức. |
| [FR22](#fr22) | Nêu phần thiếu/chưa kiểm tra được; không kết luận toàn bộ phương án an toàn khi căn cứ chưa đủ. |
| [FR23](#fr23) | Truy được căn cứ; không tự đổi/ngừng thuốc hoặc thay liều. |
| [FR24](#fr24) | Truy được phiên bản đầu vào; không buộc mọi ca chạy đủ bốn module. |
| [FR25](#fr25) | Đổi dữ liệu không xóa kết quả cũ; nhận biết kết quả còn phù hợp với dữ liệu hiện hành. |
| [FR26](#fr26) | Không hiện lỗi như bình thường/an toàn; không mất dữ liệu hoặc dự thảo. |
| [FR27](#fr27) | Đúng lượt, người và thời điểm; gợi ý không tự thành kết luận chính thức. |
| [FR28](#fr28) | Gắn đúng gợi ý/phiên bản; phản hồi chưa tự xác nhận toàn bộ kế hoạch hoặc huấn luyện lại. |
| [FR29](#fr29) | Kiểm tra quyền và bản hiện hành; phân biệt dự thảo/đã xác nhận; lưu trong bệnh án sản phẩm. |
| [FR30](#fr30) | Rà soát gắn đúng phương án; không tự sửa thuốc hoặc xác nhận đơn. |
| [FR31](#fr31) | Xem lại được; mốc tái khám dự kiến khác lịch hẹn đã xác nhận. |
| [FR32](#fr32) | Giữ bản cũ và lý do; ca điều chỉnh chỉ hoàn tất sau xác nhận lại, bản nháp chưa thay hiệu lực; công bố/nhắc dùng đúng bản hiện hành. |
| [FR33](#fr33) | Đúng người/phạm vi; không lộ dự thảo; trạng thái công bố khác xác nhận bác sĩ. |
| [FR34](#fr34) | Ngừng truy cập bản bị thu hồi; không tự ngừng thuốc do thu hồi hiển thị. |
| [FR35](#fr35) | Chỉ xem lịch mình; kiểm tra sức chứa khi xác nhận; dùng chung lịch quản lý ở FR03. |
| [FR36](#fr36) | Đúng bệnh nhân; không lộ dự thảo hoặc cho sửa lâm sàng; phân biệt bản cũ/hiện hành. |
| [FR37](#fr37) | Đúng người, tránh trùng; mở nội dung kiểm tra quyền hiện hành; đã đọc không chứng minh đã thực hiện. |
| [FR38](#fr38) | Nhắc đúng lịch, không dùng lịch đã hủy/đổi; trạng thái gửi phản ánh đúng kênh. |
| [FR39](#fr39) | Không suy giờ khi thiếu; đổi/ngừng kế hoạch cập nhật nhắc tương lai; không tự đánh dấu đã uống. |
| [FR40](#fr40) | Nhận đúng vai trò nurse/doctor/admin; tài khoản khóa và phiên không hợp lệ bị chặn. Tài khoản bệnh nhân thuộc FR02 và giai đoạn mở rộng. |
| [FR41](#fr41) | Bác sĩ không sửa định nghĩa; xem trước/kiểm tra mã và kiểu; danh mục ngừng dùng vẫn đọc được lịch sử; không xóa dữ liệu cũ hoặc tự phê duyệt quy tắc lâm sàng. |
| [FR42](#fr42) | Kiểm tra tại API, không chỉ ẩn nút; Admin không mặc nhiên nhập hoặc xác nhận lâm sàng. Không suy quyền từ người tạo bệnh nhân hoặc bảng phân công cũ. |
| [FR43](#fr43) | Lượt cũ đọc/nhập đúng mẫu; sửa toàn cục không đổi ngầm cấu trúc lịch sử; chuyển mẫu có kiểm soát nếu triển khai. |
| [FR44](#fr44) | Khôi phục thử vào môi trường riêng, đối chiếu hồ sơ/lượt/mẫu; có quyền, nhật ký và kết quả rõ. |
| [FR45](#fr45) | Truy được thay đổi cần kiểm toán; không lộ bí mật hoặc dữ liệu ngoài quyền; bảo vệ lịch sử. |
| [FR46](#fr46) | Chưa đủ bằng chứng không đổi quyền/liên kết; thao tác hỗ trợ có dấu vết. |
| [FR47](#fr47) | Chỉ người có quyền trên lượt intake được gửi; sinh hiệu tiếp nhận phải có giá trị hợp lệ hoặc Chưa rõ; chuyển waiting và ghi người/thời điểm. |
| [FR48](#fr48) | Chỉ lượt do mình tiếp nhận còn waiting được rút về intake; không rút lượt đã có bác sĩ nhận. |
| [FR49](#fr49) | Chỉ một bác sĩ nhận thành công; chuyển in_progress, lưu bác sĩ và thời điểm; bác sĩ khác không được sửa lượt đã nhận. |
| [FR50](#fr50) | Có lý do, kiểm tra phiên bản; giữ snapshot trước sửa, mở lại in_progress và xác nhận lại sau khi xử lý điều kiện an toàn. |
| [FR51](#fr51) | Đúng bệnh nhân và quyền; có lý do; chỉ hủy yêu cầu đang chờ; không đổi trạng thái chuyên môn của lượt khám. |
| [FR52](#fr52) | Kiểm tra trạng thái hiện hành, lý do và quyền; trả kết quả rõ từng hồ sơ; không cấp quyền sửa lâm sàng cho Admin. |
| [FR53](#fr53) | Chỉ hoàn tất workflow khi cả bốn quyết định hiện hành đã được chấp nhận và các xác nhận M4 cần thiết đã đủ; không thay thao tác xác nhận lượt khám. |
| [FR54](#fr54) | Trả lỗi theo trường, trạng thái đủ/chưa đủ theo đúng mục đích; không bịa giá trị thiếu, không ép đủ cả bốn module để lưu nháp hoặc xác nhận lượt. |

<a id="schema"></a>

## 4. Danh mục Schema CSDL

Tên vật lý được đối chiếu với [init.sql](../src/database/init.sql) tại commit căn cứ. Chỉ mục/khóa/trigger và kiểu chi tiết phải đọc tại DDL. Danh mục này không thay từ điển dữ liệu hoặc chứng minh 3NF.

| Nhóm | Bảng vật lý hiện có | Cột/quan hệ trọng tâm | Ý nghĩa và giới hạn |
| --- | --- | --- | --- |
| <a id="db01"></a>**DB01 — Hồ sơ bệnh nhân** | `patient` | id, patient_code, external_patient_code, cccd, birth_date, record_status, row_version | Hồ sơ định danh và trạng thái hành chính; không dùng created_by làm quyền sửa mọi lượt. |
| <a id="db02"></a>**DB02 — Lượt khám và bản sửa** | `visit`, `visit_revision` | patient_id, visit_code, form_version_id, status, created_by, assigned_doctor_id, submitted_by, submitted_at, claimed_at, row_version; visit_revision.snapshot_data, revision_no, change_reason | Chuỗi intake → waiting → in_progress → confirmed; bản sửa giữ snapshot trước thay đổi. |
| <a id="db03"></a>**DB03 — Định nghĩa và phiên bản biểu mẫu** | `form_template`, `form_version`, `form_section`, `form_field`, `field_definition`, `field_option`, `field_ai_module` | form_field.form_version_id, form_section_id, field_definition_id, required_for_confirm; field_definition.code, data_type, canonical_unit; field_ai_module.ai_module_code, is_required | Lượt gắn phiên bản; định nghĩa trường khác giá trị bệnh nhân. Quy tắc bảo vệ phải đối chiếu API/trigger, không chỉ FK. |
| <a id="db04"></a>**DB04 — Giá trị và dữ liệu lặp của lượt** | `visit_value`, `visit_value_option`, `visit_medication`, `visit_allergy`, `visit_lab_result`, `visit_diagnosis`, `visit_orthostatic_bp` | visit_id; field_definition_id, value_state, answer/value_num/value_text; lab_code, unit, thời điểm; dữ liệu thuốc/dị ứng/chẩn đoán theo bảng tương ứng | Nhiều thuốc, dị ứng, xét nghiệm, nhiều thời điểm; không dùng clinical_record hoặc observation_version như tên vật lý hiện hành. |
| <a id="db05"></a>**DB05 — Y lệnh cận lâm sàng độc lập** | Chưa có bảng được xác nhận | Chưa có bảng vật lý được xác nhận trong bản nộp | Mở rộng: kết quả xét nghiệm và gợi ý M2 không thay cho test_order/test_order_item. |
| <a id="db06"></a>**DB06 — Tệp nguồn và ánh xạ** | Chưa có bảng được xác nhận | Chưa có bảng vật lý được chọn cho phạm vi hiện tại | Mở rộng: dữ liệu file dùng đối chiếu trường; không coi stored_file/import_mapping_version là bảng đã có. |
| <a id="db07"></a>**DB07 — Lần nhập file và từng dòng** | Chưa có bảng được xác nhận | Chưa có bảng vật lý được chọn cho phạm vi hiện tại | Mở rộng: import_batch/import_item của thiết kế cũ không là căn cứ triển khai hiện tại. |
| <a id="db08"></a>**DB08 — Workflow và lần chạy mô phỏng** | `ai_workflow`, `ai_module_run`, `ai_module_decision`, `ai_module_confirmation`, `ai_workflow_request` | visit_id, row_version, fields; module, attempt, input_snapshot, output; source, run_id, effective_output; output_ref, alert_id; endpoint, idempotency_key, payload_hash, receipt | Quản lý đầu vào/lần chạy/quyết định/xác nhận/chống lặp; không chứng minh năng lực AI lâm sàng. |
| <a id="db09"></a>**DB09 — Kế hoạch điều trị đầy đủ và phiên bản** | Chưa có bảng được xác nhận | Chưa có care_plan/care_plan_version độc lập trong init.sql | Phần hiện có là dữ liệu lượt và quyết định module tại DB04/DB08. Không ánh xạ giả toàn bộ kế hoạch vào bảng quyết định. |
| <a id="db10"></a>**DB10 — Nội dung công bố cho bệnh nhân** | Chưa có bảng được xác nhận | Chưa có bảng vật lý được xác nhận | Mở rộng; chưa coi bệnh nhân đã xem được nội dung. |
| <a id="db11"></a>**DB11 — Tài khoản, phiên và phân quyền** | `app_user`, `user_session`, `role_permission`, `temporary_credential`, `password_reset_request` | app_user.role/is_active; user_session.user_id/expires_at/revoked_at; role_permission.role/permission_code/granted; temporary_credential.expires_at; password_reset_request.status | Ba vai trò hoạt động nurse/doctor/admin; không lấy các bảng phân công/dược sĩ cũ làm phạm vi quyền hiện hành. |
| <a id="db12"></a>**DB12 — Danh mục trường dùng chung** | `field_definition`, `field_option`, `field_ai_module` | code, label_vi, data_type, canonical_unit; option_code; ai_module_code | Phạm vi hiện có là metadata biểu mẫu. CRUD danh mục y tế tổng quát chưa được chứng minh. |
| <a id="db13"></a>**DB13 — Nhật ký** | `audit_log` | actor_user_id, action, entity_type, entity_id, occurred_at, outcome, detail | Sự kiện được lựa chọn theo mã nguồn. Không tự hứa ghi mọi lần đọc, mọi lỗi, hay bảng backup_job/restore_job. |
| <a id="db14"></a>**DB14 — Lịch hẹn và thông báo** | Chưa có bảng được xác nhận | Chưa có bảng vật lý được chọn trong bản hiện tại | Mở rộng: lịch hẹn, sức chứa, nhắc khám/thuốc không tính vào độ phủ schema MVP. |
| <a id="db15"></a>**DB15 — Yêu cầu đổi trạng thái hồ sơ** | `patient_record_request` | patient_id, request_type, reason, status, requested_by, handled_by | Liên kết patient và tài khoản; trạng thái yêu cầu khác trạng thái hồ sơ và trạng thái lượt. |

**Thiết kế cũ và phạm vi hiện tại:** không tiếp tục dùng encounter, clinical_record, form_version_field, auth_session, audit_event như tên vật lý của bản này. Không chỉ thay tên hàng loạt: phải đối chiếu lại hành vi, kiểu và quan hệ. Các bảng patient_care_assignment/workflow_pharmacist_assignment còn trong SQL không được lấy làm căn cứ thêm vai trò hay mô hình phân quyền mới vào phạm vi đã chọn.

<a id="api"></a>

## 5. Danh mục API

Nguồn: [OpenAPI](../src/api/openapi.yaml). Các đường dẫn bên dưới là path của hợp đồng, dùng tiền tố `/api/v1` khi gọi bản web. Mỗi operationId được đối chiếu trực tiếp trong file; hợp đồng hiện tại là OpenAPI 3.1.0. Các API phân công care cũ không được dùng làm luồng nhận khám mới.

<a id="api01"></a>

### API01 — Đăng nhập và tài khoản cá nhân

| Method | Path trong OpenAPI | operationId |
| --- | --- | --- |
| POST | `/auth/login` | `login` |
| POST | `/auth/refresh` | `refreshToken` |
| POST | `/auth/change-password` | `changePassword` |
| POST | `/auth/logout` | `logout` |
| GET | `/auth/me` | `getCurrentUser` |
| POST | `/auth/password-reset-requests` | `createPasswordResetRequest` |

<a id="api02"></a>

### API02 — Hồ sơ bệnh nhân

| Method | Path trong OpenAPI | operationId |
| --- | --- | --- |
| GET | `/patients` | `listPatients` |
| POST | `/patients` | `createPatient` |
| GET | `/patients/{patientId}` | `getPatient` |
| PATCH | `/patients/{patientId}` | `updatePatient` |
| GET | `/patients/{patientId}/visits` | `listPatientVisits` |

<a id="api03"></a>

### API03 — Vòng đời lượt và hàng chờ

| Method | Path trong OpenAPI | operationId |
| --- | --- | --- |
| POST | `/patients/{patientId}/visits` | `createVisit` |
| GET | `/visits/{visitId}` | `getVisit` |
| GET | `/visit-queue` | `listVisitQueue` |
| GET | `/my-visits` | `listMyVisits` |
| GET | `/nurse/visits` | `listNurseVisits` |
| POST | `/visits/{visitId}/submit` | `submitVisit` |
| POST | `/visits/{visitId}/withdraw` | `withdrawVisit` |
| POST | `/visits/{visitId}/claim` | `claimVisit` |
| POST | `/visits/{visitId}/confirm` | `confirmVisit` |
| POST | `/visits/{visitId}/revisions` | `createVisitRevision` |

<a id="api04"></a>

### API04 — Biểu mẫu, dữ liệu và xem lại

| Method | Path trong OpenAPI | operationId |
| --- | --- | --- |
| GET | `/visits/{visitId}/form` | `getVisitForm` |
| PUT | `/visits/{visitId}/draft` | `saveVisitDraft` |
| GET | `/visits/{visitId}/review` | `getVisitReview` |

<a id="api05"></a>

### API05 — Y lệnh cận lâm sàng độc lập

Giai đoạn mở rộng; chưa có endpoint thuộc nhóm này được chọn trong OpenAPI của bản hiện tại. Không coi URL đề xuất trước là URL đang hoạt động.

<a id="api06"></a>

### API06 — Phiên bản biểu mẫu

| Method | Path trong OpenAPI | operationId |
| --- | --- | --- |
| GET | `/admin/field-definitions` | `listFieldDefinitions` |
| GET | `/admin/forms` | `listForms` |
| GET | `/admin/forms/{formId}/versions` | `listFormVersions` |
| POST | `/admin/forms/{formId}/versions` | `createFormVersionDraft` |
| GET | `/admin/form-versions/{versionId}` | `getFormVersion` |
| PATCH | `/admin/form-versions/{versionId}` | `updateFormVersion` |
| DELETE | `/admin/form-versions/{versionId}` | `deleteFormVersionDraft` |
| GET | `/admin/form-versions/{versionId}/preview` | `previewFormVersion` |
| POST | `/admin/form-versions/{versionId}/preview` | `previewUnsavedFormVersion` |
| GET | `/admin/form-versions/{versionId}/diff` | `diffFormVersion` |
| POST | `/admin/form-versions/{versionId}/publish` | `publishFormVersion` |

<a id="api07"></a>

### API07 — Cấu hình ánh xạ file

Giai đoạn mở rộng; chưa có endpoint thuộc nhóm này được chọn trong OpenAPI của bản hiện tại. Không coi URL đề xuất trước là URL đang hoạt động.

<a id="api08"></a>

### API08 — Nhập file và xử lý lại

Giai đoạn mở rộng; chưa có endpoint thuộc nhóm này được chọn trong OpenAPI của bản hiện tại. Không coi URL đề xuất trước là URL đang hoạt động.

<a id="api09"></a>

### API09 — Workflow mô phỏng và quyết định

| Method | Path trong OpenAPI | operationId |
| --- | --- | --- |
| GET | `/visits/{visitId}/workflow` | `getVisitWorkflow` |
| GET | `/visits/{visitId}/workflow/{module}/fields` | `getWorkflowFields` |
| PUT | `/visits/{visitId}/workflow/{module}/fields` | `saveWorkflowFields` |
| POST | `/visits/{visitId}/workflow/{module}/runs` | `runWorkflowModule` |
| GET | `/visits/{visitId}/workflow/{module}/runs` | `listWorkflowRuns` |
| GET | `/visits/{visitId}/workflow/{module}/runs/{runId}` | `getWorkflowRun` |
| GET | `/visits/{visitId}/workflow/{module}/decisions/{decisionId}` | `getWorkflowDecision` |
| POST | `/visits/{visitId}/workflow/m4/confirmations` | `confirmWorkflowM4` |
| POST | `/visits/{visitId}/workflow/{module}/decision` | `decideWorkflowModule` |
| POST | `/visits/{visitId}/workflow/finish` | `finishVisitWorkflow` |

<a id="api10"></a>

### API10 — Kế hoạch điều trị độc lập

Giai đoạn mở rộng; chưa có endpoint thuộc nhóm này được chọn trong OpenAPI của bản hiện tại. Không coi URL đề xuất trước là URL đang hoạt động.

<a id="api11"></a>

### API11 — Công bố/thu hồi nội dung

Giai đoạn mở rộng; chưa có endpoint thuộc nhóm này được chọn trong OpenAPI của bản hiện tại. Không coi URL đề xuất trước là URL đang hoạt động.

<a id="api12"></a>

### API12 — Lịch hẹn

Giai đoạn mở rộng; chưa có endpoint thuộc nhóm này được chọn trong OpenAPI của bản hiện tại. Không coi URL đề xuất trước là URL đang hoạt động.

<a id="api13"></a>

### API13 — Tài khoản và nội dung bệnh nhân

Giai đoạn mở rộng; chưa có endpoint thuộc nhóm này được chọn trong OpenAPI của bản hiện tại. Không coi URL đề xuất trước là URL đang hoạt động.

<a id="api14"></a>

### API14 — Thông báo và nhắc

Giai đoạn mở rộng; chưa có endpoint thuộc nhóm này được chọn trong OpenAPI của bản hiện tại. Không coi URL đề xuất trước là URL đang hoạt động.

<a id="api15"></a>

### API15 — Quản lý tài khoản và quyền

| Method | Path trong OpenAPI | operationId |
| --- | --- | --- |
| GET | `/admin/users` | `listUsers` |
| POST | `/admin/users` | `createUser` |
| GET | `/admin/users/{userId}` | `getUser` |
| PATCH | `/admin/users/{userId}` | `updateUser` |
| POST | `/admin/users/permission-preview` | `previewUserPermissions` |
| GET | `/admin/role-permissions` | `getRolePermissions` |
| PUT | `/admin/role-permissions` | `updateRolePermissions` |
| GET | `/admin/users/{userId}/temporary-password` | `revealTemporaryPassword` |
| GET | `/admin/password-reset-requests` | `listPasswordResetRequests` |
| POST | `/admin/password-reset-requests/{requestId}/resolve` | `resolvePasswordResetRequest` |
| POST | `/admin/password-reset-requests/{requestId}/reject` | `rejectPasswordResetRequest` |

API quyền có trong hợp đồng; việc tab/màn hình phân quyền có hiển thị và dùng được phải kiểm thử riêng. Không báo hoàn thiện UI chỉ từ danh sách trên.

<a id="api16"></a>

### API16 — Tra nhật ký

| Method | Path trong OpenAPI | operationId |
| --- | --- | --- |
| GET | `/admin/audit-logs` | `listAuditLogs` |

<a id="api17"></a>

### API17 — Sao lưu và khôi phục

Chưa có API/UI sao lưu/khôi phục được xác nhận. Dùng quy trình/công cụ vận hành và bằng chứng khôi phục riêng; không tự đặt endpoint /admin/backups.

<a id="api18"></a>

### API18 — CRUD danh mục y tế tổng quát

Giai đoạn mở rộng; chưa có endpoint thuộc nhóm này được chọn trong OpenAPI của bản hiện tại. Không coi URL đề xuất trước là URL đang hoạt động.

<a id="api19"></a>

### API19 — Trạng thái hồ sơ

| Method | Path trong OpenAPI | operationId |
| --- | --- | --- |
| GET | `/patients/{patientId}/record-requests` | `listPatientRecordRequests` |
| POST | `/patients/{patientId}/record-requests` | `createPatientRecordRequest` |
| POST | `/patients/{patientId}/record-requests/{requestId}/cancel` | `cancelPatientRecordRequest` |
| GET | `/admin/patients` | `adminListPatients` |
| GET | `/admin/patients/record-requests` | `adminListPatientRecordRequests` |
| POST | `/admin/patients/record-requests/{requestId}/approve` | `adminApprovePatientRecordRequest` |
| POST | `/admin/patients/record-requests/{requestId}/reject` | `adminRejectPatientRecordRequest` |
| PATCH | `/admin/patients/{patientId}/record-status` | `adminUpdatePatientRecordStatus` |
| POST | `/admin/patients/record-status/bulk` | `adminBulkUpdatePatientRecordStatus` |
| POST | `/patients/record-status/bulk` | `doctorBulkUpdatePatientRecordStatus` |

<a id="api20"></a>

### API20 — Hợp đồng đầu vào module

| Method | Path trong OpenAPI | operationId |
| --- | --- | --- |
| GET | `/visits/{visitId}/ai-input` | `getVisitAiInput` |
| GET | `/visits/{visitId}/ai-input/hf/1.0` | `getVisitHfAiInputV1` |
| GET | `/visits/{visitId}/ai-input/hf/1.1` | `getVisitHfAiInputV11` |
| GET | `/visits/{visitId}/ai-input/hf/2.0` | `getVisitHfAiInputV20` |

Các phiên bản hợp đồng có điều kiện xác nhận/độ sẵn sàng khác nhau. Không mặc định mọi phiên bản được gọi trước xác nhận; đối chiếu request/response và implementation tương ứng.

<a id="kiem-chung"></a>

## 6. Liên kết BDD và trạng thái kiểm chứng

### 6.1 FR → BDD và mã kiểm thử

| FR | Ưu tiên | BDD liên quan | Mã thử trong repo / minh chứng 08/12 | Kết quả lịch sử 08/12/2026 (`7581fef`) và phạm vi | Quan sát trực tiếp 29/12/2026 (local bootstrap) |
| --- | --- | --- | --- | --- | --- |
| [FR01](#fr01) | P1 | [BDD01](user-stories.md#bdd01), [BDD40](user-stories.md#bdd40) | [TC01](#tc01) | PY13 đạt tạo/cập nhật, cấp mã hồ sơ khác nhau; PY12 đạt một biên quyền tra cứu. Chưa đủ mọi ca FR01. | Bootstrap tạo/tìm lại đúng hồ sơ synthetic, chạy lại không nhân bản; không thử mọi biên trùng định danh. |
| [FR02](#fr02) | P3 | [BDD20](user-stories.md#bdd20), [BDD14](user-stories.md#bdd14), [BDD46](user-stories.md#bdd46), [BDD47](user-stories.md#bdd47) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR03](#fr03) | P1 | [BDD39](user-stories.md#bdd39), [BDD10](user-stories.md#bdd10) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR04](#fr04) | P1 | [BDD17](user-stories.md#bdd17), [BDD61](user-stories.md#bdd61) | [TC01](#tc01), [TC04](#tc04) | PY13/PY16 đạt tạo lượt, gửi/nhận và xác nhận; chưa đủ mọi tổ hợp điều kiện. | Bootstrap tạo lượt rồi gửi; bác sĩ claim thành in_progress; giữ tiến trình lần chạy lại. Chưa xác nhận mọi nhánh trạng thái qua bootstrap. |
| [FR05](#fr05) | P1 | [BDD02](user-stories.md#bdd02), [BDD09](user-stories.md#bdd09), [BDD43](user-stories.md#bdd43), [BDD62](user-stories.md#bdd62), [BDD63](user-stories.md#bdd63), [BDD65](user-stories.md#bdd65) | [TC02](#tc02), [TC03](#tc03), [TC07](#tc07) | PY14/PY15/PY20 đạt phạm vi nhập, lưu, validation và lưu dữ liệu khi khởi động lại app; chưa đủ toàn bộ trường/UI. | Bootstrap lưu sinh hiệu giả bằng PUT /draft, đủ điều kiện submit; chưa bao phủ mọi trường/biên giao diện. |
| [FR06](#fr06) | P1 | [BDD18](user-stories.md#bdd18), [BDD21](user-stories.md#bdd21) | [TC03](#tc03) / PY15; [AI21](../report/Danh-gia-AI.md#3-kết-quả-theo-module) (hàm mock) | PY15 đạt lưu/đọc lại giá trị, đơn vị và thời điểm đo của hai trường xét nghiệm giả lập qua API. AI21 kiểm tra gợi ý M2 từ ngữ cảnh M1. Chỉ thực hiện một phần FR06; chưa có y lệnh độc lập, chưa đối chiếu đầy đủ nguồn/chỉ định. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR07](#fr07) | P1 | [BDD18](user-stories.md#bdd18) | [TC01](#tc01) | PY13 đạt xem các lượt tách biệt; chưa thử đầy đủ lịch sử thuốc và mọi quyền tra cứu. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR08](#fr08) | P1 | [BDD15](user-stories.md#bdd15), [BDD03](user-stories.md#bdd03), [BDD16](user-stories.md#bdd16) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR09](#fr09) | P1 | [BDD15](user-stories.md#bdd15), [BDD03](user-stories.md#bdd03), [BDD16](user-stories.md#bdd16), [BDD36](user-stories.md#bdd36) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR10](#fr10) | P1 | [BDD15](user-stories.md#bdd15), [BDD03](user-stories.md#bdd03), [BDD16](user-stories.md#bdd16) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR11](#fr11) | P1 | [BDD15](user-stories.md#bdd15), [BDD03](user-stories.md#bdd03), [BDD16](user-stories.md#bdd16) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR12](#fr12) | P1 | [BDD03](user-stories.md#bdd03), [BDD04](user-stories.md#bdd04), [BDD05](user-stories.md#bdd05), [BDD06](user-stories.md#bdd06), [BDD41](user-stories.md#bdd41) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR13](#fr13) | P1 | [BDD03](user-stories.md#bdd03), [BDD04](user-stories.md#bdd04), [BDD05](user-stories.md#bdd05), [BDD06](user-stories.md#bdd06), [BDD41](user-stories.md#bdd41) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR14](#fr14) | P1 | [BDD44](user-stories.md#bdd44), [BDD05](user-stories.md#bdd05) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR15](#fr15) | P1 | [BDD05](user-stories.md#bdd05), [BDD06](user-stories.md#bdd06), [BDD41](user-stories.md#bdd41) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR16](#fr16) | P2 | [BDD12](user-stories.md#bdd12), [BDD38](user-stories.md#bdd38) | AI04 (hàm mock) | AI04 đạt schema và báo thiếu dữ liệu M1 với snapshot rỗng; chưa kiểm đầy đủ đối tượng, quyền và điều kiện HTTP. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR17](#fr17) | P2 | [BDD12](user-stories.md#bdd12), [BDD38](user-stories.md#bdd38) | AI08, AI10–AI14 (hàm mock) | Các ca được chọn đạt quy ước luật M1 và tính xác định; chưa chứng minh dự báo, độ đúng lâm sàng hoặc toàn bộ đầu ra. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR18](#fr18) | P2 | [BDD21](user-stories.md#bdd21), [BDD12](user-stories.md#bdd12) | AI05, AI21 (hàm mock) | AI05 đạt schema/thiếu dữ liệu M2; AI21 đạt gợi ý xét nghiệm theo ngữ cảnh mô phỏng M1. Chưa nghiệm thu toàn luồng chỉ định. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR19](#fr19) | P2 | [BDD24](user-stories.md#bdd24), [BDD45](user-stories.md#bdd45), [BDD65](user-stories.md#bdd65) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR20](#fr20) | P2 | [BDD22](user-stories.md#bdd22), [BDD12](user-stories.md#bdd12) | AI06, AI22–AI27 (hàm mock) | Các ca M3 về schema, thiếu dữ liệu và lựa chọn nhánh mô phỏng đạt. Không phải kê đơn/kế hoạch chính thức hay kiểm thử chuyên môn đầy đủ. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR21](#fr21) | P2 | [BDD22](user-stories.md#bdd22), [BDD12](user-stories.md#bdd12) | AI23–AI27 (hàm mock) | Các ca M3 thiếu dữ liệu, điều kiện và nhánh đã chọn đạt; chưa kiểm đầy đủ gắn theo dõi vào phương án hoặc chặn tự tạo lịch/nhắc. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR22](#fr22) | P2 | [BDD23](user-stories.md#bdd23), [BDD12](user-stories.md#bdd12) | AI07, AI09, AI28–AI34 (hàm mock) | Các ca mô phỏng M4 về thiếu dữ liệu, quy tắc thuốc/cảnh báo và giới hạn bao phủ đạt; chưa chứng minh toàn bộ phương án an toàn hay đầy đủ luồng HTTP. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR23](#fr23) | P2 | [BDD23](user-stories.md#bdd23), [BDD12](user-stories.md#bdd12) | AI09, AI28–AI34 (hàm mock) | Các ca đầu ra cảnh báo gắn thuốc và điều kiện phụ thuộc đạt theo phạm vi hàm. Chưa kiểm toàn bộ giao diện, luồng quyết định hoặc mọi yếu tố được yêu cầu. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR24](#fr24) | P2 | [BDD24](user-stories.md#bdd24), [BDD45](user-stories.md#bdd45), [BDD65](user-stories.md#bdd65) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR25](#fr25) | P2 | [BDD24](user-stories.md#bdd24), [BDD45](user-stories.md#bdd45), [BDD65](user-stories.md#bdd65) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR26](#fr26) | P2 | [BDD24](user-stories.md#bdd24), [BDD45](user-stories.md#bdd45), [BDD65](user-stories.md#bdd65) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR27](#fr27) | P1 | [BDD25](user-stories.md#bdd25) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR28](#fr28) | P1 | [BDD25](user-stories.md#bdd25) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR29](#fr29) | P1 | [BDD42](user-stories.md#bdd42), [BDD13](user-stories.md#bdd13), [BDD41](user-stories.md#bdd41), [BDD26](user-stories.md#bdd26), [BDD23](user-stories.md#bdd23) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR30](#fr30) | P1 | [BDD26](user-stories.md#bdd26), [BDD23](user-stories.md#bdd23) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR31](#fr31) | P1 | [BDD26](user-stories.md#bdd26), [BDD23](user-stories.md#bdd23) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR32](#fr32) | P1 | [BDD27](user-stories.md#bdd27), [BDD13](user-stories.md#bdd13), [BDD42](user-stories.md#bdd42) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR33](#fr33) | P1 | [BDD28](user-stories.md#bdd28), [BDD14](user-stories.md#bdd14) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR34](#fr34) | P1 | [BDD29](user-stories.md#bdd29), [BDD14](user-stories.md#bdd14) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR35](#fr35) | P3 | [BDD10](user-stories.md#bdd10), [BDD39](user-stories.md#bdd39) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR36](#fr36) | P3 | [BDD14](user-stories.md#bdd14), [BDD20](user-stories.md#bdd20) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR37](#fr37) | P3 | [BDD30](user-stories.md#bdd30), [BDD31](user-stories.md#bdd31), [BDD32](user-stories.md#bdd32) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR38](#fr38) | P3 | [BDD30](user-stories.md#bdd30), [BDD31](user-stories.md#bdd31), [BDD32](user-stories.md#bdd32) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR39](#fr39) | P3 | [BDD30](user-stories.md#bdd30), [BDD31](user-stories.md#bdd31), [BDD32](user-stories.md#bdd32) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Ngoài bộ nghiệm thu bản hiện tại; chưa chạy | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR40](#fr40) | P1 | [BDD50](user-stories.md#bdd50), [BDD19](user-stories.md#bdd19), [BDD48](user-stories.md#bdd48), [BDD49](user-stories.md#bdd49), [BDD37](user-stories.md#bdd37), [BDD08](user-stories.md#bdd08) | [TC03](#tc03), [TC05](#tc05), [TC07](#tc07), [TC08](#tc08), [TC09](#tc09) | PY09–PY11/PY17/PY20 đạt phạm vi phiên, đổi mật khẩu và một số quyền; chưa thử đầy đủ khóa/mở khóa ở UI. | Ba danh tính demo thực tế đăng nhập, đối chiếu role; bootstrap logout. Chưa thử mọi trạng thái khóa/đổi mật khẩu bằng UI. |
| [FR41](#fr41) | P1 | [BDD07](user-stories.md#bdd07), [BDD35](user-stories.md#bdd35), [BDD08](user-stories.md#bdd08), [BDD64](user-stories.md#bdd64) | [TC06](#tc06), [TC10](#tc10) | PY18 đạt tạo bản nháp/phát hành theo v2.1–v2.2; PY19 đạt đổi nhãn; chưa thử mọi cấu hình biểu mẫu. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR42](#fr42) | P1 | [BDD49](user-stories.md#bdd49), [BDD37](user-stories.md#bdd37), [BDD08](user-stories.md#bdd08) | [TC03](#tc03), [TC05](#tc05) | PY15/PY17 đạt các biên quyền đã chọn; chưa phủ mọi tổ hợp vai trò × endpoint. | Bootstrap gọi endpoint theo vai trò, xác minh ba role. Không phải kiểm thêm toàn bộ tổ hợp từ chối quyền ở bản mới. |
| [FR43](#fr43) | P1 | [BDD07](user-stories.md#bdd07), [BDD35](user-stories.md#bdd35), [BDD08](user-stories.md#bdd08), [BDD64](user-stories.md#bdd64) | [TC06](#tc06), [TC10](#tc10) | PY18 đạt mẫu mới cho lượt mới, giữ bản cũ cho lượt cũ; PY19 đạt đổi nhãn vẫn đúng hợp đồng v2. Chưa nghiệm thu chuyển phiên bản lúc đang khám. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR44](#fr44) | P1 | [BDD11](user-stories.md#bdd11) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR45](#fr45) | P1 | [BDD34](user-stories.md#bdd34) | [TC05](#tc05) | PY17 đạt sự kiện audit tài khoản và biên quyền liên quan; chưa phủ mọi loại sự kiện. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR46](#fr46) | P1 | [BDD33](user-stories.md#bdd33) | [TC05](#tc05), [TC09](#tc09) | PY17 đạt cấp/đổi mật khẩu tạm; chưa có chứng cứ đầy đủ luồng quên mật khẩu/xác minh. | Tạo nurse qua Admin, nhận mật khẩu tạm trong bộ nhớ, đổi password và đăng nhập lại; không nghiệm thu mọi luồng quên mật khẩu/xác minh. |
| [FR47](#fr47) | P1 | [BDD51](user-stories.md#bdd51), [BDD52](user-stories.md#bdd52) | [TC01](#tc01) / PY13 | PY13 đạt thiếu sinh hiệu→422; đủ dữ liệu→waiting; chưa thử đầy đủ nhánh unknown/tải đồng thời. | Bootstrap gửi lượt đã có sinh hiệu → waiting; bác sĩ thấy ID lượt. Chưa thử mọi nhánh thiếu/Chưa rõ ở lần bootstrap. |
| [FR48](#fr48) | P1 | [BDD53](user-stories.md#bdd53), [BDD54](user-stories.md#bdd54) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR49](#fr49) | P1 | [BDD55](user-stories.md#bdd55), [BDD56](user-stories.md#bdd56) | [TC01](#tc01) / PY13, [TC03](#tc03) / PY15 | PY13 đạt claim một bác sĩ→in_progress; PY15 đạt một biên quyền. Chưa thử hai yêu cầu claim đồng thời. | Claim thành in_progress; bootstrap lặp lại không ghi đè tiến trình. Chưa thử hai yêu cầu claim đồng thời. |
| [FR50](#fr50) | P1 | [BDD57](user-stories.md#bdd57) | [TC04](#tc04) | PY16 đạt kiểm lý do sửa, tạo bản điều chỉnh, lưu confirmed_snapshot, xác nhận lại; chưa phủ mọi tình huống sửa đồng thời. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR51](#fr51) | P1 | [BDD58](user-stories.md#bdd58) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR52](#fr52) | P1 | [BDD59](user-stories.md#bdd59) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR53](#fr53) | P1 | [BDD60](user-stories.md#bdd60), [BDD61](user-stories.md#bdd61) | Chưa gán test thực thi trực tiếp; cần bổ sung theo BDD | Chưa có minh chứng thực thi tương ứng được gán. | Không gán quan sát trực tiếp bootstrap riêng cho hàng này; xem kết quả bộ pytest cục bộ ở mục 6.2. |
| [FR54](#fr54) | P1 | [BDD62](user-stories.md#bdd62), [BDD63](user-stories.md#bdd63) | [TC02](#tc02), [TC03](#tc03), [TC04](#tc04), [TC10](#tc10); AI01–AI07 (hàm mock, phụ trợ) | PY14/PY15/PY16/PY19 đạt các trường hợp ba trạng thái, validation, xác nhận và hợp đồng đã chọn; chưa chứng minh đầy đủ mọi module. AI01–AI07 kiểm chứng cơ chế/thiếu dữ liệu theo hàm, không thay test API. | PUT /draft và submit trên dữ liệu giả lập qua bootstrap đạt; chưa phải thử HTTP đủ M1–M4 hoặc mọi trường hợp validation. |

BDD dùng chung trong dòng chỉ thể hiện các tiêu chí liên quan đến nhóm Story của FR; cần chọn đúng nhánh khi tạo Test Case, không suy mọi BDD đó kiểm tra toàn bộ nội dung FR. Các ID AI01–AI34 dẫn tới bộ hàm mock trong [Đánh giá AI, mục 3](../report/Danh-gia-AI.md#3-kết-quả-theo-module), chạy ngày 08/12; không phải kiểm thử điều kiện HTTP/UI hoặc thẩm định chuyên môn. Quan sát bootstrap ngày 29/12 dẫn tới [minh chứng bổ sung kỹ thuật](../report/kiem-chung-bo-sung-2026-12-29.md#2-kết-quả-chạy-thực-tế-trên-máy-cloud).

### 6.2 Mã kiểm thử thực tế đã đọc

Nguồn [test_mvp_e2e.py](../src/tests/test_mvp_e2e.py); các hàm dưới tồn tại trong bản nguồn. **Lần cập nhật này đối chiếu tên hàm với báo cáo đã chạy ngày 08/12/2026**, không tự chạy lại test. Nguồn: [Test Report, mục 3.1](../report/Test-Report-v1.md#31-danh-sách-pytest-đã-chạy) và [minh chứng JSON](../report/evidence/ket-qua-kiem-thu-2026-12-08.json), commit [7581fef](https://github.com/tnhh175/ktpmud-project/commit/7581fef7bcf12ac61a3b373d87554657558a15fa). Đạt từng ca không chứng minh mọi BDD/FR đã đạt.

| Mã | Hàm trong test_mvp_e2e.py | Phạm vi tham chiếu | Kết quả |
| --- | --- | --- | --- |
| <a id="tc01"></a>TC01 | [test_tc01_patients_and_two_isolated_visits](../src/tests/test_mvp_e2e.py#L329) | Hai lượt tách biệt và đúng hồ sơ. | Đạt PY13 — 08/12/2026, `7581fef`. |
| <a id="tc02"></a>TC02 | [test_tc02_three_state_draft_validation_and_concurrency](../src/tests/test_mvp_e2e.py#L379) | Giá trị thiếu/Chưa rõ, kiểm tra lưu và xung đột. | Đạt PY14 — 08/12/2026, `7581fef`. |
| <a id="tc03"></a>TC03 | [test_tc03_repeating_records_units_and_role_separation](../src/tests/test_mvp_e2e.py#L437) | Dữ liệu lặp, đơn vị và tách vai trò. | Đạt PY15 — 08/12/2026, `7581fef`. |
| <a id="tc04"></a>TC04 | [test_tc04_review_confirm_lock_revision_and_v2_export](../src/tests/test_mvp_e2e.py#L483) | Xem lại, xác nhận, khóa, bản sửa và xuất hợp đồng. | Đạt PY16 — 08/12/2026, `7581fef`. |
| <a id="tc05"></a>TC05 | [test_tc05_role_boundaries_temporary_password_and_audit](../src/tests/test_mvp_e2e.py#L550) | Biên quyền, mật khẩu tạm và nhật ký. | Đạt PY17 — 08/12/2026, `7581fef`. |
| <a id="tc06"></a>TC06 | [test_tc06_form_publish_keeps_existing_visit_bound](../src/tests/test_mvp_e2e.py#L599) | Phát hành giữ phiên bản của lượt cũ. | Đạt PY18 — 08/12/2026, `7581fef`. |
| <a id="tc07"></a>TC07 | [test_tc07_refresh_and_visit_persist_across_app_restart](../src/tests/test_mvp_e2e.py#L734) | Phiên và lượt sau khởi động lại ứng dụng. | Đạt PY20 — 08/12/2026, `7581fef`. |
| <a id="tc08"></a>TC08 | [test_d1_auth_lifecycle_problem_details_and_web_mount](../src/tests/test_mvp_e2e.py#L89) | Vòng đời xác thực, lỗi và mount web. | Đạt PY09 — 08/12/2026, `7581fef`. |
| <a id="tc09"></a>TC09 | [test_change_own_password_keeps_current_session](../src/tests/test_mvp_e2e.py#L163) | Đổi mật khẩu giữ phiên hiện hành theo hợp đồng. | Đạt PY10 và PY11 — 08/12/2026, `7581fef`. |
| <a id="tc10"></a>TC10 | [test_custom_form_label_keeps_v2_data_contract](../src/tests/test_mvp_e2e.py#L697) | Đổi nhãn biểu mẫu không làm sai hợp đồng dữ liệu. | Đạt PY19 — 08/12/2026, `7581fef`. |

Kết quả chạy lại cục bộ 29/12: bộ `python -m pytest -q -p no:cacheprovider tests` trên bản vá kỹ thuật từ `f81b338`, trước khi tích hợp `a427a4f`, cho **20 passed, 1 cảnh báo, 26,52 giây** (exit 0); các hàm TC01–TC10 vẫn có trong bộ nguồn. Minh chứng mới công bố tổng bộ pytest, không ghi lại bảng per-case IDs 29/12. Không chuyển kết quả lịch sử PY/SEC/AI từng ca sang ngày mới; không cộng 20 vào 67; không khẳng định đã chạy toàn bộ focused 47 ca, Docker wrapper mới, coverage mới hoặc UI trên trình duyệt. Ca CORS regression thử riêng theo URL lịch sử đạt 1 ca; không gọi đó là 67/67 retest. Nguồn [minh chứng 29/12](../report/kiem-chung-bo-sung-2026-12-29.md).

### 6.3 Ca còn cần bổ sung/chạy

- Hàng chờ: gửi thiếu sinh hiệu/unknown hợp lệ; rút sau khi đã nhận; hai bác sĩ nhận đồng thời; rút và nhận đồng thời; bác sĩ khác gọi API theo mã lượt.
- Workflow: dữ liệu thay đổi làm stale; chạy lỗi/chạy lại; điều kiện đầu ra thủ công; cảnh báo M4 và finish; xác nhận lượt khi chưa hoàn tất bốn module.
- Quản trị: tạo/khóa tài khoản theo vai trò, khôi phục qua mật khẩu tạm, quyền đang hiển thị trên UI, không sửa biểu mẫu published/đã dùng, trạng thái hồ sơ/yêu cầu/hàng loạt.
- Giao diện: từng trang theo ba tài khoản, cuộn/phóng to 200%, thông báo lỗi, biểu mẫu cũ/mới và thao tác bàn phím.
- Vận hành: cài mới CSDL thử, chạy bộ E2E và khôi phục bản sao trên môi trường riêng. Không dùng dữ liệu bệnh nhân thật.

### 6.4 Cách ghi kết quả khi chạy

Mỗi lần chạy ghi commit ứng dụng, môi trường/phiên bản PostgreSQL và trình duyệt khi phù hợp, dữ liệu mô phỏng, mã ca, lệnh/thao tác, kết quả kỳ vọng/thực tế và tệp log/bằng chứng. Dùng trạng thái Chưa chạy / Đạt / Lỗi / Bị chặn; ghi rõ nguyên nhân. Báo cáo cũ chỉ tái sử dụng để mô tả đúng phiên bản và điều kiện của lần chạy gốc; nếu mã hoặc điều kiện thay đổi, phải chạy và lưu kết quả riêng.

<a id="rtm-nfr"></a>

## 7. Ma trận NFR

| Mã | Ưu tiên (SRS)/phạm vi | Yêu cầu | Nơi chịu tác động / truy vết | Cách kiểm tra | Minh chứng hiện có và khoảng trống |
| --- | --- | --- | --- | --- | --- |
| <a id="nfr01"></a>NFR01 | P1; áp dụng phần chức năng được chọn | Kiểm soát tài khoản, phiên và quyền; từ chối truy cập ngoài vai trò/phạm vi, kể cả gọi API trực tiếp. | [FR40](#fr40), [FR42](#fr42), [FR49](#fr49); [DB02](#db02), [DB11](#db11), [API01](#api01), [API03](#api03), [API15](#api15) | Thử ba vai trò và hai bác sĩ; gọi API trực tiếp ngoài quyền. | Một phần có minh chứng: 08/12 PY09–PY11, PY15, PY17; SEC04–SEC08, SEC11 đạt phạm vi token/quyền được chọn. 29/12 bootstrap ba role. Chưa đủ mọi endpoint/IDOR, hai claim đồng thời. |
| <a id="nfr02"></a>NFR02 | P1; áp dụng phần chức năng được chọn | Bảo vệ dữ liệu và bí mật khi truyền/lưu/ghi log; không lộ mật khẩu, khóa hoặc bệnh án ngoài quyền; dữ liệu thử tách biệt. | [FR40](#fr40), [FR45](#fr45), [FR46](#fr46); [DB11](#db11), [DB13](#db13), [API01](#api01), [API15](#api15), [API16](#api16) | Rà token/mật khẩu tạm, nhật ký và dữ liệu trả về; không ghi bí mật. | Một phần có minh chứng 08/12 SEC01–SEC03, SEC09–SEC12, PY17; 29/12 demo dùng dữ liệu giả và khóa riêng. Không khẳng định toàn bộ lịch sử Git/log/truyền tải sạch hoặc hệ thống đã pentest. |
| <a id="nfr03"></a>NFR03 | P1; áp dụng phần chức năng được chọn | Lưu đúng bệnh nhân/lượt, nhất quán và kiểm soát sửa đồng thời; lỗi lưu không để trạng thái dở dang hoặc ghi đè âm thầm. | [FR05](#fr05), [FR47](#fr47), [FR48](#fr48), [FR49](#fr49), [FR50](#fr50); [DB02](#db02), [DB04](#db04), [API03](#api03), [API04](#api04) | Phiên bản cũ, lỗi giao dịch, tranh chấp claim/withdraw và dữ liệu lặp. | 08/12 PY13–PY16 giữ đúng lượt, validation, snapshot và kiểm rowVersion. 29/12 bootstrap giữ trạng thái sau claim. Chưa thử hai claim/withdraw đồng thời hoặc toàn bộ transaction. |
| <a id="nfr04"></a>NFR04 | P1; áp dụng phần chức năng được chọn | Chống lặp theo hợp đồng của từng thao tác; không tạo hai kết quả thành công mâu thuẫn khi nhận/rút lượt. Nhập file và nhắc chống trùng được nghiệm thu khi mở rộng. | [FR53](#fr53); [DB08](#db08), [API09](#api09) | Thử gửi lại workflow với khóa chống lặp; không suy mọi API đều hỗ trợ cơ chế này. | 29/12 bootstrap lặp lại không tạo lượt trùng trong kịch bản đã thử; không thay kiểm thử idempotency key của workflow hoặc tranh chấp đồng thời. Chưa nghiệm thu NFR04 đầy đủ. |
| <a id="nfr05"></a>NFR05 | P1; áp dụng phần chức năng được chọn | Truy được nguồn, người, thời điểm và phiên bản; bảo vệ nhật ký và cấu trúc mẫu lịch sử khỏi thay đổi ngầm. | [FR07](#fr07), [FR25](#fr25), [FR43](#fr43), [FR45](#fr45), [FR50](#fr50); [DB02](#db02), [DB03](#db03), [DB08](#db08), [DB13](#db13), [API03](#api03), [API06](#api06), [API09](#api09), [API16](#api16) | Đối chiếu lịch sử, phiên bản mẫu và các sự kiện đã chọn. | 08/12 PY16–PY19 đạt snapshot, sự kiện audit và phiên bản biểu mẫu đã chọn. Chưa đủ sự kiện, nguồn dữ liệu hoặc lịch sử AI. |
| <a id="nfr06"></a>NFR06 | P2; áp dụng phần chức năng được chọn | AI tuân thủ điều kiện áp dụng, bác sĩ quyết định cuối; thiếu dữ liệu/lỗi không được hiển thị như bình thường hoặc an toàn. | [FR16](#fr16), [FR22](#fr22), [FR26](#fr26), [FR27](#fr27), [FR53](#fr53); [DB04](#db04), [DB08](#db08), [API09](#api09), [API20](#api20) | Thiếu đầu vào, cảnh báo, lỗi/stale và quyết định bác sĩ; không đánh giá hiệu quả lâm sàng từ mock. | 08/12 AI04–AI07, AI20, AI23, AI32, AI34 đạt xử lý thiếu/giới hạn theo các hàm mô phỏng. Chưa thử đầy đủ stale/lỗi, quyết định bác sĩ qua HTTP; không thẩm định lâm sàng. |
| <a id="nfr07"></a>NFR07 | P2; áp dụng phần chức năng được chọn | Quy tắc/mô hình có nguồn, phiên bản và bộ ca rà soát; chỉ dùng bản được phép, không tự học lại từ phản hồi. | [FR17](#fr17), [FR24](#fr24), [FR25](#fr25), [FR28](#fr28); [DB08](#db08), [API09](#api09) | Đối chiếu input_hash, rules_version, contract_version và history. Thẩm định lâm sàng tách riêng. | 08/12 AI08 kiểm một tính xác định của M1; tài liệu kiến trúc mô tả phiên bản/đầu vào. Chưa kiểm trọn input_hash, rules_version, history hoặc quy trình quản lý bản luật. |
| <a id="nfr08"></a>NFR08 | P1; áp dụng phần chức năng được chọn | Đo phản hồi và tỷ lệ lỗi cho tra cứu, lưu, gửi/nhận lượt theo dữ liệu/tải và cấu hình xác định; chốt ngưỡng trước nghiệm thu. Nhập file đo ở giai đoạn mở rộng. | [FR01](#fr01), [FR05](#fr05), [FR47](#fr47), [FR49](#fr49); [DB01](#db01), [DB02](#db02), [DB04](#db04), [API02](#api02), [API03](#api03), [API04](#api04) | Đo tải/thời gian/tỷ lệ lỗi theo cấu hình và ngưỡng được chốt; chưa có số đo trong lần này. | Chưa đo HTTP end-to-end/thời gian phản hồi/tải và tỷ lệ lỗi theo ngưỡng. 120 lần đo hàm M1–M4 ngày 08/12 là microbenchmark, không thay nghiệm thu NFR08. |
| <a id="nfr09"></a>NFR09 | P1; vận hành cần kiểm chứng | Sao lưu có thể khôi phục; thử trên môi trường riêng và đối chiếu dữ liệu, mẫu/phiên bản, quyền và tệp cần thiết. | [FR44](#fr44); [DB01](#db01), [DB02](#db02), [DB03](#db03), [DB04](#db04), [DB08](#db08), [DB11](#db11), [DB13](#db13) | Sao lưu và phục hồi vào CSDL thử khác; đối chiếu dữ liệu và quyền. | Chưa thử backup/restore trên CSDL riêng; kiểm dữ liệu còn sau restart ứng dụng PY20 không chứng minh khôi phục sự cố. |
| <a id="nfr10"></a>NFR10 | P1; áp dụng phần chức năng được chọn | Giao diện tiếng Việt rõ, nhận diện đúng người/lượt; cuộn được đến mọi điều khiển, dùng được khi phóng to 200%, cảnh báo không chỉ bằng màu. | [FR01](#fr01), [FR04](#fr04), [FR05](#fr05), [FR43](#fr43); Kiểm tra UI/môi trường/quy trình, không cần bảng/API riêng | Rà toàn bộ trang, cuộn, phóng to 200%, cảnh báo có chữ và bàn phím; không cần bảng/API riêng. | Chưa rà đủ UI ở 200%, bàn phím/cảnh báo hoặc mọi màn hình. HTTP 200/asset có mặt không đủ. |
| <a id="nfr11"></a>NFR11 | P1; áp dụng phần chức năng được chọn | Kiểm tra luồng nền tảng trên Chrome/Edge ở phiên bản ghi trong bộ thử; kiểm tra nền tảng app khi triển khai nhánh 5. | [FR01](#fr01), [FR05](#fr05), [FR40](#fr40); Kiểm tra UI/môi trường/quy trình, không cần bảng/API riêng | Chạy các luồng trên Chrome/Edge; ghi phiên bản, viewport và kết quả. | Chưa xác minh đủ luồng chính Chrome/Edge và viewport/phiên bản; chưa kiểm đủ. |
| <a id="nfr12"></a>NFR12 | P1; mở rộng nhập file | Nhập file theo đặc tả có phiên bản; quy tắc cột/mã/đơn vị truy vết được, tách khỏi nghiệp vụ để thay mẫu nguồn có kiểm soát. | [FR08](#fr08), [FR09](#fr09), [FR10](#fr10), [FR11](#fr11), [FR12](#fr12), [FR13](#fr13), [FR14](#fr14), [FR15](#fr15); Kiểm tra UI/môi trường/quy trình, không cần bảng/API riêng | Mở rộng nhập file; chỉ nghiệm thu khi đặc tả/mẫu/phiên bản được chọn. | Mở rộng nhập file; chưa nghiệm thu. |
| <a id="nfr13"></a>NFR13 | P1; áp dụng phần chức năng được chọn | Cài đặt lại được từ hướng dẫn và môi trường phụ thuộc xác định; FR/NFR được liên kết với ca thử và bằng chứng đúng phiên bản. | [FR40](#fr40), [FR43](#fr43), [FR44](#fr44), [FR45](#fr45); Kiểm tra UI/môi trường/quy trình, không cần bảng/API riêng | Thử cài mới từ README và init.sql; kiểm tra liên kết yêu cầu–thiết kế–test; chưa coi schema là migration. | Có bằng chứng cài mới local: Docker Windows smoke 24/12 trên `5b04f1b`; 29/12 tạo DB riêng, bootstrap và pytest 20/20. Chưa trực tiếp chạy hai wrapper Docker bản bổ sung trên máy này. |

<a id="cap-nhat"></a>

## 8. Kiểm tra tính đầy đủ và cách cập nhật

### 8.1 Phạm vi của số liệu

Có 54/54 dòng FR liên kết Story và Use Case. Bảng vật lý/API của phần hiện tại được ghi theo tên có thật; dòng mở rộng được đánh dấu chưa có. **Không gọi tỷ lệ này là 100% chức năng hoàn thành hay 100% test đạt.**

| Phạm vi FR | Số lượng |
| --- | --- |
| MVP hiện tại | 16 |
| Mô phỏng trong bản demo | 13 |
| Hiện thực một phần | 6 |
| Giai đoạn mở rộng | 18 |
| Vận hành; chưa nghiệm thu | 1 |

Có 62 mã Use Case, 41 Story và 65 BDD trong bộ tài liệu; 54/54 FR có AC, ưu tiên, BDD và trạng thái truy vết. 37 FR P1, 11 FR P2, 6 FR P3, giữ nguyên phân loại SRS. Mười bốn FR có bằng chứng TC lịch sử ở bản v0.3; v0.4 bổ sung cách diễn giải phạm vi TC03 cho FR06 và tham chiếu hàm mock/quan sát mới, không dùng đó làm tỷ lệ nghiệm thu. Nhóm DB/API là nhóm tham chiếu, không phải số bảng/endpoint hay số chức năng hoàn thiện. Các dòng mở rộng, hiện thực một phần và chưa kiểm đủ vẫn giữ nguyên trạng thái.

### 8.2 Giới hạn và việc còn lại

- Lần cập nhật tài liệu này không tự chạy lại test. Có minh chứng local 29/12 về API, PostgreSQL và bộ pytest; chưa chứng minh hai wrapper Docker mới, toàn bộ focused 67 ca, tải đồng thời, coverage mới hoặc kiểm thử giao diện đầy đủ. Danh sách test không chứng minh bao phủ mọi ngoại lệ.
- Nhận xét “có mã/hợp đồng” dựa trên file được đối chiếu; hoạt động của môi trường deploy có thể khác và cần kiểm tra riêng.
- Chưa hoàn thiện y lệnh độc lập, kế hoạch điều trị đầy đủ, nhập file, bệnh nhân ngoại trú hoặc sao lưu bằng UI/API. Không hạ yêu cầu mục tiêu để che những khoảng trống này.
- File init.sql tạo CSDL mới; muốn cập nhật CSDL đang dùng cần migration và kế hoạch kiểm thử riêng.
- Các hình/report Word và các tài liệu thiết kế cũ ngoài bốn file cập nhật không tự được xem là đã đồng bộ; cần đối chiếu khi nhóm sửa các phần đó.

### 8.3 Quy trình cập nhật

1. Giữ mã khi ý nghĩa còn nguyên; cấp mã mới cho luồng mới. Chốt phạm vi trước khi thay liên kết.
2. Cập nhật SRS → Story/BDD → Use Case → Schema/OpenAPI → RTM theo cả hai chiều.
3. Với bảng/API mới, thêm tên vật lý/operationId và đường dẫn nguồn đã kiểm tra; không thay nhãn ĐX bằng Đạt mà thiếu căn cứ.
4. Khi chạy test, ghi bằng chứng và commit; khi code đổi, xác định kết quả cần chạy lại.
5. Không gộp trạng thái triển khai, độ phủ truy vết và tỷ lệ kiểm thử đạt thành một tỷ lệ.

### 8.4 Vị trí tài liệu

Các file nằm cạnh nhau tại `submissions/suy_tim_173820_n27/docs/`. Bản SRS duy nhất nằm tại `docs/SRS.md`. Liên kết schema/API đi đến thư mục `src/` của đúng bài nộp; không dùng nhánh `submit/suy_tim-nhom27` hoặc `test-workflow` đã mất.

**Lịch sử:** v0.1 — 31/10/2026: RTM thiết kế dự kiến. v0.2 — 01/12/2026: đối chiếu schema/API thật; thêm luồng hàng chờ, bản sửa và trạng thái hồ sơ; tách hiện thực/mô phỏng/mở rộng và kết quả kiểm thử.

v0.3 — 29/12/2026: bổ sung truy vết minh chứng thực thi ngày 08/12; không thay phạm vi hoặc ghi nhận kết quả chạy mới. v0.4 — 29/12/2026: ghép ưu tiên SRS, làm rõ phạm vi test FR06, gắn minh chứng mock/29-12 có thật, cập nhật NFR và bảng yêu cầu trọng tâm. Không thay mã yêu cầu hoặc AC gốc.
