# Phản biện Bài kiểm tra 3 – HFCARE, nhóm 173820_n27

Bản nộp chính thức: [PR #90](https://github.com/fossbk-spec/ktpmud-project/pull/90), case study CS-2. Mốc bản nộp trước cập nhật phản biện: [`531cd38`](https://github.com/tnhh175/ktpmud-project/commit/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0).

## 1. Vị trí tệp và nội dung khai báo sử dụng AI

Nhóm chuyển tệp từ [`report/AI_USAGE.md` ở mốc đã nộp](https://github.com/tnhh175/ktpmud-project/blob/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0/submissions/suy_tim_173820_n27/report/AI_USAGE.md) về [`AI_USAGE.md` ở gốc thư mục nộp của nhóm](AI_USAGE.md), ngang `README.md`, và cập nhật hai liên kết trong [`README.md`](README.md). Nội dung bản khai được giữ nguyên.

Cả ba thành viên đã đối chiếu và xác nhận phần khai báo của mình khớp với việc sử dụng AI thực tế. Minh chứng: [các mục 2.1–2.3 của nhật ký](AI_USAGE.md#2-nhật-ký-theo-thành-viên) ghi công cụ, đầu việc, cách xử lý đầu ra và dẫn tới các tài liệu hoặc ca kiểm thử liên quan. Nhật ký dùng AI để thực hiện đồ án được trình bày riêng với [đánh giá các mô-đun mô phỏng trong sản phẩm](report/Danh-gia-AI.md).

## 2. Góp ý sau demo: cách tổng hợp, cỡ mẫu và giới hạn

Trong buổi demo ngày 05/12/2026, thành viên `173820_n27_tv2` trực tiếp ghi lại góp ý bằng lời. Thành viên này đã xác nhận cách ghi nhận. Nhóm bỏ thông tin nhận dạng, tóm tắt thành **5 ý** và đối chiếu với các cải tiến đề xuất. Minh chứng: [Báo cáo sản phẩm, Phụ lục A, Bảng A.1](<report/B%C3%A1o%20c%C3%A1o%20s%E1%BA%A3n%20ph%E1%BA%A9m.docx>) và [README, mục Cải tiến từ phản hồi người dùng](README.md#cải-tiến-từ-phản-hồi-người-dùng).

Buổi demo có **5 người tham dự** (3 đại diện bệnh viện và 2 đại diện phòng nghiên cứu). Đây là số người tham dự, không phải số người trả lời khảo sát. **Tại thời điểm tổng hợp, biểu mẫu có 0 phản hồi (N = 0)** theo xác nhận của nhóm; số ý góp ý bằng lời không dùng để suy ra số người góp ý riêng biệt.

Các ý trong Phụ lục A là bản tóm tắt định tính của nhóm, không phải trích dẫn nguyên văn hay kết quả dùng thử có đo lường. Nhóm không tính tỷ lệ hài lòng, không suy rộng kết quả và không coi các đề xuất là đã triển khai hoặc nghiệm thu. Trạng thái của từng đề xuất được ghi trong [bảng cải tiến ở README](README.md#cải-tiến-từ-phản-hồi-người-dùng).

**Bổ sung ngày 29/12/2026:** giữ nguyên số liệu và phương pháp buổi demo 05/12. Từ góp ý số 1 và 4, nhóm cập nhật giao diện tạo lượt khám và chu kỳ hàng chờ; kiểm thử nội bộ với dữ liệu giả tại [commit 8f0daa8](https://github.com/tnhh175/ktpmud-project/commit/8f0daa85bed8eb3212dac14009bfa78cb3dc9f59), xem [bằng chứng và phạm vi](docs/xuat-sac/user-feedback.md). Không có đợt khảo sát lại; ba ý còn lại là đề xuất.

## 3. Bản nộp chính thức và quan hệ với PR #39

Nhóm xác nhận [PR #90](https://github.com/fossbk-spec/ktpmud-project/pull/90) là bản nộp chính thức của **Bài kiểm tra 3** cho HFCARE CS-2; [`submission.json`](submission.json) ghi đúng case study và mã nhóm. [PR #39](https://github.com/fossbk-spec/ktpmud-project/pull/39) là hồ sơ PC-2 May Day Sprint riêng, với [`source-ref.json`](https://github.com/Huy-duc-1211/ktpmud-project/blob/31e0c0c7374373091e825df13179854bdcedd771/submissions/may_day_sprint_173820_n27/source-ref.json) trỏ đến một kho mã và commit phát hành khác.

Nhóm xác nhận không đưa mã nguồn, tài liệu, mẫu hoặc kết quả kiểm thử từ PR #39 vào bản HFCARE nộp trên PR #90. Hai tệp định danh trên minh chứng hai hồ sơ riêng; việc không tái sử dụng là xác nhận của nhóm.
