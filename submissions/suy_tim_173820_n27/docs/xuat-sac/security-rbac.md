# Bảo mật và ma trận quyền — HFCARE N27

**Hạng mục 5 · Mức Xuất sắc.** Rà mã nguồn tại `ed9271d` của PR #90; đối chiếu [Báo cáo bảo mật v1](../../report/Bao-cao-bao-mat.md) và [Test Report v1](../../report/Test-Report-v1.md) ngày 08/12 trên `7581fef`, cùng [bằng chứng local ngày 29/12](../../report/kiem-chung-bo-sung-2026-12-29.md) trên working tree bản vá nền `f81b338`, tích hợp vào `a427a4f`. Không đổi mốc chấm `531cd38`; không sửa số liệu lịch sử. Đây là kiểm tra rút gọn theo học phần, không phải chứng nhận OWASP/pentest hay xác nhận dùng bệnh án thật.

## 1. Bảng kiểm OWASP rút gọn

| Rủi ro | Kiểm soát và minh chứng | Trạng thái / giới hạn |
|---|---|---|
| Broken access control / IDOR | [auth.py L348–395](../../src/src/mvp/auth.py#L348-L395), [permissions.py L64–92](../../src/src/mvp/permissions.py#L64-L92), [care.py L62–100](../../src/src/mvp/care.py#L62-L100), [workflow.py L240–256](../../src/src/mvp/workflow.py#L240-L256). PY12/PY15/PY17 đạt 08/12: bác sĩ khác nhận 404, NVYT bị 403 khi lượt thuộc bác sĩ khác; Admin→API hồ sơ và bác sĩ→API quản trị bị 403. | Có kiểm quyền backend và phạm vi bản ghi. Chưa thử mọi API/ID hoặc cấp/thu hồi quyền động. |
| Xác thực, mã hóa, phiên | [auth.py](../../src/src/mvp/auth.py#L59-L174): scrypt có salt ngẫu nhiên, so sánh constant-time, JWT kiểm chữ ký/hạn, refresh digest/rotation. [temporary_credentials.py](../../src/src/mvp/temporary_credentials.py), [admin.py](../../src/src/mvp/admin.py#L161-L186): mật khẩu tạm mã hóa và giới hạn thời hạn/quyền. SEC01–09 và vòng đời phiên đạt 08/12. | Chưa đo brute force, chưa pentest. Token trong sessionStorage có rủi ro nếu XSS cùng origin; không coi là lỗi đã khai thác. |
| Injection (SQL/XSS), validation | Các truy vấn được rà dùng tham số; Pydantic/hợp đồng, rowVersion và kiểm dữ liệu đầu vào. PY14–16, SEC12. Bandit 08/12 có 27 B608 Medium (đã rà mảnh SQL cố định/giá trị tham số), 1 B105 Low là thông báo GUI không phải mật khẩu. | Không suy ra không có SQLi/XSS/CSRF; chưa thử toàn endpoint và toàn input/hiển thị. |
| Cấu hình/CORS | [app.py](../../src/src/mvp/app.py#L103-L112), [test_gateway.py](../../src/tests/test_gateway.py#L22-L55). INT01 ngày 08/12 trả 400; bản vá 29/12 thêm Idempotency-Key theo hợp đồng, hồi quy riêng đạt 1/1, origin trái phép vẫn 400. | Kết quả local, không mở wildcard hay khẳng định test lại Docker/TLS/hosted. Railway đã dừng. |
| Thư viện có lỗ hổng | [Báo cáo bảo mật v1](../../report/Bao-cao-bao-mat.md) và [JSON 08/12](../../report/evidence/ket-qua-kiem-thu-2026-12-08.json): Bandit 0 High/27 Medium/1 Low; pip-audit hai phạm vi không tìm thấy tư vấn lỗ hổng đã biết tại thời điểm chạy. | Chưa quét lại gói mới, OS/image Docker/PostgreSQL; CI cấu trúc không phải SAST/SCA/full test. |
| Secret và dữ liệu cá nhân | [Compose](../../src/compose.yaml), [run_demo_docker.py](../../src/scripts/run_demo_docker.py) sinh cấu hình riêng ngoài checkout, dùng dữ liệu giả; [hf_ai.py](../../src/src/mvp/hf_ai.py#L240-L256) yêu cầu khóa HMAC để xuất. | Đại diện nhóm xác nhận mật khẩu Railway cũ hết hiệu lực; bản PR hiện tại đã loại định danh học vụ cũ. Main/lịch sử repo lớp thuộc quyền quản trị; không tự viết lại lịch sử, không tuyên bố toàn repo sạch. Không dùng credential browser mock làm credential backend. HMAC không chứng minh ẩn danh tuyệt đối. |
| Logging và monitoring | [auth.py](../../src/src/mvp/auth.py#L374-L394), [admin.py](../../src/src/mvp/admin.py#L153-L158), [app.py](../../src/src/mvp/app.py#L261-L263), PY17 và ca test health báo DB unavailable: ghi audit/denied, giới hạn quyền nhật ký, kiểm app+DB. | Chưa kiểm toán toàn bộ log/retention/backup-restore/SLA. Không công khai log có secret. |

## 2. Ma trận 29 quyền × 3 vai trò

Nguồn [CATALOG và khóa quyền](../../src/src/mvp/permissions.py#L6-L58), [role_permission trong init.sql](../../src/database/init.sql#L2134). Đối chiếu tự động CATALOG defaults với seed SQL tại `ed9271d`: **87/87 ô khớp, 0 lệch**. Admin 7/7 quyền đủ điều kiện (2 protected); bác sĩ 17 mặc định/18 eligible; NVYT 10/11. Đây là phép kiểm tĩnh mặc định, không thay cho test mọi DB đã thay quyền.

P = cấp mặc định, protected; ✓ = cấp mặc định, chỉnh được; ○ = tắt mặc định, có thể cấp; ×A = chỉ Admin; ×K8 = tách Admin khỏi lâm sàng; ×S = ngoài phạm vi vai trò. Cấp quyền không đảm bảo đọc/sửa mọi bản ghi.

| Mã quyền / chức năng | Admin | Bác sĩ | NVYT | Guard backend |
|---|:---:|:---:|:---:|---|
| accounts.manage — quản lý tài khoản | P | ×A | ×A | [admin L83](../../src/src/mvp/admin.py#L83) |
| permissions.manage — quản lý phân quyền | P | ×A | ×A | [admin L100](../../src/src/mvp/admin.py#L100) |
| credentials.reveal — xem mật khẩu tạm | ✓ | ×A | ×A | [admin L161–186](../../src/src/mvp/admin.py#L161-L186) |
| forms.manage — quản lý biểu mẫu | ✓ | ×A | ×A | [admin L84](../../src/src/mvp/admin.py#L84) |
| audit.read — xem nhật ký | ✓ | ×A | ×A | [admin L85](../../src/src/mvp/admin.py#L85) |
| records.manage — quản lý trạng thái hồ sơ | ✓ | ×A | ×A | [admin L86](../../src/src/mvp/admin.py#L86) |
| care.manage — phân công chăm sóc | ✓ | ×A | ×A | [care L19](../../src/src/mvp/care.py#L19) |
| patients.read — xem hồ sơ bệnh nhân | ×K8 | ✓ | ✓ | [patients L390](../../src/src/mvp/patients.py#L390) |
| patients.create — tạo bệnh nhân | ×K8 | ✓ | ✓ | [patients L512](../../src/src/mvp/patients.py#L512) |
| patients.update — sửa hành chính bệnh nhân | ×K8 | ✓ | ✓ | [patients L637](../../src/src/mvp/patients.py#L637) |
| records.requests.read — xem yêu cầu hồ sơ | ×K8 | ✓ | ✓ | [patients L987](../../src/src/mvp/patients.py#L987) |
| records.requests.write — gửi/hủy yêu cầu hồ sơ | ×K8 | ○ | ✓ | [patients L1026](../../src/src/mvp/patients.py#L1026) |
| visits.create — tạo lượt khám | ×K8 | ×S | ✓ | [patients L827](../../src/src/mvp/patients.py#L827) |
| visits.mine — xem lượt đã nhận | ×K8 | ✓ | ×S | [visits L208](../../src/src/mvp/visits.py#L208) |
| visits.intake_list — xem lượt đã tiếp nhận | ×K8 | ×S | ✓ | [visits L215](../../src/src/mvp/visits.py#L215) |
| visits.read — xem lượt và biểu mẫu | ×K8 | ✓ | ✓ | [visits L1997](../../src/src/mvp/visits.py#L1997) |
| visits.intake — nhập hành chính/sinh hiệu | ×K8 | ×S | ✓ | [visits L37–38](../../src/src/mvp/visits.py#L37-L38) |
| visits.clinical — nhập lâm sàng/cận lâm sàng | ×K8 | ✓ | ×S | [visits L37–38](../../src/src/mvp/visits.py#L37-L38) |
| visits.submit — gửi/rút lượt hàng chờ | ×K8 | ×S | ✓ | [visits L104](../../src/src/mvp/visits.py#L104) |
| queue.read — xem hàng chờ | ×K8 | ✓ | ○ | [visits L164](../../src/src/mvp/visits.py#L164) |
| visits.claim — nhận lượt | ×K8 | ✓ | ×S | [visits L147](../../src/src/mvp/visits.py#L147) |
| visits.review — xem lại lượt | ×K8 | ✓ | ×S | [visits L2347](../../src/src/mvp/visits.py#L2347) |
| visits.confirm — xác nhận lượt | ×K8 | ✓ | ×S | [visits L2367](../../src/src/mvp/visits.py#L2367) |
| visits.revise — tạo bản sửa | ×K8 | ✓ | ×S | [visits L2577](../../src/src/mvp/visits.py#L2577) |
| visits.ai_export — xem đầu vào AI | ×K8 | ✓ | ×S | [visits L2728–2775](../../src/src/mvp/visits.py#L2728-L2775) |
| workflow.read — xem kết quả/lịch sử | ×K8 | ✓ | ×S | [workflow L733](../../src/src/mvp/workflow.py#L733) |
| workflow.edit — cập nhật đầu vào | ×K8 | ✓ | ×S | [workflow L765](../../src/src/mvp/workflow.py#L765) |
| workflow.run — chạy module | ×K8 | ✓ | ×S | [workflow L825](../../src/src/mvp/workflow.py#L825) |
| workflow.decide — chốt module/luồng | ×K8 | ✓ | ×S | [workflow L932](../../src/src/mvp/workflow.py#L932) |

`require_role()` lấy principal từ phiên và xét `is_granted()` dựa trên CATALOG eligible + quyền DB hiệu lực (fallback defaults khi không có bảng); `allowed_roles` phục vụ thông tin lỗi/audit. Hai ô ○ mặc định tắt, chưa xác nhận hết hành vi sau khi cấp động. [admin.py L130–158](../../src/src/mvp/admin.py#L130-L158) cấm sửa protected, cấp ngoài eligible (422), kiểm grant trước (409) và audit cập nhật. care.py kiểm phạm vi bản ghi độc lập; workflow.py kiểm quyền, Admin K8, trạng thái, nhánh legacy pharmacist chỉ đọc M4 với hợp đồng cũ, ngoài ba vai trò hiện hành.

## 3. Minh chứng hành vi đã chạy

| Ca | Kiểm chứng | Nguồn |
|---|---|---|
| PY12 | Bác sĩ khác mở hồ sơ mới không thuộc phạm vi → 404 | [E2E L259–282](../../src/tests/test_mvp_e2e.py#L259-L282) |
| PY15 | NVYT truy cập lượt đã khóa bởi bác sĩ khác → 403 | [E2E L480](../../src/tests/test_mvp_e2e.py#L480) |
| PY17 | Admin→patients 403; bác sĩ→admin/users/audit/temporary-password 403; phiên sau thu hồi 401 | [E2E L550–575](../../src/tests/test_mvp_e2e.py#L550-L575) |

Các ca đạt 08/12 trên `7581fef` và thuộc bộ 20/20 pytest chạy ngày 29/12 local trên bản vá nền `f81b338`. Không cộng hai lần, không tự ghi PASS cho cấp/thu hồi quyền động, toàn bộ IDOR, Docker hoặc hosted tại `ed9271d`. Đề xuất thử thêm: cấp/thu hồi một quyền ○, thử sửa protected và cấp ngoài eligible (422), dùng NVYT gọi trực tiếp admin/workflow API; chỉ cập nhật trạng thái sau khi chạy thật với DB giả riêng.

Bằng chứng: [PR #90](https://github.com/fossbk-spec/ktpmud-project/pull/90), [JSON 08/12](../../report/evidence/ket-qua-kiem-thu-2026-12-08.json), [bằng chứng local 29/12](../../report/kiem-chung-bo-sung-2026-12-29.md).


### Bổ sung sau kiểm chứng ngày 29/12

[Kiểm thử mới](test-coverage.md) bổ sung ca tranh chấp hai bác sĩ nhận một lượt (một 200/một 409), rút lượt và kiểm giới hạn quyền. [Cải tiến hàng chờ](user-feedback.md) kiểm soát cache theo phiên, không áp dụng phản hồi của tài khoản trước khi chuyển phiên; đã kiểm thử Node và trình duyệt với dữ liệu giả. Không suy rộng thành kiểm thử toàn bộ IDOR/quyền động hoặc chứng nhận bảo mật.
