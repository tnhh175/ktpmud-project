# Minh chứng phản hồi người dùng định tính — HFCARE N27

**Hạng mục 7 của thông báo mức Xuất sắc, mục 9 của bộ chuẩn chi tiết.** Ngày lập: 29/12/2026.  
**Mốc đối chiếu:** [PR #90](https://github.com/fossbk-spec/ktpmud-project/pull/90), commit [15440d9](https://github.com/tnhh175/ktpmud-project/commit/15440d92efc00011658da5f91d50723c064368c2). Giữ nguyên mốc chấm lịch sử 531cd38. Bản vá bổ sung ngày 29/12/2026 đối chiếu trên `src/web/app.js` (SHA-256 bản tích hợp `1f0b3d1053789de9693f8c5349663daf5425f3f154bcd1820003f3777bc09969`).

## 1. Phương pháp và phạm vi bằng chứng

- Ngày **05/12/2026**, nhóm trình diễn HFCARE cho 5 khách ngoài nhóm (3 đại diện bệnh viện và 2 đại diện phòng nghiên cứu). Khách xem demo và có góp ý bằng lời; chưa phải đợt dùng thử thao tác chính thức có đo lường. Thành viên TV2 ghi nhận góp ý, xác nhận cách ghi, nhóm tổng hợp sau demo và ẩn danh.
- Biểu mẫu khảo sát tại thời điểm tổng hợp có **N_form = 0 phản hồi**. Buổi demo có **5 khách tham dự** và nhóm lưu **5 ý góp ý**; không có căn cứ xác định số người góp ý riêng biệt, không coi 5 ý là 5 phiếu hoặc N = 5 người trả lời.
- Theo phản hồi riêng của giảng viên ngày 15/12/2026 về Câu 6, nhóm được nộp bảng góp ý ẩn danh sau buổi demo, ghi rõ ngày, hình thức, số người và vai trò, từng ý/vấn đề/cải tiến; phân biệt tóm tắt với nguyên văn, khai phần chưa làm và chưa kiểm chứng. Xác nhận lại từ khách là minh chứng bổ sung, không bắt buộc cho Câu 6. Việc này không thay cho xác nhận riêng của giảng viên về điểm thưởng theo thông báo mới.
- Nguồn hiện có: [PHAN_BIEN §2](../../PHAN_BIEN.md#2-góp-ý-sau-demo-cách-tổng-hợp-cỡ-mẫu-và-giới-hạn), [README — Cải tiến từ phản hồi người dùng](../../README.md#cải-tiến-từ-phản-hồi-người-dùng), [Báo cáo sản phẩm](<../../report/Báo cáo sản phẩm.docx>) §4.4 (PDF trang 78–79) và Phụ lục A, Bảng A.1 (PDF trang 86). Báo cáo và biểu mẫu là hồ sơ gốc; không bổ sung phiếu trả lời, ghi âm hoặc dữ liệu cá nhân chưa tồn tại.

## 2. Kết quả định tính và cải tiến

Các dòng dưới đây là **tóm tắt của nhóm**, không phải trích dẫn nguyên văn người tham dự. Mọi ý đều chưa có xác nhận nghiệm thu sau góp ý.

| STT | Ý góp ý và vấn đề ghi nhận | Cải tiến tương ứng | Trạng thái sau cập nhật 29/12/2026 |
|---:|---|---|---|
| 1 | Không cần lựa chọn Cấp cứu trong loại lượt khám ở bước tiếp nhận đã demo; phạm vi tiếp nhận chưa được diễn đạt đúng. | Bỏ lựa chọn Cấp cứu ở hộp tạo lượt khám tiếp nhận; chỉ hiện Khám mới hoặc Tái khám phù hợp với lịch sử; giữ cảnh báo/ưu tiên Cấp cứu, loại lượt khám cũ và API. | CT-03: **đã bổ sung vào mã và kiểm thử nội bộ**. Trước sửa, vẫn có lựa chọn ở dropdown ([app.js L11750–11752](https://github.com/tnhh175/ktpmud-project/blob/15440d92efc00011658da5f91d50723c064368c2/submissions/suy_tim_173820_n27/src/web/app.js#L11750-L11752)). |
| 2 | Bác sĩ cần xem đầy đủ hồ sơ bệnh nhân mình phụ trách; đề nghị có mục hồ sơ cho bác sĩ và quản trị viên. | Bổ sung/điều chỉnh khả năng tra cứu theo quyền thực tế và phạm vi hồ sơ. | CT-01: đề xuất; chưa chứng minh thay đổi sau góp ý, chưa nghiệm thu lại. |
| 3 | Khi có kết quả lượt khám, cần cập nhật vào hồ sơ bệnh nhân nhanh hơn. | Giảm độ trễ hiển thị và bảo đảm gắn đúng bệnh nhân/lượt khám. | CT-02: đề xuất, chưa có phép đo hoặc minh chứng cải thiện so với demo. |
| 4 | Đề nghị hàng chờ tự làm mới khoảng 3 giây thay vì khoảng 5 giây khi xem demo. | Giảm chu kỳ cấu hình làm mới hàng chờ từ 15 xuống 3 giây, đồng bộ nhãn và ngăn yêu cầu chồng lấn. | **Đã bổ sung vào mã và kiểm thử nội bộ**. Mã trước sửa cấu hình **15 giây**, không lấy ước lượng 5 giây của buổi demo làm số đo baseline. |
| 5 | Đề nghị thao tác chạy chung bốn mô-đun M1–M4 thay vì phải bấm từng mô-đun. | Đề xuất thao tác khởi chạy chung phù hợp điều kiện từng mô-đun, không đổi quyết định bác sĩ. | Đề xuất, chưa xác nhận triển khai; không coi chạy mô-đun đồng nghĩa xác nhận chuyên môn. |

Không tính tỷ lệ hài lòng, số lượt lựa chọn hay phân bố thang điểm từ bảng này; thiếu số liệu định lượng. Nội dung đáp ứng bằng chứng định tính theo cách giảng viên chấp thuận đối với Câu 6, không khẳng định được nghiệm thu điểm thưởng.

## 3. Hai cải tiến đã bổ sung sau góp ý

### Phản hồi số 1 — loại lượt khám

- Trước: [app.js L11750–11752](https://github.com/tnhh175/ktpmud-project/blob/15440d92efc00011658da5f91d50723c064368c2/submissions/suy_tim_173820_n27/src/web/app.js#L11750-L11752) hiện thêm lựa chọn Cấp cứu; điều kiện gửi chỉ kiểm tra có loại lượt khám.
- Sau: bỏ lựa chọn này ở hộp tạo lượt khám; chỉ hiện loại đã có theo lịch sử (Khám mới/Tái khám) và kiểm tra giá trị tại bước gửi trước khi gọi API. Không sửa backend, RBAC, cảnh báo M2, danh mục loại lượt khám trong cơ sở dữ liệu hay nhãn hồ sơ lịch sử (Đợt cấp / Nhập viện).
- Kiểm thử Node VM: thực thi mã render và xử lý click thực tế của `app.js` với DOM/API mô phỏng. So với baseline, chỉ còn loại phù hợp; 5 trường hợp giá trị sai/cũ bị chặn trước API; hai payload hợp lệ đúng loại; nhãn lịch sử giữ nguyên. **PASS**.
- Kiểm thử HTTP thực trên Linux/PostgreSQL 17.12, cơ sở dữ liệu giả lập riêng: NVYT đăng nhập, tạo lượt `outpatient_new`, `follow_up`; tạo và đọc `acute_inpatient` qua API như trước. **PASS**. Không dùng dữ liệu thật.

### Phản hồi số 4 — làm mới hàng chờ

- Trước: ở commit 15440d9, [app.js L2030–2046](https://github.com/tnhh175/ktpmud-project/blob/15440d92efc00011658da5f91d50723c064368c2/submissions/suy_tim_173820_n27/src/web/app.js#L2030-L2046) cấu hình `QUEUE_POLL_MS = 15000`; [nhãn L4166](https://github.com/tnhh175/ktpmud-project/blob/15440d92efc00011658da5f91d50723c064368c2/submissions/suy_tim_173820_n27/src/web/app.js#L4166) hiển thị 15 giây. Tệp trùng với mốc QA 08/12 (7581fef).
- Sau: `QUEUE_POLL_MS = 3000`, đồng bộ hai nhãn; dừng khi rời hàng chờ/đăng xuất/mất quyền, không tải mới cùng lúc với yêu cầu đang chờ hoặc lúc nhận lượt; thao tác Làm mới chờ yêu cầu đang chạy hoàn tất rồi tải lại, nếu vẫn ở phiên và màn hình hợp lệ. Không thay API hay logic xác nhận lâm sàng. Giữ menu/modal đang mở khi tự làm mới, không render lại toàn màn hình nếu dữ liệu không đổi; xóa bộ nhớ hàng chờ khi đổi phiên và bỏ phản hồi của phiên cũ.
- Kiểm thử Node VM với timer/API mô phỏng: **13/13 kịch bản PASS** (chu kỳ 3000 ms, không lặp timer, không chồng yêu cầu, giữ thao tác claim, dừng và bỏ kết quả cũ khi chuyển màn hình/đăng xuất, xử lý 403, hồi phục lỗi yêu cầu, giữ kiểm quyền, không bỏ sót làm mới thủ công, không render lại khi dữ liệu không đổi, hoãn render khi mở menu/modal, xóa cache giữa các phiên); số yêu cầu đồng thời tối đa 1 trong kịch bản mô phỏng. Đây là kiểm tra chu kỳ cấu hình, không phải số đo hiệu năng sử dụng thực tế.

Kiểm tra mã và HTTP nội bộ không thay cho phản hồi hoặc nghiệm thu lại từ khách mời. Chưa đo thời gian hiển thị toàn luồng trước/sau và chưa khẳng định mọi lượt xuất hiện trong tối đa 3 giây.

**Kiểm chứng bổ sung trên bản tích hợp cuối** — [commit mã 8f0daa8](https://github.com/tnhh175/ktpmud-project/commit/8f0daa85bed8eb3212dac14009bfa78cb3dc9f59), app.js SHA-256 `1f0b3d1053789de9693f8c5349663daf5425f3f154bcd1820003f3777bc09969`. Ngày 29/12 chạy thực tế app HTTP + DB PostgreSQL 17.12 cách ly, Chromium headless-shell 156.0.8078.159, Playwright 1.62.1, dữ liệu giả. Cả hai kịch bản trình duyệt exit 0 — lựa chọn Khám mới/Tái khám và luồng tạo thực tế đúng; lựa chọn Cấp cứu cũ bị chặn ở UI, dữ liệu lịch sử giữ nguyên. Hàng chờ đo một khoảng poll 3272 ms, hai nhãn 3s, giữ tối đa một GET đang chờ khi cố ý giữ phản hồi >3,5s, làm mới thủ công chờ, menu/focus giữ ≥6,5s qua ≥2 poll, dữ liệu mới hiển thị khi đóng menu, rời route và đăng xuất không hiển thị dữ liệu cũ. Không phải SLA. Thử nghiệm nội bộ, chưa có khách mời dùng lại. [Log trình duyệt đã lọc](../../report/evidence/feedback-ui-2026-12-29.txt) · [hồi quy nhập số](../../report/evidence/numeric-ui-2026-12-29.txt). Node test riêng [cách ly phiên](../../src/tests/web_mvp_queue_session_regression.cjs) 4/4 tình huống (5 nhánh) — không cộng với 13 kịch bản hay 40 pytest.

Hai harness trình duyệt được lưu dưới [hàng chờ](../../report/evidence/queue_browser_smoke.cjs) và [tiếp nhận](../../report/evidence/web_mvp_intake_visit_type_review.cjs) để đối chiếu; chạy riêng với app/DB synthetic mới và thông tin đăng nhập sinh tạm qua biến môi trường, không dùng DB thật. Copy harness vào thư mục src/tests khi cần tái hiện, cài Playwright và dùng Chromium phù hợp.

## 4. Hạn chế

Chỉ một buổi demo; khách mời giới hạn và không ghi số người góp ý độc lập. Không khảo sát thang đo, không có phiếu phản hồi, bản ghi âm hoặc số đo hiệu quả; chưa truy vết được mức độ hài lòng, giảm thời gian khám hay hiệu quả lâm sàng. Hai cải tiến trên là cải tiến thao tác phần mềm, đã kiểm thử nội bộ bằng dữ liệu giả, chưa được khách thử lại; ba góp ý còn lại là đề xuất. Nếu cần xác nhận thêm phạm vi chấp nhận của mức Xuất sắc, nhóm trao đổi riêng với giảng viên, không công khai thư hoặc thông tin định danh.

