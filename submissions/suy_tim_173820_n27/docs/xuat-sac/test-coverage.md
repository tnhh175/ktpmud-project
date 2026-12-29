# Kiểm thử tự động và độ bao phủ — bổ sung mức Xuất sắc (mục 4)

**Ngày chạy:** 29/12/2026. **Nền:** PR #90, [15440d92](https://github.com/tnhh175/ktpmud-project/commit/15440d92efc00011658da5f91d50723c064368c2). Nguồn nền tái tạo từ archive ed9271d và ba blob nguồn hiện tại, xác minh hash trên GitHub. Lần mở rộng chỉ thêm hai file test, không sửa backend/API/DDL. Không đổi mốc chấm, không gán kết quả cho lần chạy CI/commit tích hợp về sau.

## 1. Chiến lược kiểm thử (tóm tắt)

| Tầng | Công cụ và phạm vi | Lý do |
|---|---|---|
| Unit/logic | pytest, 16 ca mới: điều kiện logic và kiểu giá trị, unknown/zero/false, quy tắc bằng chứng gần đây, mapping phiên bản, tính nhất quán đơn vị, bốn mock M1–M4. | Kiểm bất biến nghiệp vụ nhanh không cần DB; không thẩm định lâm sàng. |
| Gateway và tích hợp | 9 ca web entry/assets, lỗi health, CORS, OpenAPI/SQL; 15 ca HTTP thật qua FastAPI TestClient + PostgreSQL cho xác thực, hồ sơ/lượt, phân vai, phiên bản, hợp đồng API và tranh chấp nhận lượt. | Quyền, trạng thái và ràng buộc DB phải kiểm backend thật; TestClient không phải trình duyệt. |
| E2E/thủ công | Các ca luồng chính và biên ở mục 4, đối chiếu báo cáo và video demo của nhóm. | Hành vi UI, đa trình duyệt, thao tác và khả năng tiếp cận cần quan sát riêng, không suy từ HTTP 200. |

Fixture khởi tạo PostgreSQL QA độc lập với dữ liệu synthetic, mỗi ca cần DB dùng bản sao template mới và xóa sau khi kết thúc. Hai test mới tái sử dụng fixture an toàn, sinh credentials riêng trong bộ nhớ. Không kết nối DB demo/Railway và không có bệnh án thật.

## 2. Kết quả thực thi gần nhất

Linux Debian 13, Python 3.12.16, PostgreSQL 17.12, psycopg 3.3.6, pytest 9.1.1, coverage.py 7.10.7. PG tạm chỉ nghe loopback; init.sql nạp thành công với ON_ERROR_STOP=1, DB/credential tạm được dọn và PG dừng sau mỗi lần. Không chạy qua Docker.

| Nguồn | Test pass/fail | Thời gian pytest có coverage | Bao phủ dòng toàn gói | Bao phủ nhánh | Điểm gộp coverage.py |
|---|---:|---:|---:|---:|---:|
| Nền chính xác 15440d92 | 23/23, 0 fail | 74.55 s | 3667/6154 (59.59%) | 852/2336 (36.47%) | 53.23% |
| Nền + hai test mới | **40/40**, 0 fail | **77.54 s** | 3904/6154 (**63.44%**) | 984/2336 (42.12%) | 57.57% |

Cả hai exit 0, một StarletteDeprecationWarning về HTTPX/TestClient không làm fail test. 40 gồm 23 ca hiện có, 16 ca đơn vị mới (gồm biến thể parametrized), 1 ca tích hợp mới. Không đếm từng request/assertion thành ca mới.

- [test_core_rules.py](../../src/tests/test_core_rules.py): 16 ca kiểm kiểu/trạng thái unknown, zero/false/rỗng; nhất quán đơn vị; mapping; mới/cũ/sai schema của quan sát; mock M1–M4 xác định, không sửa dữ liệu đầu vào, không tự gán xác suất hoặc lệnh thuốc ở dữ liệu thiếu, clinicalUse=False. Chỉ kiểm quy ước kỹ thuật bằng fixture, không xác nhận quyết định lâm sàng.
- [test_intake_claim_e2e.py](../../src/tests/test_intake_claim_e2e.py): NVYT tạo hồ sơ/lượt synthetic, nhập sinh hiệu, submit→waiting, withdraw→intake và mất khỏi queue, submit lại. Hai request của hai bác sĩ được giải phóng cùng lúc qua barrier: đúng một HTTP 200→in_progress và một HTTP 409 VISIT_ALREADY_CLAIMED; bác sĩ thua và NVYT rút sau khi nhận bị 403, queue không còn lượt. DB có thể tuần tự hóa request; không khẳng định mọi race/scheduling đã được thử.

Minh chứng: [coverage nền JSON](../../report/evidence/coverage-2026-12-29-baseline.json), [coverage mở rộng JSON](../../report/evidence/coverage-2026-12-29-extended.json), [coverage nền text](../../report/evidence/coverage-2026-12-29-baseline.txt), [coverage mở rộng text](../../report/evidence/coverage-2026-12-29-extended.txt), [log chạy mở rộng](../../report/evidence/pytest-coverage-2026-12-29.txt). Giữ riêng 66/67 ngày 08/12, 20/20 ngày 29/12 trước bản vá API và 23/23 API, không cộng mẫu số. Xem [Test Report v1](../../report/Test-Report-v1.md), [kiểm chứng API](api-contract-verify.md).

## 3. Bao phủ logic lõi và khoảng trống

| Module | Dòng nền | Dòng mở rộng | Nhánh mở rộng | Khoảng trống/rủi ro |
|---|---:|---:|---:|---:|---|
| auth.py | 75.08% | 244/325 (75.08%) | 42/84 (50.00%) | Chưa đủ luồng lỗi/khóa, hạn chế tốc độ. |
| permissions.py | 62.16% | 23/37 (62.16%) | 4/16 (25.00%) | Chưa đủ cấp/thu hồi quyền động và mọi role × API. |
| care.py | 64.00% | 112/175 (64.00%) | 13/38 (34.21%) | Chưa đủ quan hệ phân công/quyền. |
| patients.py | 69.31% | 271/391 (69.31%) | 62/134 (46.27%) | Chưa đủ tìm kiếm, trùng và yêu cầu trạng thái hồ sơ. |
| visits.py | 63.07% | 696/1075 (64.74%) | 278/532 (52.26%) | Đã thử claim/withdraw; chưa đủ sửa cạnh tranh, từng trường. |
| admin.py | 44.46% | 385/866 (44.46%) | 101/310 (32.58%) | Thiếu các nhánh quản trị quyền, yêu cầu trạng thái, phiên bản. |
| workflow.py | 39.54% | 361/913 (39.54%) | 118/456 (25.88%) | Thiếu HTTP đủ run/decision/finish, stale/hủy, race/quyền. |
| workflow_mock.py | 13.41% | 135/164 (82.32%) | 82/106 (77.36%) | Đã thử bất biến mock; chưa hết nhánh/effect. |
| his_v2/rules.py | 13.26% | 119/181 (65.75%) | 38/86 (44.19%) | Chưa đủ tình huống luật mô phỏng. |
| his_v2/calculations.py | 81.48% | 45/54 (83.33%) | 9/16 (56.25%) | Chưa đủ phép tính/giá trị biên. |
| his_v2/runtime.py | 37.89% | 36/95 (37.89%) | 18/64 (28.12%) | Chưa đủ điều kiện/lỗi ngữ cảnh runtime. |
| hf_schema.py | 43.75% | 21/48 (43.75%) | 9/50 (18.00%) | Chưa đủ validation toàn danh mục. |
| models.py | 98.94% | 838/847 (98.94%) | 5/6 (83.33%) | DTO khai báo khi import, không thay logic. |
| his_v2/importer.py | 0.00% | 0/150 (0.00%) | 0/78 (0.00%) | HIS nhập tệp ngoài MVP, chưa nghiệm thu. |

Đo toàn gói Python src.mvp gồm DTO/model và importer mở rộng; không tính JS, mã test, thư viện. Tỷ lệ chung không thay tỷ lệ từng module. Mục tiêu 60% dòng **chưa đạt ở mọi module**. Nếu tách DTO/model, hai __init__.py, danh mục tĩnh hf_registry.py/his_v2/catalog.py và importer HIS mở rộng khỏi tổng, các module còn lại (logic cùng hạ tầng liên quan) có 3014/5105 dòng = **59.04%** và 969/2242 nhánh = 43.22%. Cách nhóm giải thích phạm vi, không sửa denominator để nhận đạt: số toàn gói 63.44% và từng module vẫn giữ. Ưu tiên workflow.py và admin.py, quyền động, lỗi giao dịch, HTTP M1–M4; không chạy theo 100% bằng test vô nghĩa. Mock 82.32% dòng không chứng minh độ đúng lâm sàng.

## 4. Ca trình diễn và căn cứ thực tế

Bảng ghi bước cần đối chiếu trên UI và kết quả API/logic thật, không lấy demo video thay biên bản manual từng bước. Bổ sung cuối ngày có kiểm thử giao diện tự động bằng trình duyệt thật ở bản vá frontend riêng (xem mục 4.1), không tự gán PASS thủ công cho các luồng chưa thao tác.

| TC, FR | Bước | Mong đợi | Kết quả đã quan sát / trạng thái |
|---|---|---|---|
| UI01 FR40/42 | Admin/NVYT/bác sĩ login; sai mật khẩu, logout. | Đúng role, sai hoặc đã logout bị từ chối. | H08 PY09–11/PY17; L29 bootstrap ba role; suite mới có NVYT 401 sau logout. API đạt phạm vi thử; browser mới xác minh login NVYT/bác sĩ, logout bác sĩ, không đủ toàn bộ manual/Admin. |
| UI02 FR01/04/05/47 | NVYT tạo hồ sơ/lượt, nhập thiếu rồi đủ sinh hiệu, gửi. | Thiếu bị chỉ rõ; đủ vào queue, tách hồ sơ/lượt. | H08 PY13/14; 29/12 bootstrap; TC01/02 trong suite mới đạt phạm vi API; browser mới xác minh hai lựa chọn tạo lượt qua UI/HTTP, chưa thao tác hết nhập sinh hiệu/gửi bằng UI. |
| UI03 FR48/49 | Rút lượt chờ, gửi lại, hai bác sĩ nhận cùng lượt; NVYT thử rút sau nhận. | Rút trước nhận; một bác sĩ nhận; chặn vượt quyền. | Test mới 29/12: 200/409, sau nhận 403. HTTP/DB thật đạt phạm vi đã thử; browser mới xác minh cập nhật hàng chờ và cleanup, không gán PASS UI tranh chấp hai bác sĩ. |
| UI04 FR50/54 | Bác sĩ xem lại, xác nhận, lý do sửa thiếu/rồi hợp lệ, xác nhận lại. | Chặn lý do thiếu, giữ snapshot, xác nhận lại. | H08 PY16 và TC04 trong suite mới; API đạt phạm vi đã thử. UI chưa chạy lại từng bước. |
| UI05 FR43/45 | Admin tạo bản nháp, phát hành phiên bản; đọc lượt cũ/mới. | Lượt cũ giữ phiên bản, lượt mới dùng bản mới, audit. | H08 PY17–19 và TC05/06/10 trong suite mới; API đạt các nhánh chọn. |
| UI06 FR53/54 | Bác sĩ chạy M1–M4 trên dữ liệu giả, kiểm thiếu dữ liệu và quyết định. | Có nhãn mô phỏng, giữ quyết định bác sĩ, không tự sinh số/y lệnh. | H08 34/34 mock trực tiếp; 16 ca unit mới có kiểm bất biến thiếu dữ liệu và output; chưa đủ HTTP/UI run/decision/finish, chưa thẩm định lâm sàng. |

Xem mã ca lịch sử tại [RTM §6](../RTM.md#kiem-chung) và [Test Report v1](../../report/Test-Report-v1.md#3-kết-quả-thực-thi), [bảng truy vết](traceability.md). Khi chạy UI ghi ngày, browser, bước, observed result và PASS/FAIL thật. Không đổi các ô chưa thử thành đạt.

### 4.1. Hậu kiểm frontend riêng bằng trình duyệt thật

Ngày 29/12, bản vá UI feedback #1/#4 có app.js SHA-256 1f0b3d1053789de9693f8c5349663daf5425f3f154bcd1820003f3777bc09969 (không đổi backend). Dùng Chromium headless-shell 156.0.8078.159, Playwright 1.62.1, app chạy trực tiếp qua run_mvp.py và PostgreSQL 17.12 loopback mới, tài khoản sinh ngẫu nhiên và dữ liệu synthetic. Không Docker.

- Intake UI: chỉ loại Khám mới/Tái khám tương ứng, giá trị acute được chèn giả lập bị từ chối trước tạo, hai loại hợp lệ được tạo qua API thật, bản ghi acute lịch sử còn và hiển thị đúng. Exit 0.
- Hàng chờ UI: nhãn 3 giây, lần quan sát poll 3272 ms; chặn chồng GET khi cố tình giữ phản hồi thật hơn 3.5 giây; làm mới tay chờ rồi tải tiếp, tối đa một GET pending. Menu tài khoản/focus giữ nguyên ≥6.5 giây và ≥2 poll, lượt synthetic mới được trì hoãn hiển thị khi menu mở rồi xuất hiện khi đóng; đổi route hoặc logout không còn poll, phản hồi cũ không hiện lại hàng chờ và phiên login sau không thấy dữ liệu cache cũ. Không page error; exit 0.
- Regression nhập số cũ cũng pass (static synthetic adapter: gõ theo thứ tự, số thập phân, sửa caret, xóa, zero/rỗng, BMI live và lưu). Không dùng DB thật ở ca static.

Các ca này là **E2E trình duyệt tự động có phạm vi chọn**, không thay biên bản manual do người dùng thử. 3272 ms là khoảng poll quan sát, không phải latency backend hay SLA. App/DB tạm đã dọn. Không cộng số ca JS vào 40 pytest; số coverage backend ở mục 2–3 vẫn đúng phạm vi lần chạy trước patch UI, không báo đã đo lại sau patch JS.

## 5. Known issues và giới hạn

| Mã | Ảnh hưởng và xử lý |
|---|---|
| BUG-01 (INT01 08/12) | Preflight từ origin dev hợp lệ từng trả 400; bản vá 29/12 thêm header Idempotency-Key. Regression hiện tại đạt, origin trái phép vẫn bị chặn. Không sửa số 66/67 cũ. |
| DOC-01 / packaging | README/wrapper sinh khóa/mật khẩu riêng đã bổ sung; Docker mới chưa chạy thật trong kiểm chứng này. Dùng Python + PostgreSQL QA riêng khi chuẩn bị được; không báo Docker đạt. |
| COV-01 | Chưa phủ đủ HTTP workflow và quản trị. Claim/withdraw và mock đã thử thêm, chưa thử tất cả race như withdraw–claim thực sự đồng thời, quyền động, lỗi giao dịch và FR51–53. |
| UI/NFR | Đã thử hẹp UI feedback và nhập số bằng một Chromium headless; chưa xác minh toàn bộ UI, đa trình duyệt, zoom 200%, khả năng tiếp cận, tải đồng thời. Sao lưu/khôi phục đã thử trên PG local dữ liệu giả riêng; không suy rộng môi trường khác (xem [quan trắc](observability.md)). Các phép đo vận hành khác phải gắn đúng phạm vi/môi trường. Không kết luận sẵn sàng lâm sàng. |
| Dependency | Một StarletteDeprecationWarning HTTPX/TestClient, theo dõi nâng phiên bản có kiểm chứng. |

## 6. Tái hiện một lệnh test sau chuẩn bị

Mở terminal từ submissions/suy_tim_173820_n27/src, dùng Python và PostgreSQL QA riêng. Cài:

~~~sh
python -m pip install -r requirements-dev.txt coverage==7.10.7
~~~

Khởi tạo một DB template QA mới bằng createdb và psql -X -v ON_ERROR_STOP=1 -f database/init.sql. Tài khoản QA cần tạo DB bản sao; đặt MVP_TEST_PG_HOST, MVP_TEST_PG_PORT, MVP_TEST_PG_USER, MVP_TEST_PG_TEMPLATE, PGPASSWORD riêng cục bộ, MVP_HOSTED=0. Không trỏ DB demo. Xem [README](../../README.md) và [Test Report v1 §6](../../report/Test-Report-v1.md#6-cách-chạy-lại).

Lệnh đã chạy thật ở hai mốc:

~~~sh
python -m coverage run --branch --source=src.mvp -m pytest -q -p no:cacheprovider tests
~~~

Xuất minh chứng (không chạy thêm test):

~~~sh
python -m coverage report -m
python -m coverage json -o coverage.json
~~~

Nếu chỉ chạy test, python -m pytest -q -p no:cacheprovider tests. Wrapper Docker python scripts/run_tests_docker.py không chạy trong hai lần local trên; [CI riêng](ci.md) ngày 29/12 đã chạy Docker QA 40/40 trên mã bổ sung. Giữ SHA nguồn, hash test và log không chứa credentials; không công bố raw pytest ID có tham số mật khẩu fixture cũ.

Hash file thử lúc đo:
- test_core_rules.py: SHA-256 00a56cc88c115b32fc9e2b276738c6c66727d4f7420737c904723e2713f2fbab
- test_intake_claim_e2e.py: SHA-256 dbe3ad409e1ba9d304c279151731c3b5e8ba7c91605dcc3661bcd51d1bf578f6
