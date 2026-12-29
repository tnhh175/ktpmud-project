# CI/đóng gói — HFCARE N27 — bổ sung mức Xuất sắc, mục 6

**Mốc mã nguồn được kiểm chứng:** [8f0daa85](https://github.com/tnhh175/ktpmud-project/commit/8f0daa85bed8eb3212dac14009bfa78cb3dc9f59).  
**Môi trường:** GitHub-hosted runner Ubuntu, Docker/Compose, dữ liệu synthetic. Ngày 29/12/2026. Không thay môi trường Railway đã dừng, không triển khai ứng dụng công khai.

## 1. Phạm vi và tách nhánh

Repo lớp yêu cầu PR nộp chỉ thay đổi thư mục riêng của nhóm; workflow chạy trên nhánh nộp của lớp kiểm tra cấu trúc. Để không sửa `main` hay workflow chung, nhóm dùng nhánh riêng [ci/hfcare-n27](https://github.com/tnhh175/ktpmud-project/tree/ci/hfcare-n27) trên fork `tnhh175/ktpmud-project`. [Workflow riêng](https://github.com/tnhh175/ktpmud-project/blob/3aa08ce85e88e737c0f227beae895e0bd9af770e/.github/workflows/hfcare-n27-ci.yml) tự động chạy khi push nhánh này, quyền contents:read, không dùng secret cá nhân hoặc kết nối DB thật. Workflow commit [3aa08ce](https://github.com/tnhh175/ktpmud-project/commit/3aa08ce85e88e737c0f227beae895e0bd9af770e) là con trực tiếp của commit mã 8f0daa8; bước đầu pipeline kiểm chứng cây submission `61f6cd2854a4ed50987545a533f7b994ff34426c` và cây src `fcaa2849ed0d6028fd70ec4d62480d33cb6d92e9` giống hệt commit đó. Bản cập nhật tài liệu sau khi CI hoàn tất không đổi mã nguồn đã kiểm.

## 2. Kết quả chạy thật

[GitHub Actions run #52502363378](https://github.com/tnhh175/ktpmud-project/actions/runs/52502363378) — trạng thái completed/success. [Trích minh chứng an toàn](../../report/evidence/ci-verification-2026-12-29.txt); artifact `hfcare-n27-ci-verification`, lưu 14 ngày.

| Bước | Kết quả đã xác minh |
|---|---|
| Xác minh parent SHA + cây submission/src | PASS, đúng bản mã 8f0daa8 |
| Node: parse app.js, regression intake, queue refresh/session | PASS; kiểm DOM/API/timer mô phỏng, không phải browser CI |
| Một lệnh `python3 scripts/run_tests_docker.py` | **40 passed, 1 warning, exit 0** trên PostgreSQL synthetic cách ly |
| Build Dockerfile | PASS; ảnh được build, không push registry hoặc deploy |
| Một lệnh `python3 scripts/run_demo_docker.py` | PASS; app + DB health, 3 vai trò demo, seed case synthetic, trang web HTTP 200 |
| Công bố artifact | PASS; chỉ nội dung đã lọc, không đưa khóa/mật khẩu/log thô |

[Validate Submission lớp](https://github.com/fossbk-spec/ktpmud-project/actions/runs/52502286276) cũng thành công trên commit mã, nhưng riêng nó không chạy pytest. Không cộng 40 ca Docker CI với 40 ca local; chúng là hai lần chạy khác nhau của cùng suite. [Coverage local](test-coverage.md) và [browser local](user-feedback.md) có mô tả đúng môi trường riêng. CI này không chứng minh tính ổn định sản xuất, độ đúng lâm sàng hoặc lần chạy Docker trên máy của thành viên.

## 3. Phiên bản, tái hiện và giới hạn

Mốc chấm lịch sử được giữ nguyên 531cd38; commit mã bổ sung 8f0daa8 được ghim riêng. Điều kiện tiên quyết và hướng dẫn local/Docker xem [README](../../README.md). Không thay nhánh main hoặc viết lại lịch sử. Không sử dụng dữ liệu bệnh nhân thật. Không tự triển khai CD hay thay kết quả CI cũ.
