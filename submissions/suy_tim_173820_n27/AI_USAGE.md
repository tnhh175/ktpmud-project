# HFCARE · Nhật ký sử dụng AI trong quá trình thực hiện đồ án

**Nhóm N27 · Lớp 173820 · CS-2 · Hệ thống hỗ trợ quản lý bệnh nhân suy tim**  

[1. Phạm vi](#1-phạm-vi-sử-dụng) · [2. Nhật ký từng thành viên](#2-nhật-ký-theo-thành-viên) · [3. Hai quyết định tiêu biểu](#3-hai-quyết-định-tiêu-biểu) · [4. Kiểm chứng và dữ liệu](#4-kiểm-chứng-và-bảo-vệ-dữ-liệu) · [5. Minh chứng](#5-minh-chứng-và-tài-liệu-tham-chiếu)

## 1. Phạm vi sử dụng

Trong quá trình xây dựng HFCARE, thành viên phụ trách phân tích yêu cầu đã dùng Codex để đối chiếu tài liệu, soạn đặc tả, rà thiết kế, tổng hợp phản hồi giao diện và chuẩn bị bài nộp. Với đợt kiểm thử ngày 08/12/2026, Codex còn viết mã kiểm tra bổ sung, chạy công cụ kiểm thử và tổng hợp kết quả thành báo cáo.

Nhật ký này ghi lại việc sử dụng AI của người làm đồ án. Kết quả đánh giá bốn mô-đun hỗ trợ bác sĩ trong sản phẩm được trình bày riêng tại [Đánh giá AI và luật mô phỏng](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Danh-gia-AI.md).

## 2. Nhật ký theo thành viên

### 2.1. Product Owner và phân tích yêu cầu

**Công cụ đã dùng:** Codex (OpenAI). Mô hình/phiên bản cụ thể không được ghi nhận.

**Thời điểm sử dụng:** Tháng 10/2026 cho yêu cầu và SRS; tháng 11/2026 cho rà thiết kế và giao diện; ngày 08/12/2026 cho đợt kiểm thử.

**Người duyệt cuối:** Product Owner rà soát và duyệt bản cuối của các phần trước khi nộp. Mỗi thành viên vẫn là người thực hiện phần việc của mình.

**Cách xử lý đầu ra tiêu biểu:** Dùng phân tích của Codex để chốt luồng nhập trực tiếp khi khám. Sửa mô tả Use Case theo bộ sơ đồ nhóm đã chốt và đối chiếu lại vai trò. Không đưa phương án nhập tệp HIS vào MVP; để lại cho giai đoạn mở rộng.

Các yêu cầu dưới đây được tóm tắt theo đầu việc. Cột cuối ghi quyết định, phản hồi hoặc yêu cầu kiểm tra của thành viên. Cột Minh chứng dẫn tới các sản phẩm liên quan của nhóm.

#### A. Xác định phạm vi và đặc tả nghiệp vụ

| Đầu việc và yêu cầu đã gửi | AI đã tạo hoặc sửa phần nào? | Phần tự làm, cách kiểm tra và quyết định cuối | Minh chứng |
| --- | --- | --- | --- |
| 01. Xác định phần cần làm trước khi tích hợp AI | Phân tích sáu nhóm chức năng, mô tả hành trình từ tiếp nhận đến xác nhận lượt khám và phân biệt phần có thể trình diễn với phần mở rộng. | Chọn nhóm 1, 2 và 6 làm nền tảng của MVP. Giữ bốn mô-đun ở mức mô phỏng để minh họa quy trình và chuẩn bị bàn giao cho nhóm AI. | [SRS, mục 1.2](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/SRS.md#12-phạm-vi-bản-hiện-tại) |
| 02. Rà các trường của biểu mẫu suy tim | Đối chiếu từ điển dữ liệu, quy trình khám và tệp mẫu. Đề xuất nhóm thông tin hành chính, sinh hiệu, khám lâm sàng, kết quả xét nghiệm, thuốc và dị ứng. | Đề nghị bổ sung nhiệt độ, chưa mở rộng sang ngày vào và ra viện. Yêu cầu nêu căn cứ trước khi đưa thang đánh giá lão khoa vào biểu mẫu. | [Nhóm dữ liệu trong SRS](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/SRS.md#51-nhóm-dữ-liệu) |
| 03. Xác định thời điểm nhập và điều kiện bắt buộc | So sánh hai cách nhập dữ liệu. Phân tích trường hợp bỏ trống, chọn “Chưa rõ” hoặc ghi nhận giá trị 0. | Chọn nhập trực tiếp khi khám. Dùng tệp mẫu để đối chiếu trường. Yêu cầu kiểm tra giá trị 0 từ tệp trước khi sử dụng và xác định trường bắt buộc theo từng thao tác. | [SRS, mục 5.2](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/SRS.md#52-trạng-thái-thiếu-và-tính-bắt-buộc) |
| 04. Đồng bộ tài liệu yêu cầu | Soạn và rà Use Case, User Story, INVEST và BDD. Đối chiếu vai trò, điều kiện và kết quả mong đợi với SRS. | Dùng bộ sơ đồ của nhóm làm căn cứ. Product Owner đã sửa mô tả Use Case cho khớp với sơ đồ và vai trò, rồi chốt nội dung. | [Use Case](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/use-case.md) · [User Story, INVEST và BDD](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/user-stories.md) |
| 05. Truy vết yêu cầu đến phần triển khai | Lập ma trận RTM và nối các mã yêu cầu với đặc tả, bảng dữ liệu và API tương ứng. | Chốt chuỗi truy vết từ mã yêu cầu qua User Story, Use Case, cơ sở dữ liệu đến API. Một ví dụ là FR54 về dữ liệu nhập tay. | [ma trận RTM](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/RTM.md) · [FR54 về dữ liệu nhập tay](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/RTM.md#fr54) |

#### B. Thiết kế và rà soát sản phẩm

| Đầu việc và yêu cầu đã gửi | AI đã tạo hoặc sửa phần nào? | Phần tự làm, cách kiểm tra và quyết định cuối | Minh chứng |
| --- | --- | --- | --- |
| 06. Thiết kế cơ sở dữ liệu | Hỗ trợ xây dựng ERD, từ điển dữ liệu, phân tích chuẩn hóa và soạn SQL. Rà quan hệ giữa bệnh nhân, lượt khám, phiên bản biểu mẫu và dữ liệu lặp. | Yêu cầu một mã hồ sơ gắn với một người, mỗi lượt giữ đúng phiên bản mẫu và cho phép nhiều thuốc hoặc kết quả xét nghiệm. | [Thiết kế dữ liệu](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/thiet-ke-du-lieu.md) · [SQL khởi tạo](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/src/database/init.sql) |
| 07. Đối chiếu kiến trúc, luồng xử lý và API | Hỗ trợ soạn sơ đồ, mô tả trình tự thao tác và đặc tả API phục vụ các luồng khám và quản trị. | Yêu cầu đối chiếu với thiết kế dữ liệu, ưu tiên quy trình nghiệp vụ đã chọn và điều chỉnh sơ đồ để người đọc báo cáo theo dõi được đường nối. | [Kiến trúc](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/architecture/architecture.md) · [Luồng xử lý](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/thiet-ke-UML.md) · [OpenAPI](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/src/api/openapi.yaml) |
| 08. Rà giao diện theo vai trò | Phân tích thao tác từ đăng nhập đến mở hồ sơ và chỉnh biểu mẫu. Tổng hợp nhận xét của người dùng và đề xuất theo từng vị trí trên màn hình. | Tự ghi nhận tình trạng không cuộn được trong màn hình chỉnh biểu mẫu của bản demo cũ. Đề nghị dùng một trang đăng nhập chung và hiển thị thông tin bệnh nhân trước danh sách lượt khám. | [Yêu cầu giao diện](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/SRS.md#31-giao-diện-người-dùng) |
| 09. Làm rõ quyền xử lý một lượt khám | Phân tích tình huống nhiều bác sĩ dùng chung hệ thống, quyền xem hồ sơ và trách nhiệm khi nhận lượt. | Đặt vấn đề về việc bác sĩ có thể truy cập hồ sơ ngoài phạm vi phụ trách. Yêu cầu so sánh phương án của lập trình viên với nhu cầu bàn giao và phối hợp. | [Yêu cầu nhận lượt FR49](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/RTM.md#fr49) |

#### C. Kiểm thử và chuẩn bị bài nộp

| Đầu việc và yêu cầu đã gửi | AI đã tạo hoặc sửa phần nào? | Phần tự làm, cách kiểm tra và quyết định cuối | Minh chứng |
| --- | --- | --- | --- |
| 10. Kiểm tra bản nộp ngày 08/12/2026 | Viết các ca kiểm tra bổ sung, chạy bộ thử trên môi trường riêng, tổng hợp kết quả và độ bao phủ. Ghi nhận lỗi CORS ở ca INT01. | Yêu cầu kiểm tra lại kết quả và tách rõ lỗi còn mở khỏi ca đã đạt. | [Test Report v1](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Test-Report-v1.md) · [Mã kiểm tra](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/evidence/verify_reports.py) |
| 11. Rà bảo mật và đánh giá mô phỏng | Chạy Bandit, pip-audit và các ca kiểm tra bổ sung. Đối chiếu đầu ra của bốn mô-đun với quy tắc đang triển khai, ghi lại điều kiện và giới hạn của phép đo. | Giới hạn đợt bàn giao ở ba báo cáo và bằng chứng. Giữ rõ phạm vi mô phỏng trong phần đánh giá chuyên môn. | [Bảo mật](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Bao-cao-bao-mat.md) · [Đánh giá AI](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Danh-gia-AI.md) |
| 12. Chuẩn bị báo cáo, slide và bài nộp GitHub | So sánh cấu trúc báo cáo, biên tập nội dung, rà liên kết, đề xuất bố cục slide, hỗ trợ đóng gói và soạn hướng dẫn chạy. | Chọn sườn báo cáo, yêu cầu giữ mẫu trình chiếu của trường và dành vị trí để nhóm tự chèn sơ đồ cùng các liên kết demo. | [README và hướng dẫn chạy](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/README.md) · [Thư mục báo cáo](https://github.com/tnhh175/ktpmud-project/tree/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report) |

### 2.2. Scrum Master và backend

**Công cụ đã dùng:** Codex (OpenAI). Mô hình/phiên bản cụ thể không được ghi nhận.

**Thời điểm sử dụng:** Tháng 11/2026 cho các đầu việc dưới đây, theo thời điểm Product Owner ghi nhận khi duyệt đầu ra.

**Cách xử lý đầu ra:** Thành viên Backend chỉnh các đầu ra do Codex hỗ trợ trước khi nhóm chốt. Nhóm sử dụng bản đã chỉnh.

**Trách nhiệm:** Thành viên Backend thực hiện và phụ trách phần kỹ thuật, kiểm thử trong mục này. Product Owner rà soát và duyệt bản cuối trước khi nộp.

| Đầu việc và yêu cầu đã gửi | AI đã tạo hoặc sửa phần nào? | Phần tự làm, cách kiểm tra và quyết định cuối | Minh chứng |
| --- | --- | --- | --- |
| 01. Thống nhất dữ liệu đầu vào cho bốn mô-đun mô phỏng | Codex đối chiếu tên trường với bộ dữ liệu mẫu, viết đặc tả và lược đồ JSON để kiểm tra dữ liệu. | Tôi yêu cầu viết đặc tả trước khi tạo lược đồ và giữ đúng tên trường mà nhóm đã dùng trong các ca thử. Codex kiểm tra lại với cả mẫu hợp lệ và mẫu sai. | [Danh sách trường][fields] · [Mã xuất dữ liệu][export] |
| 02. Sửa quyền xem hồ sơ vừa tạo | Codex sửa API tìm kiếm và xem chi tiết hồ sơ, rồi viết ca thử với hai tài khoản bác sĩ. | Tôi yêu cầu cho bác sĩ mở lại hồ sơ mình vừa tạo khi chưa có lượt khám. Ở ca PY12, bác sĩ thứ hai không tìm thấy hồ sơ. Sau khi nhân viên y tế tạo lượt, người tạo hồ sơ cũng phải nhận lượt mới được xem. | [Ca thử hai bác sĩ][doctors] · [Kết quả PY12][py12] |
| 03. Giới hạn quyền hủy lưu trữ khi chọn nhiều hồ sơ | Codex sửa API để kiểm tra người đã lưu trữ từng hồ sơ và sửa giao diện để ngăn chọn nhầm hồ sơ của bác sĩ khác. | Tôi đặt quy tắc bác sĩ chỉ được hủy lưu trữ hồ sơ do chính mình lưu trữ. Codex thử nút "Chọn tất cả" trên máy local và xác nhận các hồ sơ còn lại không bị chọn. | [Quy tắc trong OpenAPI][rule] · [Xử lý từng hồ sơ][archive] |
| 04. Kiểm tra lượt khám cũ sau khi phát hành biểu mẫu mới | Codex cập nhật ca kiểm thử tạo lượt khám trước và sau khi phát hành mẫu v2.2. | Tôi chọn v2.1 làm mẫu mặc định cho bản cài mới. Ca PY18 kiểm tra mã phiên bản của từng lượt. Lượt cũ vẫn dùng v2.1, lượt tạo sau khi phát hành dùng v2.2. | [Ca thử phiên bản][versions] · [Kết quả PY18][py18] |
| 05. Chuẩn bị bản nộp của nhóm 27 | Codex rà thư mục bài nộp, gộp các bước khởi tạo PostgreSQL vào `init.sql` và hỗ trợ mở PR lên kho của lớp. | Tôi chọn bản báo cáo cuối, yêu cầu bỏ các báo cáo tuần cũ và giới hạn thay đổi trong thư mục nhóm 27. Khi dọn mã SQL, tôi yêu cầu giữ nguyên dữ liệu demo trên Railway. | [Tệp khởi tạo][init] · [PR #90][pr90] |

**Một tình huống cần tự quyết định**

Sau khi gộp các tệp SQL cho bản nộp, tôi thấy trang quản trị trên bản demo vẫn báo thiếu bản cập nhật 013 khi tạo tài khoản. Tệp `init.sql` đã có bảng phân quyền và bảng lưu mật khẩu tạm, nhưng cơ sở dữ liệu đang chạy trên Railway chưa có hai bảng này.

Tôi yêu cầu Codex tái hiện lỗi trên PostgreSQL riêng trước khi cập nhật bản demo. Khi xác định đúng cơ sở dữ liệu cần sửa, tôi mới cho Codex chạy bản cập nhật 013. Lúc thử lại, API vẫn trả HTTP 503, lần này do thiếu khóa mã hóa mật khẩu tạm. Sau khi bổ sung cấu hình, Codex kiểm tra lại bằng tài khoản giả lập. Theo ghi nhận của thành viên khi thử lại trên Railway, API tạo tài khoản trả HTTP 201 và API phân quyền trả về 29 quyền cho 3 vai trò. Nhật ký này chưa đính kèm log của lần thử đó.

Tài liệu đối chiếu cấu hình gồm [hai bảng liên quan][tables] và [hướng dẫn thiết lập khóa mã hóa][key]. Các liên kết này không xác nhận kết quả chạy trên Railway.

[fields]: https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/src/src/mvp/hf_registry.py
[export]: https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/src/src/mvp/hf_ai.py
[doctors]: https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/src/tests/test_mvp_e2e.py#L259-L282
[py12]: https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Test-Report-v1.md?plain=1#L63
[rule]: https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/src/api/openapi.yaml#L436
[archive]: https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/src/src/mvp/admin.py#L2761-L2766
[versions]: https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/src/tests/test_mvp_e2e.py#L647-L654
[py18]: https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Test-Report-v1.md?plain=1#L69
[init]: https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/src/database/init.sql#L1-L3
[pr90]: https://github.com/fossbk-spec/ktpmud-project/pull/90
[tables]: https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/src/database/init.sql#L1141-L1165
[key]: https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/README.md?plain=1#L39

### 2.3. Frontend và QA

**Công cụ đã dùng:** Codex (OpenAI). Mô hình/phiên bản cụ thể không được ghi nhận.

**Thời điểm sử dụng:** Tháng 11/2026 cho các đầu việc dưới đây. Thời điểm này là lúc dùng Codex, không phải ngày chạy bộ kiểm thử được dẫn làm minh chứng.

**Cách xử lý đầu ra:** Thành viên Frontend/QA đã chỉnh đầu ra của Codex ở đầu việc 01 (tài liệu kiểm thử) và 03 (kịch bản kiểm thử đầu cuối). Đầu ra ở đầu việc 02 (phân tích lỗi) và 04 (kiểm thử giá trị biên) không được chỉnh lại.

**Trách nhiệm:** Thành viên Frontend/QA phụ trách phần công việc và rà soát đầu ra trong mục này. Product Owner duyệt bản cuối trước khi nộp.

| Đầu việc và yêu cầu đã gửi | AI đã tạo hoặc sửa phần nào? | Phần tự làm, cách kiểm tra và quyết định cuối | Minh chứng |
| --- | --- | --- | --- |
| 01. Xây dựng tài liệu kiểm thử | Tổng hợp kết quả kiểm thử chức năng, bảo mật và các mô-đun AI. Hỗ trợ trình bày báo cáo, thống kê tỷ lệ kiểm thử thành công và độ bao phủ mã nguồn. | Yêu cầu sử dụng số liệu từ kết quả kiểm thử thực tế, không tự tạo số liệu. Rà soát và chỉnh sửa nội dung trước khi đưa vào báo cáo. | [Báo cáo kiểm thử](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Test-Report-v1.md) · [Báo cáo bảo mật](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Bao-cao-bao-mat.md) |
| 02. Phân tích và báo cáo lỗi | Phân tích các lỗi phát hiện trong quá trình kiểm thử, xác định nguyên nhân, mức độ ảnh hưởng và đề xuất hướng khắc phục. | Yêu cầu đối chiếu lỗi với mã nguồn và kết quả kiểm thử, phân biệt lỗi đã xác nhận với rủi ro tiềm ẩn. Ghi nhận lỗi CORS liên quan đến header `Idempotency-Key`. | [Báo cáo kiểm thử](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Test-Report-v1.md) |
| 03. Kiểm thử đầu cuối | Đề xuất các kịch bản kiểm thử từ đăng nhập, phân quyền, quản lý hồ sơ bệnh nhân, tạo lượt khám đến xác nhận lượt khám và hiển thị kết quả. | Lựa chọn các kịch bản phù hợp với phạm vi MVP, yêu cầu xác định điều kiện đầu vào, các bước thực hiện và kết quả mong đợi. Đối chiếu với luồng nghiệp vụ của hệ thống. | [Báo cáo kiểm thử](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Test-Report-v1.md) · [SRS](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/SRS.md) |
| 04. Kiểm thử giá trị biên | Phân tích các trường hợp biên của dữ liệu đầu vào, bao gồm giá trị 0, dữ liệu thiếu, dữ liệu không hợp lệ và các giá trị tại ngưỡng xử lý của mô-đun AI. | Yêu cầu phân biệt giá trị 0 với dữ liệu chưa được cung cấp, kiểm tra kết quả tại các ngưỡng xử lý và không tự đặt ngưỡng y khoa ngoài quy tắc của dự án. | [Đánh giá AI](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Danh-gia-AI.md) · [Script kiểm thử](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/evidence/verify_reports.py) |

**Một tình huống cần tự quyết định**

Khi chọn dữ liệu để kiểm thử giá trị biên, tôi tách trường hợp người dùng nhập 0 khỏi trường hợp bỏ trống. Với các mô-đun AI, tôi chỉ dùng ngưỡng đã quy định trong dự án để xác định kết quả mong đợi.

## 3. Hai quyết định tiêu biểu

### 3.1. Bác sĩ có cần chờ tệp từ HIS mới bắt đầu nhập liệu?

Phương án ban đầu là nạp tệp, điền trước các giá trị có sẵn rồi để bác sĩ nhập phần còn thiếu. Khi xem lại trình tự khám, người phụ trách phân tích yêu cầu đặt ra tình huống tệp chỉ có sau khi kết thúc lượt. Nếu buộc tải tệp trước, bác sĩ sẽ phải chờ trong lúc cần ghi nhận thông tin.

Sau khi so sánh hai luồng với Codex, nhóm chọn cho phép nhập trực tiếp. Tệp mẫu giúp rà tên trường, kiểu dữ liệu và đơn vị. Chức năng nhập tệp được xếp vào giai đoạn mở rộng trong [SRS, mục 3.2](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/docs/SRS.md#32-giao-diện-dữ-liệu-và-nhập-file).

### 3.2. Có nên biến mọi giá trị 0 thành dữ liệu thiếu?

Khi rà dữ liệu nguồn, người phụ trách đề nghị bác sĩ kiểm tra lại các số 0. Nếu áp dụng quy tắc này cho mọi trường hợp, hệ thống có thể bỏ mất một giá trị hợp lệ đã được người nhập xác nhận.

Nhóm phân biệt nguồn và trạng thái câu trả lời. Giá trị 0 từ tệp đối chiếu cần được rà lại. Giá trị 0 do người dùng xác nhận được giữ nếu quy tắc của trường cho phép. “Chưa điền” và “Chưa rõ” được lưu với ý nghĩa riêng. [Ca PY14](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#31-danh-sách-pytest-đã-chạy) kiểm tra các trạng thái khi nhập trực tiếp. Ca này không kiểm tra nhập tệp tự động.

### 3.3. Ba giới hạn của đầu ra AI và cách nhóm kiểm soát

| Trường hợp | Giới hạn phát hiện khi rà | Điều chỉnh và kiểm chứng thực tế |
| --- | --- | --- |
| Đồng bộ Use Case (mục 2.1, đầu việc 04) | Nội dung đặc tả do AI hỗ trợ chưa tự đảm bảo thống nhất với sơ đồ và quyền nghiệp vụ mà nhóm đã chốt. | Product Owner đối chiếu bộ sơ đồ, điều chỉnh mô tả và vai trò; giữ [Use Case](docs/use-case.md), [Story/BDD](docs/user-stories.md) và [RTM](docs/RTM.md) làm căn cứ. |
| Phụ thuộc tệp HIS (mục 3.1) | Phương án nạp tệp trước không phù hợp tình huống tệp chỉ có sau khi kết thúc lượt. AI không thể tự xác nhận trình tự nghiệp vụ thực tế. | Sau khi đối chiếu hai phương án, nhóm đặt nhập trực tiếp làm luồng chính, chuyển nhập tệp sang phạm vi mở rộng; ghi tại [SRS, mục 3.2](docs/SRS.md#32-giao-diện-dữ-liệu-và-nhập-file). |
| Giá trị 0 và dữ liệu thiếu (mục 3.2) | Quy tắc biến mọi giá trị 0 thành dữ liệu thiếu có thể loại mất số 0 hợp lệ. AI không được tự quyết định ý nghĩa dữ liệu y khoa. | Nhóm tách nguồn dữ liệu và ba trạng thái Chưa điền/Chưa rõ/giá trị có thật. [PY14](report/Test-Report-v1.md#31-danh-sách-pytest-đã-chạy) đã đạt ngày 08/12/2026 trên `7581fef` trong phạm vi nhập trực tiếp; chưa chứng minh nhập tệp. |

Ba ví dụ trên được rút ra từ nhật ký hiện có; không quy kết mọi phương án ban đầu là lỗi do AI tạo. Các bộ kiểm thử kỹ thuật không xác nhận độ chính xác y khoa và không thay thế thẩm định của chuyên gia.

## 4. Kiểm chứng và bảo vệ dữ liệu

- **Phân công kiểm tra.** Thành viên phụ trách phân tích yêu cầu cung cấp tài liệu, phản biện phương án và chọn phạm vi. Codex chạy các bộ kiểm thử và tổng hợp số liệu. Nhật ký chưa ghi nhận việc từng thành viên tự chạy lại tất cả các ca.
- **Kết quả có thể kiểm tra lại.** Đợt ngày 08/12/2026 có 66/67 ca đạt. Trong ca INT01, API trả HTTP 400 ở bước kiểm tra CORS khi giao diện chạy khác cổng và yêu cầu gửi thêm tiêu đề `Idempotency-Key`. Tổng số ca đạt đã bao gồm 34/34 ca kiểm tra luật mô phỏng. Kết quả này chưa cho biết độ chính xác lâm sàng.
- **Nguồn dữ liệu.** Tệp mẫu từ bệnh viện được dùng để đối chiếu cấu trúc trường trong quá trình phân tích. Bộ kiểm thử ngày 08/12 dùng dữ liệu mô phỏng. Nhật ký chỉ dẫn tới tài liệu dự án và kết quả kỹ thuật, không đính kèm tệp bệnh viện, thông tin đăng nhập hoặc nội dung trao đổi riêng tư.
- **Giới hạn.** Các tài liệu liên kết là sản phẩm chung của nhóm. Vai trò phụ trách một đầu việc không đồng nghĩa với việc cá nhân đó tự viết toàn bộ mã hoặc xác nhận chuyên môn cho bốn mô-đun.

## 5. Minh chứng và tài liệu tham chiếu

- [Bài nộp của nhóm N27 tại PR số 90](https://github.com/fossbk-spec/ktpmud-project/pull/90)
- [Phiên bản tài liệu được dùng để đối chiếu, commit 395da45](https://github.com/tnhh175/ktpmud-project/tree/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/)
- [Kết quả kiểm thử ngày 08/12/2026](https://github.com/tnhh175/ktpmud-project/blob/395da457b9dd649295f46c82a7f6778621cb6062/submissions/suy_tim_173820_n27/report/evidence/ket-qua-kiem-thu-2026-12-08.json)
- [Hướng dẫn nộp đồ án của học phần, mục 4.1](https://fossbk-spec.github.io/ktpmud-book/nop_bai)

## 6. Bổ sung hồ sơ ngày 29/12/2026

- Công cụ: ChatGPT/Codex, sáu luồng GPT-6.2 Astra Ultra đối chiếu báo cáo, yêu cầu của giảng viên, mã nguồn và minh chứng có sẵn; các luồng hỗ trợ sửa tài liệu, tạo file sơ đồ Draw.io, cập nhật cách chạy/test và rà bảo mật.
- Kiểm chứng: đối chiếu trực tiếp commit, file gốc và báo cáo lịch sử; kiểm cấu trúc sơ đồ, kết quả thử local bằng dữ liệu giả, 20 ca pytest trên PostgreSQL cách ly. Xem [minh chứng ngày 29/12](report/kiem-chung-bo-sung-2026-12-29.md). Không coi tiếng máy/CI kiểm cấu trúc là bằng chứng ứng dụng hoàn thiện; không tính lại số liệu 66/67 lịch sử.
- Giới hạn: các luồng không có Docker trên máy rà, chưa xác minh bản Teams, không thẩm định lâm sàng, không tự giải quyết dữ liệu cá nhân còn trong nhánh chính/lịch sử repo lớp. Nhóm cần đối chiếu và xác nhận những phần còn chờ trước khi chốt nộp; chưa ghi nhận người dùng/giảng viên đã duyệt bản bổ sung.

## 7. Đối chiếu tiêu chí Xuất sắc với commit và kết quả kiểm chứng

Xem [phụ lục đối chiếu AI và minh chứng](docs/xuat-sac/ai-evidence.md): các điều chỉnh ghi nhận trong trao đổi ngày 19/10 (tiêu chí nghiệm thu), 23/10 (phân biệt Excel/HIS với capture web), 19/11 (nhập trực tiếp, đối chiếu Excel), cách xử lý số 0, và đợt kỹ thuật 29/12. [PR nội bộ #8](https://github.com/tnhh175/ktpmud-project/pull/8) xác nhận nhật ký theo thành viên đã đi qua quy trình PR. Phép kiểm tĩnh 87/87 ô quyền, 20/20 pytest local trước đó và 23/23 pytest local sau bổ sung đặc tả là các phép kiểm khác nhau; không cộng mẫu số, không xác nhận độ đúng lâm sàng. Git chứng minh file/mốc thay đổi, không tự chứng minh tác giả AI hoặc mọi người đã duyệt; chỉ nêu điều có nhật ký/kiểm chứng.


## 8. Bổ sung kiểm thử, vận hành và cải tiến từ góp ý (29/12/2026)

Nhóm sử dụng ChatGPT/Codex hỗ trợ rà mã, bổ sung test có giá trị, đo coverage và quan trắc local, chuẩn hóa hồ sơ; người phụ trách nhóm chọn hai cải tiến số 1, 4 từ góp ý đã ghi. Các số liệu và test được thực thi trên dữ liệu synthetic, không sửa quy tắc lâm sàng; xem [kiểm thử/coverage](docs/xuat-sac/test-coverage.md), [quan trắc](docs/xuat-sac/observability.md), [phản hồi](docs/xuat-sac/user-feedback.md). Sáu lượt rà phát hiện tình huống refresh gây render thừa, kết quả refresh thủ công có thể bị bỏ, cache giữa phiên; đã kiểm chứng lại sau sửa. Không coi AI là người xác nhận chuyên môn hoặc giả lập khảo sát. N_form=0, năm ý định tính không phải N=5 phiếu.
