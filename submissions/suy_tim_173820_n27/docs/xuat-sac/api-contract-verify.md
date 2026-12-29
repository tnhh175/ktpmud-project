# Đối chiếu hợp đồng API và kiểm thử – bổ sung mức Xuất sắc

**Ngày thực hiện:** 29/12/2026.  
**Mốc kiểm thử:** PR #90, `ed9271db1e41fac16fefcf84293271100296211c` cùng bản vá OpenAPI/contract test. SHA-256 bản vá: `3bad050270d3376d96a2e862405562253c52856168fbffec19fd074808b41f38`. Đây là bản sao mã chính thức và thay đổi cục bộ trước khi tích hợp, không phải một lần chạy CI trên commit chấm cũ.

## 1. Phạm vi và nguyên nhân

Backend hiện có bộ xử lý lỗi chung `src/src/mvp/app.py` (`RequestValidationError`, `ProblemError`) và `src/src/mvp/models.py` (`problem_response`). Lỗi trả JSON theo ProblemDetails, content-type `application/problem+json`, với status/code, chi tiết, danh sách lỗi trường nếu có. Thay đổi chỉ đồng bộ đặc tả và kiểm thử với hành vi này, không sửa code xử lý, quyền, DDL, UI hoặc quy tắc mô phỏng M1–M4.

| Phương thức, API (prefix /api/v1) | Trước bổ sung: 422 | Sau bổ sung |
|---|---|---|
| POST /admin/form-versions/{versionId}/preview | application/json, HTTPValidationError | application/problem+json, ProblemDetails |
| GET /visits/{visitId}/workflow | Như trên | Như trên |
| GET /visits/{visitId}/workflow/{module}/fields | Như trên | Như trên |
| GET /visits/{visitId}/workflow/{module}/runs | Như trên | Như trên |
| GET /visits/{visitId}/workflow/{module}/runs/{runId} | Như trên | Như trên |
| GET /visits/{visitId}/workflow/{module}/decisions/{decisionId} | Như trên | Như trên |
| POST /patients/record-status/bulk | Chỉ mô tả, thiếu media/schema | application/problem+json, ProblemDetails |
| PUT /admin/role-permissions | Chỉ mô tả | Như trên |
| GET /admin/patients | Chỉ mô tả | Như trên |
| POST /admin/patients/record-status/bulk | Chỉ mô tả | Như trên |

Năm thao tác xác thực /auth/login, /auth/refresh, /auth/change-password, /auth/logout, /auth/me được cập nhật x-allowed-roles cho ba vai trò hỗ trợ trong MVP (admin, doctor, nurse). Login/refresh vẫn là API nhận thông tin xác thực, không thêm bearer bắt buộc; change-password/logout/me vẫn kế thừa bearerAuth. Không mở thêm quyền nghiệp vụ cho NVYT.

## 2. Minh chứng thực tế

Môi trường Debian 13, Python 3.12.16, PostgreSQL 17.12 (bản tạm), DB mới chỉ chứa dữ liệu fixture synthetic, khởi tạo schema `database/init.sql` thành công. Thông tin xác thực cho DB tạm và hai kiểm thử E2E mới phát sinh riêng bằng secrets.token_hex; các kiểm thử hiện có được giữ nguyên. Không kết nối DB demo hoặc dữ liệu bệnh viện. Từ `src/`, lệnh kiểm thử trên môi trường đã chuẩn bị:

```sh
python -m pytest -q -p no:cacheprovider tests
```

Kết quả **23 passed, 1 warning in 46.71s**, exit 0; warning là StarletteDeprecationWarning liên quan thư viện HTTPX/TestClient. Thực hiện đúng suite 20 kiểm thử hiện có và 3 kiểm thử mới:

- `tests/test_gateway.py::test_declared_422_contract_and_supported_auth_roles`: cả 59 khai báo 422 có media/schema ProblemDetails hợp lệ, đủ năm thao tác xác thực cho ba vai trò. Vẫn chạy kiểm tra OpenAPI validator, SQL parse và đối chiếu route/operationId hiện có.
- `tests/test_openapi_contract_e2e.py::test_nurse_auth_lifecycle_matches_contract`: NVYT thực sự đăng nhập, /me, đổi mật khẩu, refresh, logout; token đã thu hồi trả 401 có status/media/schema đúng đặc tả; đăng nhập lại bằng mật khẩu mới.
- `tests/test_openapi_contract_e2e.py::test_corrected_422_declarations_match_real_responses`: gửi 10 request lỗi vào những endpoint đã sửa bằng phiên xác thực thử của bác sĩ/ADMIN, kiểm HTTP 422, content-type, trường dữ liệu lỗi và JSON Schema tham chiếu trong OpenAPI. Mười request là mười assertion trong một test tổng hợp, không cộng thành mười test pytest.

PostgreSQL tạm đã dừng và workspace chứa DB/secret đã dọn sau kiểm thử.

## 3. Kết luận và giới hạn

Có kiểm thử hợp đồng cho 10 đường dẫn được chỉnh và vòng đời xác thực của NVYT; tất cả kiểm thử trong suite đạt. Đây không phải kiểm chứng mọi error path của API, độ đúng lâm sàng, kiểm thử UI trên trình duyệt, Docker wrapper, Railway hay bảo mật toàn diện. Kết quả lịch sử 66/67 ngày 08/12 và 20/20 ngày 29/12 trước bản vá OpenAPI được giữ riêng; không cộng các mẫu số hoặc suy thành coverage mới.

Tệp sửa trong submission: `src/api/openapi.yaml` và `src/tests/test_gateway.py`; tệp mới: `src/tests/test_openapi_contract_e2e.py`. `src/tests/test_mvp_e2e.py` giữ nguyên byte-for-byte so với mốc ed9271d. Hai kiểm thử E2E mới dùng fixture PostgreSQL dùng một lần của bộ cũ, seed mật khẩu ngẫu nhiên và auth secret ngẫu nhiên riêng cho mỗi fixture; không ghi giá trị mật khẩu vào tệp mới. `git apply --check` trên bản sao nguồn ed9271d: đạt. Kết quả này phải được gắn với commit tích hợp cuối/CI sau khi đưa bản vá vào repo; tại thời điểm thử là working tree dự thảo.

**Hậu kiểm tài liệu:** sau khi tích hợp bản đã chạy ở commit 9386e98, hiệu chỉnh duy nhất nhãn summary của createUser thành “Quản trị viên tạo tài khoản người dùng” cho khớp phạm vi role của schema. Không đổi cấu trúc hợp đồng, quyền, backend hoặc test. Kết quả 23/23 nêu trên vẫn là lần chạy working tree bản vá trước chỉnh nhãn; không ghi đã chạy lại tại commit hậu kiểm.
