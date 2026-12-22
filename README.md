# Săn việc và gửi CV

Web tìm tin tuyển dụng đang mở, chấm độ khớp với CV, soạn thư riêng cho từng công ty và gửi qua Gmail của bạn.

**Mở web:** https://san-viec-gui-cv.vercel.app (bản dự phòng: https://phamk4412-alt.github.io/san-viec-gui-cv/)

## Tính năng

- Chọn ngành, vị trí, khu vực, hình thức rồi quét tin. Kiểm tra lại tin cũ và loại tin hết hạn.
- Chấm điểm phù hợp, chỉ ra điểm khớp và điểm còn thiếu.
- Soạn thư hàng loạt, đính kèm CV, bảng điểm, giấy giới thiệu.
- Mặc định chỉ gửi thư bạn đã đọc và tick. Các thư cách nhau 20–40 giây, tối đa 30 thư mỗi ngày.
- **Tự động gửi** (tùy chọn): xác nhận một lần cho một loạt, web tự quét, soạn và gửi tới nơi đạt điểm, xong thì tự tắt.
- Mỗi công ty chỉ nộp một lần, nhận ra qua tên và tên miền email.
- Theo dõi nơi đã gửi, có phản hồi, phỏng vấn.

## Cài đặt lần đầu

### Gemini

1. Tạo API key tại [Google AI Studio](https://aistudio.google.com/apikey).
2. Mở web, vào **Kết nối AI và Gmail**, điền key rồi bấm **Lưu**.

Gemini chỉ lọc tin, chấm điểm và soạn thư. Nếu Google đổi model, bạn sửa tên ngay trong web.

### Nguồn tin

- Mặc định: mục Việc làm - thực tập của [diễn đàn UIT](https://forum.uit.edu.vn/c/ho-tro-doi-song/viec-lam-thuc-tap/32), đọc qua hàm `api/tim.js` trên Vercel, lưu đệm 1 giờ.
- Tìm ngành khác CNTT, hoặc muốn nhiều tin hơn: thêm [Tavily](https://app.tavily.com) API key để tìm trên toàn web.

### Gmail

1. Vào [Google Cloud Console](https://console.cloud.google.com/), tạo một project.
2. Bật **Gmail API**.
3. Trong **Google Auth Platform**, chọn đối tượng **External**, để chế độ **Testing** và thêm Gmail của bạn vào **Test users**.
4. Tạo **OAuth client ID** loại **Web application**. Ở **Authorized JavaScript origins**, thêm `https://san-viec-gui-cv.vercel.app` và `https://phamk4412-alt.github.io`.
5. Chép Client ID vào web, bấm **Lưu** rồi **Kết nối Gmail**.

Google sẽ cảnh báo ứng dụng chưa xác minh, vì đây là project riêng của bạn. Mỗi lần kết nối có hiệu lực khoảng một giờ.

## Dữ liệu của bạn

- Hồ sơ, danh sách việc, file CV và các mã kết nối nằm trong trình duyệt, riêng theo từng địa chỉ web. Repo này không chứa dữ liệu cá nhân.
- Nội dung CV được gửi tới Gemini khi chấm điểm và soạn thư. Với gói miễn phí, Google có thể dùng nội dung đó để cải thiện sản phẩm.
- Đừng đưa API key vào mã nguồn hoặc commit.

## Lưu ý

AI có thể đọc sai email, hạn nộp hoặc link. Hãy mở tin gốc trước khi gửi. Chỉ gửi CV tới nơi đang đăng tuyển.

## Chạy trên máy

```bash
npx vercel dev
```

Muốn thử Gmail trên máy thì thêm địa chỉ hiện ra vào Authorized JavaScript origins.

## Cấu trúc

| File | Việc |
|---|---|
| `index.html` | Giao diện và luồng xử lý |
| `adapter.js` | Lưu dữ liệu, gọi Gemini, gọi Gmail API |
| `api/tim.js` | Lấy tin tuyển dụng thô |
