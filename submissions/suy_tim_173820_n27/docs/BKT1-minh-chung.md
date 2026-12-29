# Đối chiếu Bài kiểm tra 1 – HFCARE, nhóm 173820_n27

Bản tổng hợp bổ sung để truy vết năm yêu cầu của BKT1 đến minh chứng công khai. Không phải bản sao phiếu Word đã nộp; phiếu gốc được lưu riêng trong hồ sơ môn học. BKT1 thuộc đề tài HFCARE, **không** phải Checkpoint của Track A (BKT2). Các tài liệu dẫn dưới là bản đối chiếu hiện có tại PR #90, không mặc nhiên là phiên bản đã có ở thời điểm BKT1.

| Câu | Yêu cầu | Minh chứng và đối chiếu |
| --- | --- | --- |
| 1 | Chọn đề tài và xác định bài toán; mục tiêu, phân biệt Customer và End-user. | HFCARE lấy hồ sơ và lượt khám suy tim làm trung tâm. Đơn vị/bên chuyên môn là bên đặt yêu cầu nghiệp vụ; NVYT, bác sĩ, quản trị viên là các vai trò sử dụng cuối. Không khẳng định đã triển khai cho khách hàng thật. [SRS, mục 1–2](SRS.md). |
| 2 | Khảo sát hiện trạng và phân tích giải pháp: khó khăn, hạn chế giải pháp hiện có, cơ sở đề xuất. | Bối cảnh tiếp nhận, hàng chờ, xác nhận, phiên bản biểu mẫu và dữ liệu nhập tay; tách nhập tệp/HIS sang phạm vi mở rộng. [SRS, mục 2–3](SRS.md), [AI_USAGE, mục 3.1](../AI_USAGE.md#31-bác-sĩ-có-cần-chờ-tệp-từ-his-mới-bắt-đầu-nhập-liệu). |
| 3 | Đề xuất giải pháp, ranh giới hệ thống và C4 mức C1/C2; tích hợp hệ thống bên ngoài. | Ba vai trò, web SPA, API FastAPI, PostgreSQL và luật M1–M4 mô phỏng cùng backend. HIS/LIS/PACS trực tiếp ngoài MVP. [Kiến trúc C1/C2](architecture/architecture.md), [SRS](SRS.md). |
| 4 | Thu thập/phân tích, phân loại FR/NFR. | SRS có danh mục chức năng và phi chức năng; RTM liên kết mã, thiết kế, API, ca thử, cùng giới hạn và trạng thái. [SRS](SRS.md), [RTM FR/NFR](RTM.md#rtm-fr), [NFR](RTM.md#rtm-nfr). |
| 5 | Biểu đồ phân cấp chức năng (BPC) và Use Case tổng thể. | Sáu nhóm chức năng tại [SRS §2.2](SRS.md), [danh mục Use Case theo nhóm/vai trò](use-case.md), [tệp sơ đồ nguồn](diagrams/HFCARE_N27.drawio). Đối chiếu sơ đồ với bản nộp mới, không dùng hình mở rộng để khẳng định đã triển khai. |

- Bản nộp HFCARE: [PR #90](https://github.com/fossbk-spec/ktpmud-project/pull/90), mốc chấm đã ghi trước bổ sung: [`531cd38`](https://github.com/tnhh175/ktpmud-project/commit/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0).
- BKT2 Track A riêng: [PR #39](https://github.com/fossbk-spec/ktpmud-project/pull/39). Không dùng PR #39 thay minh chứng BKT1.
- Đối chiếu này không bổ sung số liệu khảo sát/kiểm thử chưa được thực hiện hoặc dữ liệu nhận dạng cá nhân. Phiếu gốc BKT1 trong hồ sơ Teams/Drive giữ nguyên.
