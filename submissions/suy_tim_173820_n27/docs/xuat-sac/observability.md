# Vận hành và quan trắc HFCARE N27 — kiểm chứng bổ sung

**Hạng mục 7 (quan trắc) theo bộ chuẩn chi tiết; thuộc nhóm CI/health/metric trong thông báo chính.**  
**Ngày đo:** 29/12/2026, UTC+7. **Nguồn chạy:** mã hiện thực tại [PR90 HEAD 15440d92](https://github.com/tnhh175/ktpmud-project/tree/15440d92efc00011658da5f91d50723c064368c2/submissions/suy_tim_173820_n27/src). Đối chiếu 45/45 Git blob SHA-1 của nguồn thực thi, web, script, DDL, OpenAPI và requirements khớp commit; sao chép riêng để chạy, không sửa code runtime. Giữ mốc chấm 531cd38; không coi phép đo này là kết quả tại commit chấm, CI, Docker hoặc Railway.

**Số đo gốc:** [JSON (kết quả, môi trường, hash, log đã ẩn, restore)](../../report/evidence/observability-2026-12-29.json) · [CSV 90 request](../../report/evidence/observability-samples-2026-12-29.csv).

## 1. Môi trường, phương pháp và kết quả metric

- Linux x86_64 (kernel 6.18.64, glibc 2.41), Python 3.12.16, PostgreSQL 17.12, FastAPI 0.141.1, Uvicorn 0.54.0, psycopg 3.3.6. Máy cloud tạm, 9 CPU logic nhìn thấy; không cấu hình như máy chủ sản xuất. App và DB bind loopback, cổng riêng, DB mới từ `init.sql`. Bootstrap bằng API thật (`scripts/demo_seed.py`), chỉ có 1 hồ sơ, 1 lượt chờ và 3 tài khoản demo dữ liệu giả. Mật khẩu/khóa sinh mới, không dùng dữ liệu bệnh viện, không nối DB cũ.
- Khởi động bằng `python scripts/run_mvp.py` với cấu hình local riêng; đăng nhập bác sĩ/NVYT trước phép đo. Dùng Python `urllib.request`, tắt proxy. Với mỗi endpoint GET, làm 5 request warm-up loại trừ rồi đo **30 request tuần tự** (không đồng thời), một HTTP request mới mỗi lần; đồng hồ monotonic `perf_counter_ns` từ trước khi gửi đến khi đọc hết response body. Bao gồm kết nối loopback, xử lý server và đọc HTTP; không bao gồm parse/kiểm JSON ở client, đăng nhập, bootstrap và fault injection. Kiểm riêng status 200, health body app+DB, danh sách queue/patient có đúng 1 bản ghi trong fixture. P95 theo nearest-rank: giá trị thứ `ceil(0.95*N)` của các lần thành công đã sắp xếp.
- Khoảng lấy mẫu thực tế **17:24:23.650–17:24:24.256 ngày 29/12/2026 (UTC+7)**. Agent kiểm thử tự động khác đã dừng suite trước lấy mẫu; không tuyên bố môi trường cloud hoàn toàn không nhiễu.

| GET endpoint, vai trò | N đo | HTTP 200 | Lỗi | Mean (ms) | Median (ms) | P95 (ms) | Min–max (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/api/v1/health`, không đăng nhập | 30 | 30 | 0 | 2.218 | 2.073 | 3.346 | 1.563–3.668 |
| `/api/v1/visit-queue?pageSize=20`, bác sĩ | 30 | 30 | 0 | 6.452 | 6.058 | 9.344 | 4.939–11.485 |
| `/api/v1/patients?pageSize=20`, NVYT | 30 | 30 | 0 | 8.247 | 6.761 | 21.318 | 4.110–21.650 |

**Tổng:** 90/90 request trong cửa sổ đo trả 200; 0 lỗi, không tính 15 warm-up và các bước setup/health fault riêng. Số liệu cho thấy endpoint đọc chính hoạt động trên **một ca giả, một client local**; độ trễ có thể tăng do dữ liệu/tải khác. Không suy thành hiệu năng Railway/Docker, HTTP đa người dùng, SLO/SLA, uptime 99,9% hoặc kết quả dự báo hệ thống thực.

Để tái hiện: khởi tạo bản cài local **synthetic riêng** theo [README](../../README.md), đợi health 200, seed ca giả như mô tả; đăng nhập hai vai trò, gọi lần lượt ba đường dẫn trên qua loopback bằng Python stdlib. Đo 5 warm-up + 30 lần mỗi endpoint theo quy trình, lưu chỉ timestamp, endpoint, status, elapsed_ms và cờ kiểm body; không lưu token, mật khẩu, UUID, tên hoặc dữ liệu phản hồi. Không đo trên tài khoản/dữ liệu thật.

## 2. Health check và log thực tế

[app.py](../../src/src/mvp/app.py#L265-L276) trả {"status":"ok","persistence":"postgres"} sau khi kiểm DB; [db.py](../../src/src/mvp/db.py#L45-L55) kiểm `SELECT 1` với pool. Thử một sự cố có chủ đích **chỉ trên DB tạm**:

| Bước | HTTP và xác nhận |
|---|---|
| Trước dừng DB, `GET /health` | 200, status ok + persistence postgres |
| Dừng riêng PostgreSQL tạm, `GET /api/v1/health` | 503, code DATABASE_UNAVAILABLE, content-type application/problem+json; 3.983 ms cho request riêng này |
| Khởi động lại DB tạm và gọi health | 200, status ok + persistence postgres; 13.703 ms cho lần thành công |

Không tính 503 cố ý vào 90 request đo bình thường. Hai thời gian riêng không là thời gian outage hoặc thời gian khôi phục dịch vụ.

Trích **access log thật** sau khi thay địa chỉ/port bằng [loopback]:

```text
INFO:     [loopback] - "GET /api/v1/health HTTP/1.1" 200 OK
INFO:     [loopback] - "GET /api/v1/visit-queue?pageSize=20 HTTP/1.1" 200 OK
INFO:     [loopback] - "GET /health HTTP/1.1" 200 OK
INFO:     [loopback] - "GET /api/v1/health HTTP/1.1" 503 Service Unavailable
```

Audit DB (trích dữ liệu thật, chỉ chọn timestamp/action/outcome; không công bố người thực hiện, đối tượng, IP hoặc detail):

| Timestamp (UTC+7) | Action | Outcome |
|---|---|---|
| 17:24:19.700 ngày 29/12 | login | success |
| 17:24:19.834 ngày 29/12 | patient_create | success |
| 17:24:19.887 ngày 29/12 | visit_create | success |
| 17:24:20.452 ngày 29/12 | visit_submit | success |

Log truy cập có HTTP status/level; audit DB có thời gian và hành vi nghiệp vụ riêng. [audit.py](../../src/src/mvp/audit.py) loại các key lâm sàng/secret được liệt kê khỏi audit detail; [báo cáo bảo mật/RBAC](security-rbac.md) ghi kiểm tra quyền và giới hạn. Không khẳng định đã có logging JSON end-to-end, tracking phân tán, lưu log tập trung, cảnh báo hoặc kiểm toàn bộ log. Raw log riêng chứa ngữ cảnh không cần thiết đã không công bố.

## 3. Sao lưu và khôi phục (đã thử local một lần)

Chỉ sử dụng PostgreSQL tạm và synthetic. Dùng `pg_dump -Fc --no-owner --no-privileges` để tạo dump riêng, sau đó tạo DB thứ hai rỗng trong **cùng cluster thử**; dùng `pg_restore --exit-on-error --no-owner --no-privileges` vào DB đó. File dump 177.295 byte, dump thành công trong 123.709 ms; restore thành công trong 225.023 ms (không tính tạo DB đích). Đây là số một lần trên DB cực nhỏ, không phải cam kết RTO/RPO.

| Kiểm tra sau restore | Trước | Sau |
|---|---:|---:|
| Hồ sơ bệnh nhân / lượt khám | 1 / 1 | 1 / 1 |
| Ca giả theo tên fixture / lượt waiting | 1 / 1 | 1 / 1 |
| Tài khoản / phiên bản biểu mẫu | 3 / 1 | 3 / 1 |
| Giá trị nhập / audit event | 5 / 17 | 5 / 17 |

Ngoài count, đối chiếu hash chỉ dùng nội bộ của ID hồ sơ/lượt, mã, trạng thái, form_version_id và row_version: **khớp**. Không công bố hash nhận dạng từng bản ghi. Dump có thể chứa hash mật khẩu/tokens và dữ liệu nội bộ nên **không** lưu vào repo. App/DB tạm đã dừng, dump và cấu hình secret tạm đã dọn.

Cách thực hiện tương đương trên **DB demo giả riêng** (PostgreSQL CLI; trước hết xác minh host/port và cả hai tên database thực sự là DB demo/restore mới, không dùng bất kỳ DB bệnh viện hoặc database đang chấm nào; mật khẩu nhập qua cơ chế an toàn tại máy, không nhúng lệnh):

```sh
pg_dump -h 127.0.0.1 -p <PORT_DEMO> -U <USER_DEMO> -Fc --no-owner --no-privileges -f demo_local_private.dump <DB_DEMO>
createdb -h 127.0.0.1 -p <PORT_DEMO> -U <USER_DEMO> <DB_RESTORE_MOI>
pg_restore -h 127.0.0.1 -p <PORT_DEMO> -U <USER_DEMO> --exit-on-error --no-owner --no-privileges -d <DB_RESTORE_MOI> demo_local_private.dump
```

Sau restore, kiểm số dòng và lượt mẫu; chỉ sử dụng DB mới khi đã xác minh và theo quy trình. Giữ file dump, mật khẩu và khóa ứng dụng riêng, không ghi lên Git hay Drive công khai; **không restore đè DB đang dùng**. Phương pháp pg_dump/restore vừa thử trên bản PG local, chưa thử thao tác tương đương trong Docker; chưa thử phục hồi khi mất khóa ứng dụng, thảm họa, retention, PITR hoặc phục hồi DB bệnh viện.

## 4. Tra nhanh lỗi triển khai local

| Triệu chứng | Kiểm tra/xử lý |
|---|---|
| Web không mở / không kết nối | Mở Docker Desktop nếu dùng wrapper, xác nhận Compose v2, chạy từ `src/` bằng `python scripts/run_demo_docker.py`. Kiểm `http://127.0.0.1:8000/api/v1/health`; 200 xác nhận app và DB ở thời điểm gọi. |
| Health 503 DATABASE_UNAVAILABLE | Kiểm tra PostgreSQL/container DB của đúng project demo và cấu hình kết nối; không sửa hoặc xóa volume khi chưa sao lưu. Kiểm log ở máy của mình, che secret trước khi chia sẻ. |
| Cổng 8000 bị chiếm | Xác minh tiến trình đang lắng nghe (Windows: `Get-NetTCPConnection -LocalPort 8000 -State Listen`); chỉ dừng phiên demo cũ thuộc chính mình bằng `python scripts/run_demo_docker.py --stop`, không buộc dừng ứng dụng khác. |
| Railway miễn phí đã hết hạn 23/12 | Dùng demo local/Docker hoặc video dự phòng như README; không công bố Railway là dịch vụ đang hoạt động. |

Đây là minh chứng hoạt động/quan trắc local ở một mốc thử, không thay thế HDSD, CI hay lần kiểm chứng mức Đạt trên môi trường chấm.
