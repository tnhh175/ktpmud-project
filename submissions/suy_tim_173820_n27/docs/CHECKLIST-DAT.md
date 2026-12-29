# Checklist tự kiểm mức Đạt – HFCARE (173820_N27)

Hạn 23:59 05/01/2027 · Ngày tự kiểm 29/12/2026 · Mốc chấm cũ `531cd38` · Mốc trước bổ sung `f81b338`. Bản bổ sung được xác định theo SHA đã checkout (`git rev-parse HEAD`). Chỉ đánh dấu Đạt sau khi đã thử/đối chiếu đúng phiên bản.

| Hạng mục | Trạng thái / việc cần xác nhận |
| --- | --- |
| 1. Đủ 5 loại tài liệu, đúng tên/định dạng; poster A4 | Có các loại tệp trong bộ Drive cũ; poster đã kiểm đúng A4. Kiểm lại tệp đã sửa ở bản bổ sung trước khi nộp. |
| 2. Cùng phiên bản Teams và Drive | **Chờ xác minh:** đối chiếu từng tệp hai nơi; không đánh dấu đạt nếu chưa mở/đối chiếu bản Teams. |
| 3. File GitHub và BKT | Có PR #90, #39, phản biện 3 câu, AI_USAGE, mã thành viên hợp lệ ở `f81b338`; có bản tổng hợp minh chứng BKT1 ẩn danh mới. BKT3 đủ 10 câu. |
| 4. Secret và dữ liệu nhận dạng | **Chưa đạt:** bản tiến độ cũ và metadata nhóm trên main repo lớp còn thông tin định danh; cần phối hợp quản trị repo xử lý. Nhóm xác nhận Railway và thông tin truy cập demo cũ đã hết hiệu lực. Mật khẩu local sinh riêng; không tái sử dụng. Mục này vẫn chưa đạt do dữ liệu nhận dạng trên repo/lịch sử. Không ghi giá trị bí mật. |
| 5. Draw.io | **Đạt:** đã kiểm mở không đăng nhập 29/12; 29 tab đánh số/đặt tên, liên kết tại README và tài liệu tham khảo report. |
| 6. Demo/README | Railway và thông tin truy cập cũ đã hết hiệu lực; demo local/Docker, video dự phòng. Đã chạy local cách ly, HTTP 200, health healthy; wrapper Docker cần thử trên máy có Docker Desktop. |
| 7. Ba tài khoản demo | Đã xác minh local cả Admin/Bác sĩ/NVYT, seed lượt giả, chạy lại không trùng và giữ tiến trình. Mật khẩu riêng sinh tự động, xem terminal sau bootstrap. Chưa thử wrapper Docker. |
| 8. Lệnh test, truy vết | Có RTM cập nhật minh chứng lịch sử và bảng trong report; đã chạy pytest local 20/20 (29/12); wrapper Docker chưa chạy. Xem minh chứng mới. |
| 9. Ảnh/số liệu thống nhất | 66/67 ngày 08/12, N=0 và 5 ý góp ý khớp bộ cũ. Kiểm nguồn ảnh chức năng và phiên bản; không coi số cũ là retest. |
| 10. Giới hạn/lỗi/AI usage | Có nội dung bổ sung; giữ đúng kết quả thật, còn lỗi nào ghi ảnh hưởng/cách tránh; ba ví dụ AI dựa trên tài liệu hiện có. |

**Minh chứng:** [PR #90](https://github.com/fossbk-spec/ktpmud-project/pull/90) · [README](../README.md) · [RTM](RTM.md) · [Test Report 08/12](../report/Test-Report-v1.md) · [Kiểm chứng 29/12](../report/kiem-chung-bo-sung-2026-12-29.md) · [AI_USAGE](../AI_USAGE.md) · [PHAN_BIEN](../PHAN_BIEN.md) · [BKT1 tổng hợp](BKT1-minh-chung.md).

**Xác nhận cuối:** Chưa thay thế việc thành viên mở thử tài liệu, đăng nhập ba vai trò, thử link và đồng bộ Teams/Drive. Không khẳng định hoàn thành mục nào đang chờ.
