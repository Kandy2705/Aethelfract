/* Aethelfract: lời thoại, ký ức hai mặt, nâng cấp. Sửa chữ và chỉ số ở đây. */
const MEM = {
  pride: ['Thị trưởng khen tôi giữa quảng trường, rồi ký tên ông lên cây cầu tôi xây.', 'Tôi đã thấy vết nứt trên cây cầu ấy. Tôi không nói, vì tiếng vỗ tay hay quá.'],
  greed: ['Anh Hai vay hết tiền cưới của tôi, hẹn một tuần. Đó là ba năm trước.', 'Tôi ghi sổ từng đồng. Tối nào cũng mở ra đọc, để thấy mình tốt hơn anh.'],
  lust: ['Nàng nói yêu tôi trước gương. Nàng chỉ nhìn vào gương.', 'Tôi chưa từng hỏi nàng muốn gì. Tôi chỉ hỏi nàng còn yêu tôi không.'],
  envy: ['Bạn thân nhất mặc áo của tôi, kể chuyện của tôi, và mọi người tin.', 'Cái áo đó tôi lấy của cậu ấy trước.'],
  gluttony: ['Cả làng ăn ở nhà tôi suốt mùa lụt. Hết lụt, không ai gõ cửa nữa.', 'Có một nhà không dám đến xin. Tôi biết. Tôi chờ họ phải mở lời.'],
  wrath: ['Cha đốt thuyền của tôi, vì tôi muốn rời hồ.', 'Đêm đó tôi đã khóa cửa nhà từ bên ngoài.'],
  sloth: ['Mẹ biết hết. Mẹ nằm quay mặt vào tường.', 'Mẹ gọi tôi ba lần trong đêm cuối. Tôi giả vờ ngủ.']
};
const INTRO = ['Đêm nay bạn lại ra hồ một mình.', 'Bảy người vừa ngồi chung mâm cơm với bạn. Không ai hỏi bạn đi đâu.', 'Rồi cần câu giật mạnh.', 'Thứ ở dưới nước gọi đúng tên bạn.'];
const WAKE = [['', 'Bạn tỉnh dậy, và không nhớ nổi mặt mình.'], ['Bóng Nước', 'Đừng sợ. Tôi là Bóng Nước. Tôi ở ngay dưới thuyền của bạn.'], ['Bóng Nước', 'Bảy người ăn cơm với bạn tối đó, mỗi người đang giữ một mảnh gương. Lấy lại đủ, bạn sẽ biết ai đã kéo bạn xuống.']];
/* mỗi lần trở về, Bóng Nước nói một đoạn; manh mối nằm ở đây */
const TALK = [
  ['Bạn về rồi. Tôi đếm được bốn mươi ba nhịp thở kể từ lúc bạn tắt.', 'Lần sau nhớ lướt xuyên qua đạn, đừng chạy vòng.'],
  ['Bạn có để ý không? Càng xuống sâu, bọn chúng càng giống người.', 'Đừng hỏi tôi vì sao. Tôi cũng từng không giống.'],
  ['Bạn mời tôi lên thuyền à?', 'Tôi không lên được. Cứ coi như tôi sợ nước đi.'],
  ['Hồi nhỏ bạn hay nhường em họ con diều đẹp nhất.', 'Ủa, bạn chưa kể tôi nghe chuyện đó sao?'],
  ['Mỗi khi bạn nuốt một tội, mặt nước lạnh thêm một chút.', 'Tôi không trách. Tôi chỉ là người thấy lạnh trước.'],
  ['Bạn soi đèn xuống đi. Thấy thuyền, thấy trăng, thấy bạn.', 'Bạn không thấy tôi, đúng không? Tôi không có hình phản chiếu.'],
  ['Có một ký ức bạn cứ đọc lướt qua. Quay lại chỗ đó đi.', 'Gương nào cũng có mặt sau.'],
  ['Họ có xin lỗi bạn không?', 'Bạn có xin lỗi họ không?'],
  ['Nếu ai đó bị bỏ lại dưới này rất lâu, bạn nghĩ họ có quyền kéo người khác xuống không?', 'Tôi hỏi cho vui thôi.'],
  ['Tối đó bạn đã định về. Tôi biết. Tôi nghe bạn thu dây câu.', 'Chỉ cần chậm một chút nữa là bạn đi mất.'],
  ['Bạn gần đủ mảnh rồi. Tự nhiên tôi thấy không vui như tôi tưởng.'],
  ['Khi bạn thấy mặt tôi, làm ơn đừng quay đi.']
];
const TRUTH = [['Bóng Nước', 'Tôi là phần tử tế bạn bỏ lại dưới này, vì mang theo nó thì đau quá.'], ['Bóng Nước', 'Bạn cứ sống tiếp mà không có tôi, rồi gọi thứ còn lại là người tốt.'], ['Bóng Nước', 'Tôi kéo bạn xuống, vì tôi muốn được nhìn thấy một lần. Giờ bạn quyết định đi.']];
const ENDS = {
  forgive: ['Tha thứ', 'Đưa tay kéo nó lên thuyền.', '#ffcf7a', 'Chiếc thuyền chìm xuống một chút vì thêm một người. Mặt hồ lặng đi, và lần đầu tiên bạn nhớ ra mặt mình.', [[1.12, 1.0, .82], [.05, .025, 0], 1.15]],
  revenge: ['Báo thù', 'Lấy bảy mảnh gương và bỏ nó lại.', '#ff5a44', 'Bạn trở về với bảy mảnh gương sắc. Cả làng khen bạn thay đổi nhiều quá. Không ai nhìn xuống hồ nữa.', [[1.1, .55, .5], [.05, 0, 0], 1.2]],
  end: ['Tự hủy', 'Đập vỡ tấm gương, để Soulmere khép lại.', '#b6c6ce', 'Tấm gương vỡ, và vùng hồ khép lại như chưa từng có. Câu chuyện dừng ở đây, không ai còn nhớ để kể.', [[.42, .46, .52], [0, .005, .015], 0]]
};
const POWER = {
  pride: ['Mưa thương vàng', 'Mười ngọn thương rơi quanh con trỏ.'], greed: ['Bàn tay vàng', 'Hóa vàng quái quanh bạn: đứng yên, đau hơn, rơi nhiều giọt nhớ hơn.'], lust: ['Người trong gương', 'Một phân thân nhử đòn và bắn thay bạn.'],
  envy: ['Cướp lấy', 'Biến mọi viên đạn địch trên sân thành của bạn.'], gluttony: ['Hố đói', 'Mở hố đen hút quái vào giữa.'], wrath: ['Hàng cột lửa', 'Lửa phun thành hàng theo hướng ngắm.'], sloth: ['Ngưng đọng', 'Mọi thứ đứng yên ba giây, trừ bạn.']
};
const SYS = { guong: ['Gương', '#9fe3ff', 'Quái chết bắn ra mảnh gương'], lua: ['Lửa', '#ff8a3a', 'Lửa cháy mạnh gấp đôi'], nuoc: ['Nước', '#5fc9d8', 'Quái bị chậm có thể đóng băng'], bong: ['Bóng', '#c79bff', 'Chí mạng mạnh thêm một nửa'] };
/* id: [tên, hệ, tối đa, mô tả, đường vẽ 24x24] */
const UPS = {
  nay: ['Đạn nảy', 'guong', 3, 'Đòn trúng sẽ nảy sang một quái gần đó.', 'M3 18 9 6l5 9 7-10M16 5h5v5'],
  tia: ['Thêm tia', 'guong', 2, 'Mỗi lần đánh bắn thêm một tia.', 'M4 20 10 4M10 21 14 3M16 20l4-14'],
  khien: ['Khiên gương', 'guong', 1, 'Chặn một đòn. Hồi lại sau 14 giây.', 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 7v10'],
  phan: ['Dội lại', 'guong', 1, 'Lướt xuyên đạn sẽ hất đạn về phía địch.', 'M4 6h9a5 5 0 0 1 0 10H6M10 12l-4 4 4 4'],
  lung: ['Mảnh sau lưng', 'guong', 2, 'Mỗi đòn đánh bắn thêm một mảnh về phía sau.', 'M12 12 4 5M12 12l8 7M8 5H4v4M16 19h4v-4'],
  cuoc: ['Dây cước ngắn', 'guong', 3, 'Kỹ năng và sức mạnh hồi nhanh hơn 18%.', 'M12 4a8 8 0 1 0 8 8M12 7v5l4 2'],
  dau: ['Dầu đèn', 'lua', 3, 'Đòn đánh đốt quái trong 3 giây.', 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 3-5 6-11z'],
  no: ['Nổ dây chuyền', 'lua', 2, 'Quái chết sẽ nổ tung.', 'M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3'],
  vet: ['Vệt than', 'lua', 1, 'Lướt để lại đường lửa.', 'M3 19c3-6 5 2 8-4s4 2 10-9M4 21h16'],
  tim: ['Khêu bấc', 'lua', 3, 'Đánh nhanh hơn 15%.', 'M5 12l5-5v3h9v4h-9v3z'],
  gian: ['Lửa giận', 'lua', 2, 'Mỗi máu đã mất tăng 8% sát thương.', 'M12 21C5 16 3 12 3 9a4 4 0 0 1 9-2 4 4 0 0 1 9 2c0 3-2 7-9 12zM12 8l-2 4h4l-2 4'],
  soi: ['Ký ức sôi', 'lua', 2, 'Tuyệt kỹ nạp nhanh hơn 35%.', 'M6 20h12M7 16c0-5 10-5 10-10M12 16c0-4 5-5 5-8M8 6v2'],
  song: ['Sóng ngầm', 'nuoc', 2, 'Cứ sáu đòn đánh thì dội ra một vòng sóng.', 'M12 12m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M12 12m-8 0a8 8 0 1 0 16 0 8 8 0 1 0-16 0'],
  lanh: ['Nước lạnh', 'nuoc', 2, 'Đòn đánh làm chậm quái.', 'M12 3v18M4 7l16 10M20 7 4 17'],
  set: ['Sét trên hồ', 'nuoc', 3, 'Đòn đánh có thể phóng sét sang ba quái.', 'M13 2 5 13h6l-1 9 9-12h-6z'],
  xiet: ['Dòng xiết', 'nuoc', 2, 'Chạy nhanh hơn 10%, lướt hồi nhanh hơn 20%.', 'M3 8h11M3 12h15M3 16h9M15 5l6 7-6 7'],
  suoi: ['Mạch ngầm', 'nuoc', 3, 'Thêm 1 máu tối đa và hồi 2 máu.', 'M12 21C5 16 3 12 3 9a4 4 0 0 1 9-2 4 4 0 0 1 9 2c0 3-2 7-9 12z'],
  mua: ['Mưa nhớ', 'nuoc', 2, 'Nhặt được thêm 35% giọt nhớ.', 'M8 3c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6zM16 11c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6z'],
  yeu: ['Điểm yếu', 'bong', 3, 'Thêm 15% cơ hội chí mạng.', 'M12 12m-8 0a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 2v6M12 16v6M2 12h6M16 12h6'],
  hut: ['Hút hồn', 'bong', 2, 'Cứ mười hai quái hạ được thì hồi 1 máu.', 'M12 4a8 8 0 0 0-8 8v7l3-2 2 2 3-2 3 2 2-2 3 2v-7a8 8 0 0 0-8-8zM9 11v1M15 11v1'],
  xuyen: ['Xuyên thấu', 'bong', 3, 'Đòn đánh xuyên thêm một quái, cận chiến rộng hơn.', 'M2 12h18M15 7l6 5-6 5M8 6v12M12 8v8'],
  ca: ['Cá hồn', 'bong', 3, 'Một con cá hồn bơi quanh bạn và cắn quái.', 'M3 12c4-6 10-6 14 0-4 6-10 6-14 0zM17 12l5-4v8zM7 11v1'],
  no_: ['Nợ máu', 'bong', 2, 'Tăng 35% sát thương, mất 1 máu tối đa.', 'M12 3v11M8 10l4 5 4-5M5 20h14'],
  cuoi: ['Hơi thở cuối', 'bong', 1, 'Mỗi vùng thoát chết một lần với 1 máu.', 'M12 3a6 6 0 0 1 6 6c0 3-2 4-2 7H8c0-3-2-4-2-7a6 6 0 0 1 6-6zM9 20h6']
};
const PERM = {
  mau: ['Mạn thuyền dày', 'Bắt đầu với thêm 1 máu', 3, 50], dam: ['Lưỡi câu sắc', 'Thêm 8% sát thương', 4, 50], ne: ['Đáy thuyền trơn', 'Lướt hồi nhanh hơn 8%', 3, 40], soi: ['Đèn lớn hơn', 'Tuyệt kỹ nạp nhanh hơn 15%', 3, 50],
  nhat: ['Vợt lưới', 'Nhặt thêm 15% giọt nhớ', 3, 40], doi: ['Bộ bài cũ', 'Đổi thẻ nâng cấp 1 lần mỗi lượt', 2, 80], dau: ['Hành trang', 'Bắt đầu với 1 nâng cấp', 1, 150], song: ['Dây cứu', 'Sống lại 1 lần mỗi lượt', 1, 260]
};
const MODS = { day: ['Nước cuộn', 'Đạn địch nhanh hơn 25%'], dong: ['Đông khách', 'Quái nhiều hơn một nửa'], kinh: ['Da kính', 'Bạn và quái đều gây gấp đôi sát thương'], dem: ['Đêm dài', 'Tuyệt kỹ nạp nhanh gấp đôi, kỹ năng hồi chậm'], may: ['Mùa nước lên', 'Thẻ nâng cấp hiện bốn lá'] };
