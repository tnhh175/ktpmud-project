# HFCARE · CS-2 · Nhóm 173820_n27

## 1. Giới thiệu sản phẩm

- [Phản biện Bài kiểm tra 3](PHAN_BIEN.md) · [Minh chứng BKT1](docs/BKT1-minh-chung.md) · [BKT2 Track A — PR #39](https://github.com/fossbk-spec/ktpmud-project/pull/39)
- [Checklist tự kiểm mức Đạt](docs/CHECKLIST-DAT.md)

HFCARE hỗ trợ nhân viên y tế tiếp nhận và bác sĩ xử lý lượt khám cho người cao tuổi mắc suy tim. Hệ thống lưu hồ sơ, sinh hiệu và dữ liệu khám theo từng lượt. Quản trị viên quản lý tài khoản, quyền, phiên bản biểu mẫu và nhật ký. [Báo cáo nhóm](<report/B%C3%A1o%20c%C3%A1o%20s%E1%BA%A3n%20ph%E1%BA%A9m.docx>) · [Slide](<slide/Slide%20b%C3%A1o%20c%C3%A1o%20s%E1%BA%A3n%20ph%E1%BA%A9m.pptx>)

- **Demo trực tuyến cũ (Railway):** từng chạy từ nhánh `demo/web`; dịch vụ hết hạn ngày **23/12/2026** và thông tin truy cập cũ không còn hiệu lực theo xác nhận nhóm. Hiện dùng local/Docker theo mục 4; video demo là phương án dự phòng.
- [Video demo HFCARE (4 phút 38 giây)](https://drive.google.com/file/d/16HQd8mD0SNXiXRyfc7lxzgeGhZoSUj14/view)

- [Xem backlog: việc còn mở](#backlog-vi%E1%BB%87c-c%C3%B2n-m%E1%BB%9F)

### Phiên bản và cách tái hiện

- Bản đã nộp dùng để chấm trước đợt bổ sung: [`531cd38`](https://github.com/tnhh175/ktpmud-project/commit/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0).
- Bản phản biện: `90104ce`; mốc trước đợt bổ sung chuẩn 29/12: [`f81b338`](https://github.com/tnhh175/ktpmud-project/commit/f81b338b26f0bf1e06e32209c5d445c8bf589dcb). Không đổi mốc lịch sử.
- Bản hồ sơ bổ sung: checkout đúng SHA mới ghi trong báo cáo đánh giá cuối kỳ. Các lệnh dưới áp dụng cho bản bổ sung tại PR #90; xác nhận SHA checkout bằng `git rev-parse HEAD`. Không dùng lệnh script mới ở mốc cũ khi file chưa tồn tại.
- Minh chứng test ngày 08/12 thuộc `7581fef`, kiểm tra khởi động Docker 24/12 thuộc `5b04f1b`; không gộp thành một lần nghiệm thu. CI kiểm cấu trúc bài nộp không phải CI chạy pytest.

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
| --- | --- |
| Đã làm | Nhân viên y tế tạo hồ sơ, mở lượt khám, nhập sinh hiệu và gửi lượt vào hàng chờ. |
| Đã làm | Bác sĩ nhận lượt, ghi nhận dữ liệu, xem lại và xác nhận. Bốn module hỗ trợ dùng quy tắc mô phỏng; bác sĩ xem xét kết quả. |
| Đã làm | Quản trị viên sao chép biểu mẫu, chọn số phiên bản và phát hành. Lượt khám đã tạo giữ nguyên phiên bản lúc tiếp nhận. |
| Chưa làm đầy đủ | Y lệnh cận lâm sàng độc lập ([FR06](docs/RTM.md#fr06)) và quy trình ký, quản lý phiên bản kế hoạch điều trị đầy đủ ([FR29](docs/RTM.md#fr29)). |
| Ngoài phạm vi | Kết nối trực tiếp HIS/LIS/PACS, ứng dụng bệnh nhân và thẩm định lâm sàng. |

Bản nộp chỉ dùng dữ liệu mô phỏng.

## 3. Kiến trúc & công nghệ

Frontend dùng HTML, CSS và JavaScript. Backend dùng Python 3.13, FastAPI và PostgreSQL 16 trở lên. Bản nộp đồng bộ mã web với `demo/web` tại commit `78fab9f` và khởi tạo biểu mẫu `v2.1` khi cài mới. [SRS](docs/SRS.md) · [C4, ERD và luồng xử lý](docs/architecture/architecture.md) · [OpenAPI](src/api/openapi.yaml)

**Bộ sơ đồ nguồn draw.io (mỗi sơ đồ một tab):** [HFCARE_N27.drawio](docs/diagrams/HFCARE_N27.drawio) · [Mở bằng diagrams.net](https://viewer.diagrams.net/?lightbox=1&nav=1&title=HFCARE_N27.drawio#Uhttps%3A%2F%2Fraw.githubusercontent.com%2Ftnhh175%2Fktpmud-project%2Frefs%2Fheads%2Fsubmit%2Fsuy_tim-173820_n27%2Fsubmissions%2Fsuy_tim_173820_n27%2Fdocs%2Fdiagrams%2FHFCARE_N27.drawio). Đã kiểm tra quyền mở không đăng nhập ngày 29/12/2026; tệp gồm 29 tab đánh số và đặt tên.

## 4. Cài đặt & cách sử dụng

### 4.1. Chạy demo cục bộ bằng một lệnh (Docker)

Tải mã nguồn bản bổ sung của PR #90 theo SHA ghi trong báo cáo. Cài Python 3.13 (khuyến nghị) và Docker Desktop (Compose v2 trở lên; Docker daemon phải đang chạy), mở terminal trong thư mục `submissions/suy_tim_173820_n27/src` rồi chạy:

```sh
python scripts/run_demo_docker.py
```

Windows có thể dùng `py -3 scripts/run_demo_docker.py`. Cần cổng 8000 chưa được sử dụng và có kết nối Internet trong lần đầu Docker tải image và cài thư viện. Chờ ứng dụng khởi động và sẵn sàng, sau đó mở `http://127.0.0.1:8000`. Script sinh thông tin cấu hình riêng cho demo và lưu tại thư mục `~/.hfcare-n27/` ngoài repo; mật khẩu ba tài khoản demo sinh riêng được hiển thị trong terminal local; không đưa mật khẩu hoặc log chứa mật khẩu vào hồ sơ công khai. Không công khai hoặc commit tệp cấu hình. Đây là môi trường local với dữ liệu mô phỏng, không dùng dữ liệu bệnh nhân thật.

| Vai trò | Tài khoản local | Cách lấy mật khẩu |
| --- | --- | --- |
| Quản trị viên | `admin_demo` | Terminal riêng ở lần chạy script (mật khẩu sinh tự động). |
| Bác sĩ | `doctor_demo` | Terminal riêng ở lần chạy script (mật khẩu sinh tự động). |
| Nhân viên y tế | `nurse_demo` | Terminal local; do script cấp riêng cho demo. |

Lần đầu chạy demo mới, script chờ health và seed hồ sơ/lượt giả qua API, tên mẫu **SYNTHETIC HFCARE N27 DEMO**. Không ghi đè tiến trình khi chạy lại. Mật khẩu và khóa HMAC sinh riêng được giữ trong cấu hình local; không tự reset tài khoản/DB nếu thông tin đã đổi. Đã xác minh luồng bootstrap qua API trên môi trường local cách ly ngày 29/12; wrapper Docker chưa chạy trên máy local đó. Bổ sung 29/12: [CI riêng](docs/xuat-sac/ci.md) xác minh khởi động Docker, health và ba vai trò ở mã 8f0daa8; không phải lần chạy mới trên máy thành viên.

Dừng demo từ cùng thư mục checkout đã chạy, giữ nguyên dữ liệu local: `python scripts/run_demo_docker.py --stop`. Không dùng lại mật khẩu Railway cũ; ba tên đăng nhập demo giữ nguyên. Mật khẩu local được sinh ngẫu nhiên riêng lần bootstrap đầu tiên, lưu cùng cấu hình local và hiển thị tại terminal sau khi bootstrap thành công. Không xóa tệp cấu hình riêng nếu muốn mở lại CSDL đã tạo.

> **Xác minh bổ sung 24/12/2026 (Windows, Docker Desktop, Compose v5.5.1):** Nhóm checkout đúng mã [`5b04f1b`](https://github.com/tnhh175/ktpmud-project/commit/5b04f1b2c720c06d1599cd814fe501f90edd222f) và chạy `py -3 scripts/run_demo_docker.py` từ `src/`. Log thực tế: build `18/18 FINISHED`, image `Built`, volume và network `Created`, container PostgreSQL `Healthy`, container web `Started`. Kiểm tra `(Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8000).StatusCode` trả **200**. Nhóm xác nhận thử web thành công. Đây là kiểm tra cài đặt/khởi động và truy cập local; không thay thế bộ ca kiểm thử nghiệp vụ, không khẳng định mọi kịch bản Docker E2E đã đạt. Không công khai log thô vì chứa mật khẩu demo sinh tự động. Mốc chấm [`531cd38`](https://github.com/tnhh175/ktpmud-project/commit/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0) và mốc bổ sung phản biện [`90104ce`](https://github.com/tnhh175/ktpmud-project/commit/90104ceebb50b2864fc08939fe9a8fb2f0cf2352) giữ riêng, không thay bởi mốc chạy Docker.

### 4.2. Kiểm thử một lệnh bằng Docker

Từ cùng thư mục `src/`, chạy:

```sh
python scripts/run_tests_docker.py
```

Windows dùng `py -3 scripts/run_tests_docker.py`. Chạy ở Compose project kiểm thử tạm riêng, DB mới không mở cổng và không nối DB demo/bệnh viện; project được dọn sau khi test. Đã thực thi bộ pytest cùng mã nguồn trên local cách ly ngày 29/12: **20 passed, 1 cảnh báo deprecation, 26,52 giây**. Wrapper Docker chưa chạy trong lần kiểm trực tiếp đó. Bổ sung 29/12: [CI riêng](docs/xuat-sac/ci.md) chạy Docker QA **40/40 passed** tại 8f0daa8, không cộng với kết quả local. [Minh chứng mới 29/12](report/kiem-chung-bo-sung-2026-12-29.md) · [Minh chứng lịch sử 08/12](report/Test-Report-v1.md) (không cộng hai bộ kết quả).

### 4.3. Cài trực tiếp (phương án thủ công)

Chạy trong PowerShell 7 từ thư mục `submissions/suy_tim_173820_n27/src`. Cần Python 3.13, PostgreSQL đang chạy, cùng `psql` và `createdb` trong PATH. Đổi tài khoản hoặc cổng nếu môi trường PostgreSQL cục bộ dùng cấu hình khác. Tệp `database/init.sql` dành cho CSDL mới và nạp sẵn biểu mẫu `v2.1`.

```powershell
$venv = Join-Path $env:TEMP 'n27-submit-venv'
py -3.13 -m venv $venv
$python = Join-Path $venv 'Scripts/python.exe'
& $python -m pip install -r requirements-dev.txt

createdb -h 127.0.0.1 -p 5432 -U postgres n27_submit_demo
if ($LASTEXITCODE -ne 0) { throw 'Cần tạo thành công cơ sở dữ liệu mới.' }
$env:MVP_DATABASE_URL = 'postgresql://postgres@127.0.0.1:5432/n27_submit_demo'
psql -X -v ON_ERROR_STOP=1 $env:MVP_DATABASE_URL -f database/init.sql
if ($LASTEXITCODE -ne 0) { throw 'Không nạp được database/init.sql.' }

$env:MVP_SEED_DOCTOR_PASSWORD = Read-Host 'Mật khẩu mẫu cho doctor_demo' -MaskInput
$env:MVP_SEED_ADMIN_PASSWORD = Read-Host 'Mật khẩu mẫu cho admin_demo' -MaskInput
$env:MVP_CREDENTIAL_KEY = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
if (-not $env:HF_AI_HMAC_SECRET) { $env:HF_AI_HMAC_SECRET = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32)) }
$env:HF_AI_KEY_VERSION = 'n27-local-manual-v1'
& $python scripts/run_mvp.py
```

Mở `http://127.0.0.1:8000`. Hai tài khoản mẫu nhận mật khẩu ở lần khởi động đầu tiên. Dùng tài khoản quản trị để cấp tài khoản nhân viên y tế.

1. Nhân viên y tế tạo hồ sơ mô phỏng, mở lượt dùng `v2.1`, nhập sinh hiệu và gửi lượt vào hàng chờ.
2. Bác sĩ nhận lượt, xem lại dữ liệu, bổ sung trường còn thiếu và xác nhận.
3. Quản trị viên mở **Biểu mẫu & Phiên bản**, tạo bản nháp từ `v2.1` và thử sửa hai số phiên bản. Bản nháp giữ cấu trúc dữ liệu của bản gốc.

Với Docker Compose, đặt `N27_DB_PASSWORD` bằng chuỗi hex. Đặt `N27_AUTH_SECRET` và `N27_CREDENTIAL_KEY` tối thiểu 32 ký tự, cùng mật khẩu cho `N27_DOCTOR_PASSWORD` và `N27_ADMIN_PASSWORD`. Cấp thêm `N27_HMAC_SECRET` sinh ngẫu nhiên tối thiểu 32 ký tự và giữ nguyên giữa các lần chạy. Chạy `docker compose up --build` từ thư mục ứng dụng. PostgreSQL nạp `init.sql` khi khởi tạo volume lần đầu. Cách Compose thủ công không tự seed nhân viên y tế và ca giả; dùng wrapper mục 4.1 để tạo demo đầy đủ.

Chạy kiểm thử nhanh từ thư mục ứng dụng.

```powershell
& $python -m pytest -q tests/test_gateway.py tests/test_forms_login_pages.py
node --check web/app.js
node --check web/static-runtime.js
```

Để chạy E2E, tạo một CSDL mẫu riêng và nạp cùng `database/init.sql`. Trong terminal mới, đặt `MVP_TEST_PG_HOST`, `MVP_TEST_PG_PORT`, `MVP_TEST_PG_USER` và `MVP_TEST_PG_TEMPLATE` theo CSDL đó, rồi chạy `python -m pytest -q tests/test_mvp_e2e.py` bằng Python của môi trường ảo. Mỗi ca tạo và dọn một bản sao CSDL kiểm thử riêng.

### 4.4. Giới hạn, lỗi đã biết và cách xử lý tạm thời

| Vấn đề | Ảnh hưởng và xử lý |
| --- | --- |
| Railway đã đóng | Dịch vụ và thông tin truy cập cũ không còn hiệu lực theo xác nhận nhóm. Chạy local/Docker với mật khẩu mới sinh; video là phương án dự phòng. |
| INT01 (08/12) | Preflight khác origin/cổng từ frontend tới API không chấp nhận Idempotency-Key. Dùng web do FastAPI phục vụ cùng origin (`127.0.0.1:8000`) cho demo; không mở CORS tùy tiện. Bản bổ sung cho phép đúng header Idempotency-Key theo hợp đồng; ca hồi quy origin hợp lệ/không hợp lệ đã đạt khi chạy local 29/12, bộ test bổ sung qua Docker CI tại 8f0daa8 cũng đạt; chưa xác minh môi trường hosted thực. |
| DOC-01 (08/12) | Xuất dữ liệu cần `HF_AI_HMAC_SECRET` và `HF_AI_KEY_VERSION`. Wrapper Docker mới cấp khóa ngẫu nhiên riêng cho demo. Lệnh thủ công cần HF_AI_HMAC_SECRET và HF_AI_KEY_VERSION; không dùng khóa thật/commit khóa. Wrapper demo và QA đã xác minh bằng CI riêng tại 8f0daa8; chưa thử lại trên máy thành viên. |
| Khoảng trống kiểm thử | Đã kiểm một ca hai bác sĩ nhận đồng thời và khôi phục DB local dữ liệu giả (29/12); chưa kiểm mọi tranh chấp, toàn bộ UI, khôi phục môi trường khác hoặc toàn luồng M1–M4 qua HTTP. Demo từng vai trò, tránh dùng dữ liệu thật, không tuyên bố nghiệm thu toàn bộ. |
| Phạm vi | FR06/FR29 hiện thực một phần; HIS/LIS/PACS trực tiếp, ứng dụng bệnh nhân và thẩm định lâm sàng ở ngoài MVP. Bốn module chỉ mô phỏng, bác sĩ quyết định chuyên môn. |

## 5. Hướng phát triển Tuần 11–15

Nhóm tổng hợp tiến độ đến **15/12/2026** từ [User Story và tiêu chí nghiệm thu](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#user-stories), [RTM](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#rtm-fr), lịch sử commit, PR và báo cáo kiểm thử. Tuần trong bảng là mốc kế hoạch. Cột trạng thái ghi kết quả có minh chứng tại thời điểm rà soát. Mục 6 ghi vai trò chung. Phân công chưa có bằng chứng được ghi **Cần xác nhận**.

| Tuần | Mục tiêu | Đầu việc | Người phụ trách | Tiêu chí hoàn thành | Trạng thái | Link minh chứng |
| --- | --- | --- | --- | --- | --- | --- |
| 11 | Chốt phạm vi và kiến trúc | Đối chiếu [SRS](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/SRS.md), C4 và RTM. Tách chức năng chạy được, mô phỏng và mở rộng. | `173820_n27_tv1`: chốt phạm vi, viết/rà SRS, làm/rà C4 và RTM. | Truy được yêu cầu chính tới thiết kế. Có phân công cho tuần 12–15. | Có thiết kế và RTM. Phân công từng tuần còn thiếu căn cứ. | [PR thiết kế #1](https://github.com/tnhh175/ktpmud-project/pull/1) · [Thiết kế kiến trúc tại mốc rà soát](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/architecture/architecture.md) · [Cập nhật 01/12](https://github.com/tnhh175/ktpmud-project/commit/f2bae1f30c801b7f045f1e1c1f242bac38a77bb4) |
| 12 | Nối tiếp nhận với khám | Nhân viên y tế gửi lượt vào hàng chờ. Bác sĩ nhận lượt, nhập và xác nhận dữ liệu. | `173820_n27_tv2`: triển khai luồng gửi, nhận và xác nhận lượt khám; `173820_n27_tv1` và `173820_n27_tv3`: kiểm thử luồng. | Lượt gắn đúng hồ sơ. Hai bác sĩ nhận cùng lúc thì chỉ một người thành công. | PY13 và PY16 đạt trên `7581fef`. Chưa thử nhận đồng thời. | [FR47](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr47) · [FR49](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr49) · [Test Report](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#3-kết-quả-thực-thi) |
| 13 | Kiểm tra quyền, biểu mẫu và mô phỏng | Rà nhật ký, phát hành mẫu và chạy bốn mô-đun M1–M4. | `173820_n27_tv1` và `173820_n27_tv2`: mô phỏng M1–M4; phân quyền và nhật ký, phiên bản biểu mẫu: cần xác nhận. | Đúng quyền, lượt cũ giữ mẫu cũ. Có kết quả và giới hạn từng mô-đun. | Trên `7581fef`, PY17, PY18 và 34/34 ca mô phỏng đã chọn đạt. SEC-01 còn mở. | [Sửa sao chép mẫu](https://github.com/tnhh175/ktpmud-project/commit/6027340eeff21f3780d247204004bf04bc188738) · [Bảo mật](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Bao-cao-bao-mat.md#5-phát-hiện-và-rủi-ro) · [Đánh giá AI](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Danh-gia-AI.md#3-kết-quả-theo-module) |
| 14 | Rà soát và chuẩn bị demo | Cài mới, chạy lại kiểm thử, review chéo, chốt mã và quay demo. | `173820_n27_tv1` và `173820_n27_tv2`: cài mới và chạy kiểm thử; `173820_n27_tv2`: chốt mã, chuẩn bị và quay demo; `173820_n27_tv1`: review chéo Nhóm 07. | Cài theo README. Có kết quả thử, liên kết nhận xét chéo, mốc chốt mã và video 3–5 phút. | Báo cáo 08/12: 66/67 tại mã nguồn 7581fef; chưa chạy lại trên commit chấm. **INT01 chưa đạt** (CORS). Đã đăng review chéo ngày 16/12/2026. | [Mã 7581fef](https://github.com/tnhh175/ktpmud-project/commit/7581fef7bcf12ac61a3b373d87554657558a15fa) · [Kết quả gốc](https://github.com/tnhh175/ktpmud-project/commit/395da457b9dd649295f46c82a7f6778621cb6062) · [Review Nhóm 07 trên PR #98](https://github.com/fossbk-spec/ktpmud-project/pull/98#pullrequestreview-6370763299) |
| 15 | Chốt bản nộp | Rà phạm vi, khảo sát, đóng góp, nhật ký dùng AI, báo cáo, slide và demo. | `173820_n27_tv1`: rà phản hồi, đóng góp và AI Usage; `173820_n27_tv1` và `173820_n27_tv3`: rà báo cáo, slide và demo; cả nhóm: chốt PR, commit và phiếu Teams. | Có ba kịch bản tái hiện được và ít nhất ba cải tiến có căn cứ. Phiếu Teams và PR cùng commit, CI đạt. | CI của PR #90 chỉ xác nhận cấu trúc bài nộp. Đã có minh chứng phản hồi trong Phụ lục A và video demo. Còn chốt mã commit chấm. | [Phạm vi 15/12](https://github.com/tnhh175/ktpmud-project/commit/e5317721d05ea4218af24b551974e8434bafdc06) · [PR nộp #90](https://github.com/fossbk-spec/ktpmud-project/pull/90) |

Nhóm đưa [ba báo cáo lên nhánh nộp ngày 08/12](https://github.com/tnhh175/ktpmud-project/commit/7263ab67590c6640dea3448a0c1a42139a66af6a), sau các mốc 30/11 và 07/12 trong [lộ trình môn học](https://fossbk-spec.github.io/ktpmud-book/nop_bai). **Cần xác nhận** lý do chênh lệch. Kết quả trên `7581fef` đã gồm các ca mô phỏng. Nhóm chưa đánh giá độ chính xác lâm sàng.

Xem [sửa lượt đã xác nhận · FR50](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr50) → [TC04](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#tc04) và [phát hành mẫu · FR43](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr43) → [TC06](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#tc06) trong RTM ngày 01/12 (khi đó chưa chạy). [Báo cáo 08/12](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#3-kết-quả-thực-thi) ghi nhận PY16 và PY18 tương ứng đã đạt trên `7581fef`.

### Backlog: việc còn mở

#### Việc ở mốc nộp cũ (tham chiếu lịch sử)

| Việc | Ưu tiên | Trạng thái | Bằng chứng/tiêu chí xong |
| --- | --- | --- | --- |
| Video demo | Bắt buộc | Đã hoàn thành | [Video demo HFCARE (4 phút 38 giây)](https://drive.google.com/file/d/16HQd8mD0SNXiXRyfc7lxzgeGhZoSUj14/view) |
| Báo cáo phản hồi người dùng (Câu 6) | Bắt buộc | Đã có minh chứng | [Báo cáo sản phẩm, Phụ lục A](<report/B%C3%A1o%20c%C3%A1o%20s%E1%BA%A3n%20ph%E1%BA%A9m.docx>): bảng góp ý ẩn danh sau demo, theo hình thức giảng viên đã chấp nhận. |
| Khai báo sử dụng AI | Bắt buộc | Đã hoàn thành | [AI_USAGE.md](AI_USAGE.md) có khai báo của cả ba thành viên. |
| Hồ sơ công khai | Bắt buộc | Cần xác nhận | Kiểm tra quyền mở tài liệu, ẩn danh khảo sát, rà [SEC-01](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Bao-cao-bao-mat.md#5-phát-hiện-và-rủi-ro). Tiêu chí đóng: hồ sơ công khai không chứa dữ liệu cá nhân hay thông tin đăng nhập còn hiệu lực. |
| Đối chiếu PDF và commit chấm | Bắt buộc | Cần xác nhận | Đầu phiếu PDF trên Teams có link [PR #90](https://github.com/fossbk-spec/ktpmud-project/pull/90) và đúng mã commit dùng để chấm. Nội dung khớp bản đó, CI kiểm tra cấu trúc đạt. |

#### Việc kỹ thuật còn mở

| Việc | Ưu tiên | Người phụ trách | Bằng chứng/tiêu chí xong |
| --- | --- | --- | --- |
| [INT01 · CORS](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#5-lỗi-và-giới-hạn) | Cần xác nhận | Cần xác nhận | Chạy lại trên commit chấm khi web và API khác cổng. Chỉ đóng khi yêu cầu `OPTIONS` hợp lệ trả HTTP 200 thay vì 400. Nếu còn lỗi, ghi môi trường và kết quả. |
| [DOC-01 · Cấu hình xuất dữ liệu](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#5-lỗi-và-giới-hạn) | Cần xác nhận | Cần xác nhận | Bổ sung hướng dẫn cấu hình an toàn, cài mới theo README và lưu kết quả xuất thành công với dữ liệu mô phỏng hợp lệ. |

#### Cải tiến từ phản hồi người dùng

Các mục dưới đây là **thứ tự ưu tiên đề xuất** từ bảng góp ý ẩn danh trong [Báo cáo sản phẩm, Phụ lục A](<report/B%C3%A1o%20c%C3%A1o%20s%E1%BA%A3n%20ph%E1%BA%A9m.docx>). Phản hồi được nhóm tổng hợp sau buổi demo, không phải kết quả dùng thử. Tại mốc bổ sung 29/12/2026, hai cải tiến (ý 1 và 4) đã được triển khai và kiểm thử nội bộ bằng dữ liệu giả ở [commit 8f0daa8](https://github.com/tnhh175/ktpmud-project/commit/8f0daa85bed8eb3212dac14009bfa78cb3dc9f59); chưa có khách mời nghiệm thu lại. Xem [minh chứng](docs/xuat-sac/user-feedback.md).

| Mã | Phản hồi ẩn danh và minh chứng | Cải tiến và yêu cầu liên quan | Ưu tiên và lý do | Người phụ trách | Tiêu chí nghiệm thu | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| CT-01 | Bác sĩ cần xem đầy đủ hồ sơ bệnh nhân mình phụ trách. | Bổ sung mục hồ sơ cho bác sĩ và quản trị viên, hiển thị theo quyền. | 1 — hỗ trợ tra cứu mà không mở rộng quyền ngoài phạm vi. | Chưa phân công | Bác sĩ xem được hồ sơ được giao và không xem được hồ sơ ngoài phạm vi. Quyền quản trị được kiểm tra riêng. | Đề xuất |
| CT-02 | Kết quả lượt khám cần hiển thị trong hồ sơ sớm hơn. | Rút ngắn độ trễ cập nhật và giữ liên kết với đúng lượt khám. | 2 — giúp tra cứu kết quả kịp thời. | Chưa phân công | Đo thời gian từ khi có kết quả tới khi hồ sơ hiển thị; đối chiếu đúng bệnh nhân và lượt khám trước khi kết luận có cải thiện. | Đề xuất |
| CT-03 | Không cần lựa chọn “Cấp cứu” trong loại lượt khám ở bước tiếp nhận được demo. | Bỏ lựa chọn này khỏi danh sách ở bước tiếp nhận, không đổi nhãn hoặc luồng khác. | 3 — làm rõ phạm vi luồng tiếp nhận. | Nhóm N27 | UI tạo lượt ngoại trú không có Cấp cứu, Khám mới/Tái khám tạo qua HTTP thành công; giữ hồ sơ cũ. | Đã làm, kiểm thử nội bộ đạt |
| CT-04 | Hàng chờ nên tự làm mới khoảng 3 giây. | Đặt chu kỳ 3 giây (nền mã 15 giây), không đổi API/logic nhận lượt. | Theo phản hồi 4, cải thiện thao tác. | Nhóm N27 | Kiểm poll, manual refresh, tránh chồng request, menu và cách ly phiên bằng dữ liệu giả. | Đã làm, kiểm thử nội bộ đạt; không phải SLA. |
| CT-05 | Đề nghị chạy chung M1–M4. | Xem xét thao tác khởi chạy chung, giữ quyền và quyết định bác sĩ. | Cần phân tích phạm vi mô phỏng. | Chưa phân công | Cần thiết kế và kiểm chứng riêng. | Đề xuất |

#### Lộ trình kỹ thuật sau tuần 15

[P1 và P2](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#quy-uoc) là ưu tiên nghiệp vụ của User Story. **Cần xác nhận** thứ tự trong từng mức, người thực hiện và thời điểm triển khai. Các ca kỹ thuật này có căn cứ từ [phạm vi chưa kiểm thử](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#5-lỗi-và-giới-hạn).

| Mức nghiệp vụ | Việc còn mở và căn cứ | Điều kiện để đóng việc |
| --- | --- | --- |
| P1 | Kiểm tra hai bác sĩ cùng nhận một lượt (đã chạy thêm ca HTTP với yêu cầu phát đồng thời ngày 29/12, kết quả một 200 và một 409; xem [kiểm thử](docs/xuat-sac/test-coverage.md), chưa thử mọi lịch tranh chấp). [US-039](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#us-039) · [BDD55](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#bdd55) | Hai yêu cầu đồng thời chỉ tạo một phân công. Yêu cầu còn lại nhận thông báo xung đột. |
| P1 | Thử khôi phục trên CSDL riêng (đã thử 29/12 với DB local dữ liệu giả; xem [quan trắc](docs/xuat-sac/observability.md)). [US-035](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#us-035) · [NFR09](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#nfr09) | Đối chiếu được dữ liệu, phiên bản mẫu, quyền và các tệp cần thiết sau khôi phục. |
| P1 | Thử toàn luồng M1–M4 qua API. [US-043](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#us-043) · [BDD60](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#bdd60) · [BDD61](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#bdd61) | Chỉ ghi hoàn tất khi đủ điều kiện. Xác nhận lượt riêng không tự chuyển cả bốn mô-đun sang hoàn tất. |
| P2 | Kiểm tra đánh giá lại sau khi sửa dữ liệu. [US-016](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#us-016) · [BDD24](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#bdd24) | Tạo lần chạy mới, giữ kết quả cũ và đánh dấu lần cần xem lại. |

Hai chức năng [y lệnh cận lâm sàng độc lập](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr06) và [ký, quản lý phiên bản kế hoạch điều trị](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr29) hiện mới có một phần. **Cần xác nhận** phạm vi, tiêu chí và lịch triển khai tiếp theo.

## 6. Nhóm & tuân thủ

- Lớp 173820, nhóm N27. Các vai trò gồm Product Owner/phân tích yêu cầu, Scrum Master/backend và Frontend/QA. Xem [đóng góp và minh chứng](report/CONTRIBUTIONS.md).
- Tệp SQL khởi tạo có cấu hình biểu mẫu, phân quyền và tài khoản mẫu; script demo bổ sung bước seed dữ liệu giả qua API. Hồ sơ dùng khi chạy demo phải là dữ liệu mô phỏng.
- Xem [khai báo sử dụng AI](AI_USAGE.md) để biết công cụ, đầu ra, cách kiểm chứng và trách nhiệm của từng vai trò.

## 7. Hồ sơ bổ sung mức Xuất sắc (29/12/2026)

Xem [mục lục minh chứng các hạng mục Xuất sắc](docs/xuat-sac/README.md), [ADR](docs/adr/README.md), [RTM đầy đủ](docs/RTM.md), [đối chiếu ERD](docs/xuat-sac/erd-verify.md), [kiểm hợp đồng OpenAPI](docs/xuat-sac/api-contract-verify.md), [OWASP/RBAC](docs/xuat-sac/security-rbac.md) và [đối chiếu AI](docs/xuat-sac/ai-evidence.md), [kiểm thử và coverage](docs/xuat-sac/test-coverage.md), [CI](docs/xuat-sac/ci.md), [quan trắc](docs/xuat-sac/observability.md), [phản hồi định tính](docs/xuat-sac/user-feedback.md). Giữ nguyên mốc chấm/lịch sử minh chứng đã ghi; kết quả bổ sung có phiên bản và môi trường riêng. Không coi lần kiểm thử local là Docker/CI hay đánh đồng mô phỏng với nghiệm thu lâm sàng.
