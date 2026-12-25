# Aethelfract

Game chạy thẳng trên trình duyệt PC. Không cần build, không cần server riêng, không cần cài gì.

## Chạy thử trên máy

Giải nén rồi mở `index.html` bằng Chrome, Edge hoặc Firefox. Cần có mạng để tải font chữ, không có mạng game vẫn chạy với font mặc định.

## Đưa lên web

`index.html` phải nằm ở thư mục ngoài cùng, giữ nguyên thư mục `img` và `vendor`.

- **itch.io:** tạo project mới, chọn loại HTML, tải file zip lên, tick ô chơi trên trình duyệt, đặt khung 1280 x 720 và bật nút toàn màn hình.
- **GitHub Pages:** đưa các file này lên một repo public, vào Settings, Pages, chọn nhánh `main` và thư mục gốc.
- **Netlify:** kéo thả thư mục đã giải nén vào trang Netlify Drop.

## File nào làm gì

| File | Chứa gì |
| --- | --- |
| `index.html` | Khung trang, giao diện, CSS |
| `story.js` | Lời thoại, ký ức, 24 nâng cấp, giá mở khóa |
| `actors.js` | Chỉ số, chiêu và hình của 5 nhân vật, hình quái |
| `bosses.js` | Hình và cách đánh của 8 boss |
| `zones.js` | Cảnh, ánh sáng, vật cản từng vùng |
| `game.js` | Luật chơi, đòn đánh, camera, lưu tiến trình |
| `engine.js` | Đổ bóng, phản chiếu, viền mực, hiệu ứng gương vỡ |
| `vendor/three.min.js` | Thư viện Three.js r128, giấy phép MIT |
| `img/` | Ảnh các vùng và nhân vật |

## Chỉnh nhanh

- Máu boss: tìm `function startBoss` trong `game.js`.
- Số quái mỗi đợt: tìm `function nextWave` trong `game.js`.
- Máu, tốc độ, sát thương nhân vật: đầu file `actors.js`.

Tiến trình của người chơi lưu trong trình duyệt của họ (localStorage, khóa `aethelfract`).
