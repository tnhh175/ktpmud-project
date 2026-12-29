# Đối chiếu sơ đồ Draw.io – HFCARE N27

Bản [HFCARE_N27.drawio](HFCARE_N27.drawio) ngày 29/12/2026 dùng bản nguồn nhóm đã tự chỉnh làm nền. Rà toàn bộ 29 tab: 28 hình trong report và một sơ đồ trạng thái bổ sung. Giữ nguyên 15 tab đúng, sửa 14 tab có sai lệch nội dung, đường nối hoặc bố cục. Không thay đổi mã nguồn, DDL hoặc mốc kiểm thử. Từng node/edge vẫn có thể chỉnh sửa. So sánh hình và cấu trúc XML; không khẳng định giống từng pixel giữa hai phần mềm.

| Tab | Hình | Đối chiếu / chỉnh sửa |
|---|---|---|
| 01 | 3.1.a | Bổ sung chú giải Cấp cứu và hai mũi tên tiếp diễn; giữ waypoint nhóm đã chỉnh. |
| 02 | 3.1.b | Đồng bộ vị trí khối, hướng và đường mũi tên theo ảnh. |
| 03 | 3.2 | Đồng bộ luồng ba vai trò; tách quản trị độc lập khỏi luồng khám, sửa đồng bộ ảnh báo cáo. |
| 04 | 3.3 | Gắn đầu nối chức năng 6.5, giữ các nhãn và bố cục nhóm. |
| 05 | 3.4 | Sửa chiều/nhãn luồng quản trị DFD; sửa đồng bộ ảnh báo cáo. |
| 06 | 3.5 | Giữ nguyên. |
| 07 | 3.6 | Khớp actor và use case trong report, khôi phục liên kết bị thiếu; không thêm actor AI riêng. |
| 08 | 3.7 | Gắn bốn đường liên kết bác sĩ; giữ 12 use case. |
| 09–12 | 3.8–3.11 | Giữ nguyên. |
| 13 | 3.12 | Gắn chín đường nối Admin vào actor, giữ vị trí đầu nối, đường đi và đích. |
| 14 | 3.13 | Đúng thứ tự và tên M3/M4, khối đầu ra EMR/HIS, xác nhận/ghi đè và nhật ký theo report. |
| 15–19 | 3.14–3.18 | Giữ nguyên kiến trúc và C4 của nhóm. |
| 20–22 | 3.19–3.21 | Giữ nguyên ERD đã đối chiếu DDL; sơ đồ nguồn chi tiết hơn hình lõi trong report. |
| 23 | 3.22 | Giữ nguyên UML miền nghiệp vụ. |
| 24 | 3.23 | Đồng bộ thứ tự hai thành phần router/workflow theo report. |
| 25–27 | 3.24–3.26 | Dựng lại Sequence theo actor, thứ tự và hướng thông điệp trong report; Hình 3.26 sửa nhãn API tạo/reset bằng POST/PATCH và xem mật khẩu tạm bằng GET. |
| 28 | 3.27 | Dựng lại Activity theo đúng sáu khối, năm mũi tên; bỏ các khối/nhánh không có trong hình báo cáo. |
| 29 | Bổ sung | Giữ sơ đồ trạng thái lượt khám. |

Hình kiến trúc đích và phạm vi tích hợp HIS/EMR không đồng nghĩa đã triển khai tất cả tính năng trong MVP. Railway trong sơ đồ kiến trúc là lịch sử; hiện dùng local/Docker và video. Ba ảnh báo cáo Hình 3.2, 3.4 và 3.26 được sửa để tránh diễn giải sai quan hệ quản trị và phương thức API. Các mốc minh chứng lịch sử giữ nguyên.
