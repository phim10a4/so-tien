# Sổ Tiền — Hướng dẫn cài đặt

App gồm 2 phần:
- **Giao diện (PWA)**: các file `index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, `icons/`. Phần này được đưa lên một trang web tĩnh, rồi cài vào màn hình điện thoại.
- **Backend**: file `apps-script/Code.gs`, dán vào Google Sheet. Mọi dữ liệu nằm trong Sheet của bạn.

App ghi mọi thao tác vào máy trước (dùng được khi mất mạng), rồi tự đồng bộ nền lên Sheet khi có mạng:
- sau mỗi thao tác khoảng 1 giây;
- mỗi phút một lần;
- khi mở lại app;
- khi app bị ẩn.

Góc phải thanh trên cùng luôn hiện trạng thái đồng bộ: *Đã đồng bộ*, *Chờ gửi N*, *Ngoại tuyến* hoặc *Lỗi đồng bộ*.

---

## Bước 1 — Tạo Google Sheet và backend (~3 phút)

1. Vào sheets.new, tạo một Sheet mới và đặt tên, ví dụ **Sổ Tiền**.
2. Mở menu **Tiện ích mở rộng → Apps Script**.
3. Xoá hết code mẫu, dán toàn bộ nội dung file `apps-script/Code.gs` vào.
4. Ở đầu file, sửa `TOKEN: 'DOI-CHUOI-BI-MAT-NAY'` thành một chuỗi bí mật dài của riêng bạn. Bạn sẽ nhập lại chuỗi này trong app.
5. Bấm 💾 Lưu.
6. Chọn hàm **`caiDat`** ở thanh công cụ rồi bấm **Chạy**, sau đó cấp quyền:
   - chọn tài khoản Google của bạn;
   - khi hiện cảnh báo, bấm *Nâng cao → Đi tới… (không an toàn)*. Đây là script của chính bạn nên không sao;
   - bấm *Cho phép*.
7. *(Tuỳ chọn)* Điền khối `SEED` ở đầu file (tài khoản, khoản dành riêng, khoản cho vay cũ, vàng), rồi chọn hàm **`napDuLieuBanDau`** và bấm **Chạy** để nạp sẵn. Hàm chỉ chạy khi Sheet chưa có tài khoản nào.
8. Bấm **Triển khai → Triển khai mới**:
   - **Chọn loại**: *Ứng dụng web*;
   - **Thực thi dưới tên**: *Tôi*;
   - **Người có quyền truy cập**: *Bất kỳ ai*.

   Ai không có TOKEN thì không đọc hay ghi được dữ liệu.
9. Bấm **Triển khai**, rồi **copy URL ứng dụng web** (URL kết thúc bằng `/exec`).

> Khi sửa `Code.gs` về sau: vào **Triển khai → Quản lý triển khai → ✏️ → Phiên bản: Phiên bản mới → Triển khai**. Làm như vậy để URL giữ nguyên.

## Bước 2 — Đưa giao diện lên web (~3 phút)

Chọn **một** trong hai cách. Cách nào cũng miễn phí và có HTTPS, là điều kiện để cài được PWA.

**Cách A: Netlify Drop (nhanh nhất)**
1. Vào app.netlify.com/drop (cần tạo tài khoản miễn phí để trang không bị xoá sau 1 giờ).
2. Kéo cả thư mục `so-tien` vào. Thư mục `apps-script` có trong đó cũng không sao.
3. Netlify cho bạn một link dạng `https://ten-gi-do.netlify.app`.

**Cách B: GitHub Pages**
1. Tạo repo mới và upload các file của thư mục này.
2. Vào **Settings → Pages → Branch: main / (root) → Save**.
3. Link sẽ có dạng `https://<tên-github>.github.io/<repo>/`.

> Trong code giao diện không có dữ liệu cá nhân nào. URL Sheet và TOKEN chỉ được lưu trên điện thoại của bạn, nên để repo công khai cũng không lộ dữ liệu.

## Bước 3 — Cài lên điện thoại và kết nối

1. Mở link ở Bước 2 bằng **Chrome trên Android**, vào **⋮ → Thêm vào màn hình chính / Cài đặt ứng dụng**. Trên iPhone thì dùng Safari: **Chia sẻ → Thêm vào MH chính**.
2. Mở app, vào **Thêm → Cài đặt & đồng bộ**.
3. Dán **URL /exec** và **TOKEN**, bấm **Kiểm tra kết nối**, rồi bấm **Lưu & đồng bộ**.

## Bước 4 — Đặt số dư ban đầu

Vào **Thêm → Đối chiếu số dư** và làm lần lượt với từng tài khoản:
1. Nhập số dư thật đang có trong app ngân hàng hoặc ví.
2. Bấm **Đặt làm số dư đầu kỳ**. Nút này chỉ hiện khi tài khoản chưa có giao dịch nào.

Kiểm tra lại các khoản dành riêng trong **Thêm → Khoản dành riêng**.

---

## Cách dùng hằng ngày

| Việc | Thao tác |
|---|---|
| Ghi chi tiêu riêng | Nút **+** → Chi → chọn danh mục → Lưu (tài khoản mặc định là VCB) |
| Ghi chi chung | Nút **+** → Chi → bật **Chi chung**. Số dư VCB vẫn bị trừ như bình thường |
| Nộp tiền vào quỹ chung | Tab Quỹ chung → **Nộp vào quỹ** |
| Tổng kết cuối tháng | Tab Quỹ chung → **Tổng kết tháng** → nhập số tiền bạn gái chuyển. App ghi một khoản thu vào VCB |
| Cho vay / thu nợ | Nút **+** → Cho vay / Thu nợ. Trong Thu nợ có sẵn danh sách người đang nợ |
| Chuyển giữa các ví | Nút **+** → Chuyển |
| Đối chiếu | Thêm → Đối chiếu: nhập số dư thật, app hiện số lệch. Nếu lệch, bấm **Xem giao dịch** để tìm khoản quên ghi |

**Cách nhập số tiền nhanh:**
- `50k` = 50.000
- `1.5tr` = 1.500.000
- `4tr3` = 4.300.000
- `20.428k` = 20.428.000
- `265.880` = 265.880

**Cách app tính:**
- **Số dư** = số dư đầu kỳ + thu − chi ± chuyển khoản − cho vay + thu nợ ± điều chỉnh.
- **Tiền tự do** = số dư − các khoản dành riêng.
- **Tổng tài sản** = tiền trong tài khoản + tiền đang cho vay + vàng (tính theo giá mua).

## Cấu hình (khối CONFIG)
- **`app.js`**: danh mục chi/thu (tên, icon, màu), loại tài khoản, thời gian đồng bộ.
- **`styles.css`**: màu sắc giao diện, sửa trong khối `:root`.
- **`apps-script/Code.gs`**: TOKEN, các cột của Sheet, dữ liệu ban đầu.

Khi sửa giao diện, tăng `VERSION` trong **cả** `app.js` và `sw.js`, nếu không điện thoại sẽ vẫn dùng bản cũ đã lưu.
