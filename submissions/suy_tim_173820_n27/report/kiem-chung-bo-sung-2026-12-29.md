# Minh chứng bổ sung kỹ thuật HFCARE N27

- Ngày kiểm tra: 29/12/2026 (giờ Việt Nam).
- Nền mã: checkout chính xác PR #90, SHA `f81b338b26f0bf1e06e32209c5d445c8bf589dcb`, sau đó áp dụng bản vá `kt_n27_tech.patch`. Chưa đẩy mã hay đổi mốc chấm `531cd38`.
- Phạm vi: bổ sung bootstrap local, cô lập QA Docker, biến môi trường HMAC local và CORS header theo OpenAPI hiện có. Không chỉnh luật lâm sàng M1–M4, không thêm chức năng nghiệp vụ.
- Dữ liệu: chỉ tạo tài khoản demo và hồ sơ **SYNTHETIC HFCARE N27 DEMO**, sinh hiệu giả theo fixture kiểm thử; không nhập hồ sơ bệnh viện, không kết nối DB/demo Railway. Tất cả mật khẩu/khóa local được phát sinh ngẫu nhiên riêng, không ghi giá trị vào minh chứng. ID UUID của ca không được ghi trong log; không tuyên bố ID cụ thể.

## 1. Điều kiện và lệnh mà người dùng/thầy chạy

Checkout đúng SHA bản bổ sung cuối cùng, mở terminal tại `submissions/suy_tim_173820_n27/src`. Cần Python 3, Docker Desktop/Compose v2 đang chạy, cổng 8000 trống, kết nối mạng lần đầu để lấy phụ thuộc và image. Docker định nghĩa Python 3.13 và PostgreSQL 16.

```sh
python scripts/run_demo_docker.py
```

Mở `http://127.0.0.1:8000`. Script chờ `/api/v1/health` trả app + PostgreSQL sẵn sàng, đăng nhập/đối chiếu vai trò, tạo tài khoản NVYT và ca giả lần đầu nếu chưa tồn tại, kiểm tra ca ở hàng chờ bác sĩ. Mật khẩu lấy từ terminal riêng, không chụp màn hình/commit tệp cấu hình. Tài khoản:

| Vai trò | Username | Mật khẩu | Dữ liệu demo |
|---|---|---|---|
| Quản trị | admin_demo | Sinh riêng tại máy, terminal | Quản lý tài khoản và biểu mẫu |
| Bác sĩ | doctor_demo | Sinh riêng tại máy, terminal | Hàng chờ ca SYNTHETIC HFCARE N27 DEMO |
| NVYT | nurse_demo | Sinh riêng tại máy, terminal | Hồ sơ và lượt tiếp nhận của ca trên |

Ca được đặt vào hàng chờ lần đầu; khi chấm có thể mở hồ sơ, nhận lượt và theo luồng giả lập. Chạy lại không tự tạo ca trùng khi ca còn hiện diện, không ghi đè tiến trình. Nếu người dùng đổi mật khẩu hoặc xóa/khóa tài khoản thì dừng có thông báo, không tự reset. Config riêng ngoài checkout được giữ nguyên qua các lượt chạy; nếu mất config thì không tự tạo mật khẩu để ghi đè DB cũ. Dừng bằng `python scripts/run_demo_docker.py --stop` (giữ volume demo).

Lệnh kiểm thử (từ cùng thư mục):

```sh
python scripts/run_tests_docker.py
```

Lệnh này tạo Compose project QA với tên ngẫu nhiên, DB PostgreSQL riêng trên mạng container, không publish cổng DB, không nối DB demo, nạp schema và template mới; chạy `python -m pytest -q -p no:cacheprovider tests`, trả exit code test, dọn project QA trong finally. DB test dùng mật khẩu ngẫu nhiên và dữ liệu fixture synthetic.

**Lưu ý kiểm chứng:** Cloud không có Docker binary. Hai wrapper Docker/Compose là lệnh mới đã chuẩn bị, chưa chạy trực tiếp. Cần chạy hai lệnh trên máy có Docker Desktop để chứng minh packaging cập nhật (smoke 24/12 cũ vẫn giữ nguyên). Không đánh dấu Docker đã test sau sửa.

Nếu dùng Compose thủ công: ngoài các biến cũ cần cấp `N27_HMAC_SECRET` (sinh chuỗi random >=32 ký tự) và giữ nguyên key giữa các lần chạy; script tự quản lý nên không cần thao tác nếu dùng lệnh chính. Nếu dùng local trực tiếp thay Docker, set các biến môi trường mật khẩu admin/bác sĩ và `HF_AI_HMAC_SECRET` + `HF_AI_KEY_VERSION` riêng cục bộ; ghi nhận rằng one-click seed chạy bởi wrapper Docker qua API, không tự chạy khi gọi `run_mvp.py` riêng.

## 2. Kết quả chạy thực tế trên máy cloud

- Linux Debian 13, Python 3.12.16, FastAPI 0.141.1, uvicorn 0.54.0, psycopg 3.3.6, pytest 9.1.1, PostgreSQL **17.12** từ gói Debian tạm. PostgreSQL 16.2 thử đầu thiếu extension pgcrypto trong bản pgserver, không thay DDL để vượt lỗi; chuyển sang bản PostgreSQL đầy đủ 17.12.
- Khởi tạo PostgreSQL mới trên một cổng loopback ngẫu nhiên, xác thực SCRAM với mật khẩu ngẫu nhiên. Tạo hai DB *riêng* `suytim_tpl` (test template) và `n27demofresh` (live demo), nạp `database/init.sql` qua `psql -X -v ON_ERROR_STOP=1 -f database/init.sql`; cả hai PASS. Không kết nối DB nào đã có.
- Chạy web live qua `python scripts/run_mvp.py` trên loopback/cổng ngẫu nhiên với đầy đủ cấu hình demo/khóa riêng. Gọi chính hàm mới `bootstrap_demo(DemoAPI(port), values)` qua HTTP thật:
  1. `GET /api/v1/health` = 200, JSON trạng thái ok/postgres. `GET /` = 200, trang có asset `api-client.js` (không thay cho kiểm tra bằng trình duyệt).
  2. Xác minh đăng nhập cả ba vai trò; tạo NVYT qua API admin, dùng credential tạm trong bộ nhớ và đổi sang mật khẩu sinh riêng; tạo hồ sơ/lượt, điền sinh hiệu giả và submit. Bác sĩ đọc hàng chờ thấy đúng ID lượt vừa tạo.
  3. Kết quả bootstrap lần 1 `created=True; status=waiting`; lần 2 `created=False; status=waiting`.
  4. Bác sĩ nhận lượt qua API claim = in_progress; lần 3 `created=False; status=in_progress`. Không ghi đè tiến trình.
- Full pytest với các biến `MVP_TEST_PG_HOST`, `MVP_TEST_PG_PORT`, `MVP_TEST_PG_USER`, `MVP_TEST_PG_TEMPLATE=suytim_tpl`, PGPASSWORD riêng:

```sh
python -m pytest -q -p no:cacheprovider tests
```

Kết quả thực tế: **20 passed, 1 warning in 26.52s**, exit 0. Warning là StarletteDeprecationWarning về thư viện TestClient/httpx, không phải ca lỗi. 8 quick tests chạy trước riêng: **8 passed, 1 warning in 8.95s**. Regression CORS trong test_gateway bổ sung header Idempotency-Key, thử origin được phép và giữ từ chối origin trái phép. Sau khi căn URL test trùng chính xác endpoint lịch sử INT01 (`/api/v1/visits/00000000-0000-4000-8000-000000000001/workflow/m1/runs`), chạy lại ca riêng: **1 passed, 1 warning in 1.41s**, exit 0.

- PostgreSQL và app tạm đã dừng, xóa workspace test riêng chứa dữ liệu và secret. **Không có** xác nhận Docker Compose mới, chạy trên Windows, toàn bộ UI trong browser, Railway, coverage mới, kiểm thử lâm sàng, hoặc chạy lại toàn bộ 67 ca cũ. Giữ nguyên minh chứng lịch sử 66/67 ngày 08/12/2026 ở `7581fef` và coverage đã đo khi đó. Không cộng 20 mới vào 67 hoặc tự sửa thành 67/67.

## 3. Thay đổi tệp

Chỉ trong thư mục `submissions/suy_tim_173820_n27/src/`:

- `scripts/run_demo_docker.py`: cấu hình sinh thêm mật khẩu NVYT/HMAC, tự bootstrap và kiểm chứng qua HTTP, không tự reset DB.
- `scripts/demo_seed.py`: bootstrap local synthetic qua API đúng vai trò, chờ health, tạo ca chỉ khi chưa có, không để token/password trong log.
- `compose.yaml`: cấu hình khóa HMAC sinh riêng cho demo.
- `src/mvp/app.py`: cho phép đúng Idempotency-Key theo OpenAPI trong CORS, không nới danh sách origin.
- `tests/test_gateway.py`: hồi quy CORS header INT01.
- `scripts/run_tests_docker.py`, `compose.qa.yaml`, `Dockerfile.qa`, `.dockerignore`: chạy pytest một lệnh trong project QA riêng.

Mốc bằng chứng này là **working tree của bản vá trên f81b338**, không phải commit chấm hoặc run CI. Sau tích hợp ghi link commit cuối và chạy lại Docker trên máy sạch trước khi chốt.
