// SPDX-License-Identifier: GPL-3.0-or-later
// Bản dịch tiếng Anh của module Hướng dẫn. Khóa = câu tiếng Việt gốc (như packages/shared/src/i18n/en).
// Để riêng trong module để chép sang app HOLO khác chỉ cần chép cả thư mục onboarding/.
const en: Record<string, string> = {
  // Giao diện chung
  'Hướng dẫn': 'Guide',
  'Hướng dẫn màn này': 'Guide for this screen',
  'Tiếp': 'Next',
  'Trước': 'Back',
  'Xong': 'Done',
  'Đóng': 'Close',
  'Bước {current}/{total}': 'Step {current}/{total}',
  'Xem': 'Start',
  'Xem lại': 'Replay',
  'Đã xem': 'Viewed',
  'Có cập nhật': 'Updated',
  'Mới': 'New',
  'Tất cả hướng dẫn': 'All guides',
  'Hướng dẫn từng bước': 'Step-by-step guides',
  'Bấm "Xem" để được chỉ từng bước ngay trên màn hình. Chỉ liệt kê các màn tài khoản của bạn được dùng.':
    'Click "Start" for an on-screen walkthrough. Only screens your account can use are listed.',
  'Hiện lại hướng dẫn cho người mới': 'Show beginner guides again',
  'Đã bật lại hướng dẫn cho người mới.': 'Beginner guides are back on.',
  'Bật hướng dẫn và mẹo trên màn hình': 'Show on-screen guides and tips',
  'Tắt thì không tự hiện hướng dẫn, ẩn nút ❓ và danh sách việc cần làm. Lưu riêng trên máy này cho tài khoản của bạn.':
    'When off, guides no longer start on their own and the ❓ button and to-do list are hidden. Saved on this device for your account.',
  'Hướng dẫn đang tắt. Bật lại để dùng nút ❓ và danh sách việc cần làm.': 'Guides are turned off. Turn them on to use the ❓ button and the to-do list.',
  'Hướng dẫn đã bị tắt khi đóng gói phần mềm.': 'Guides were disabled when this build was made.',
  'Hướng dẫn nhanh (văn bản)': 'Quick guide (text)',
  'Bản hướng dẫn dạng chữ hiện có bằng tiếng Việt.': 'The text guide is currently available in Vietnamese only.',
  'Không mở được hướng dẫn trên màn này.': 'Could not open the guide on this screen.',
  'Màn này chưa có hướng dẫn từng bước. Xem tất cả hướng dẫn?': 'This screen has no walkthrough yet. See all guides?',
  // Checklist
  'Việc cần làm để bắt đầu': 'Getting started',
  'Bấm một việc để được hướng dẫn từng bước.': 'Click a task for a step-by-step walkthrough.',
  '{done}/{total} việc': '{done}/{total} tasks',
  'Thu gọn': 'Collapse',
  'Mở rộng': 'Expand',
  'Ẩn': 'Hide',
  'Hiện danh sách việc cần làm': 'Show the to-do list',
  'Đã ẩn danh sách việc cần làm. Mở lại ở trang Hướng dẫn.': 'To-do list hidden. Reopen it from the Guide page.',
  'Tuyệt vời! Bạn đã hoàn thành các bước bắt đầu.': 'Great! You have finished getting started.',
  'Có gì mới': "What's new",
  'Điền thông tin quán': 'Fill in restaurant details',
  'Tạo thực đơn': 'Build your menu',
  'Khai báo khu vực và bàn': 'Set up areas and tables',
  'Tạo tài khoản nhân viên': 'Create staff accounts',
  'Mở bàn và gọi món đầu tiên': 'Open a table and place the first order',
  'Thanh toán bàn đầu tiên': 'Settle the first table',
  // Tour: Chào mừng
  'Chào mừng đến HOLO Eat': 'Welcome to HOLO Eat',
  'Bắt đầu': 'Start',
  'Làm quen menu, nút trợ giúp và cách xem lại hướng dẫn.': 'Get to know the menu, the help button and how to replay guides.',
  'Hướng dẫn sẽ đi lần lượt qua các màn bạn được dùng, theo thứ tự công việc trong quán. Bấm "Tiếp" để xem, "Bỏ qua" để dừng; mở lại và tiếp tục bất cứ lúc nào ở mục Hướng dẫn.':
    'The guide walks through the screens you can use, in the order work happens in the restaurant. Click "Next" to continue or "Skip" to stop; reopen and continue any time from Guide.',
  'Menu chính': 'Main menu',
  'Các màn của quán: sơ đồ bàn, bếp, ra đồ, thực đơn, khu vực và bàn, tổng quan... Bạn chỉ thấy các màn mà tài khoản được phép dùng.':
    'The restaurant screens: table map, kitchen, serving, menu, areas and tables, overview... You only see the screens your account may use.',
  'Cần trợ giúp?': 'Need help?',
  'Nút ❓ ở góc màn hình mở hướng dẫn từ màn đang xem đến hết, hoặc chỉ màn đó. Trang Hướng dẫn trong menu cho xem lại toàn bộ hoặc tiếp tục từ chỗ dừng.':
    'The ❓ button in the corner opens the guide from the current screen to the end, or for this screen only. The Guide page in the menu lets you replay everything or continue where you left off.',
  // Tour: Thông tin quán
  'Thông tin quán': 'Restaurant details',
  'Cài đặt quán': 'Restaurant settings',
  'Tên, địa chỉ, số điện thoại, múi giờ và tài khoản nhận chuyển khoản.': 'Name, address, phone, time zone and the bank account for transfers.',
  'Điền tên quán, địa chỉ, số điện thoại. Múi giờ dùng để tính ngày của đơn; để trống thì theo giờ của máy chạy phần mềm.':
    'Enter the restaurant name, address and phone. The time zone decides which day an order belongs to; leave it empty to use the clock of the computer running the software.',
  'Tài khoản nhận chuyển khoản': 'Bank account for transfers',
  'Nhập mã BIN ngân hàng (6 số theo chuẩn VietQR), số tài khoản và tên chủ tài khoản của quán.':
    "Enter the bank BIN (6 digits, VietQR standard), the account number and the account holder's name.",
  'Lưu thay đổi': 'Save changes',
  'Bấm "Lưu thay đổi" sau khi sửa. Việc này trong danh sách tự đánh dấu xong khi quán đã có số điện thoại hoặc địa chỉ.':
    'Click "Save changes" after editing. This task is ticked automatically once the restaurant has a phone number or address.',
  // Tour: Thực đơn
  'Thực đơn': 'Menu',
  'Nhóm món, món ăn, giá, tùy chọn (cỡ, độ cay, thêm topping), còn / hết món.': 'Categories, dishes, prices, options (size, spice level, extra toppings), in stock / sold out.',
  'Món ăn và nhóm món': 'Dishes and categories',
  'Tạo nhóm món trước (Khai vị, Món chính, Đồ uống...), rồi thêm món vào từng nhóm.': 'Create categories first (Starters, Mains, Drinks...), then add dishes to each one.',
  'Thêm món': 'Add a dish',
  'Mỗi món có giá, nhóm món và các tùy chọn có cộng thêm tiền (cỡ lớn, thêm trứng...). Trạm chế biến (Bếp, Bếp lạnh, Quầy bar) hiện trên màn bếp để biết ai làm món nào. Món hết nguyên liệu thì tắt "Còn hàng" để phục vụ không gọi được.':
    'Each dish has a price, a category and options that can add to the price (large size, extra egg...). The prep station (Kitchen, Cold kitchen, Bar) shows on the kitchen screen so everyone knows who makes what. When a dish runs out, turn off "Available" so waiters cannot order it.',
  // Tour: Khu vực và bàn
  'Khu vực và bàn': 'Areas and tables',
  'Khu vực & bàn': 'Areas & tables',
  'Khai báo khu vực (tầng, sân vườn, phòng riêng) và bàn của quán.': 'Set up areas (floors, garden, private rooms) and tables.',
  'Thêm khu vực trước (Tầng 1, Sân vườn, Phòng VIP...), rồi thêm bàn vào từng khu vực kèm số chỗ ngồi.':
    'Add areas first (Floor 1, Garden, VIP room...), then add tables to each area with their number of seats.',
  'Thêm mới': 'Add new',
  'Bấm để thêm khu vực hoặc bàn. Bàn tạm không dùng thì khóa lại thay vì xóa; bàn khóa không mở được trên sơ đồ.':
    'Click to add an area or a table. Lock tables you are not using instead of deleting them; locked tables cannot be opened on the map.',
  // Tour: Nhân viên
  'Nhân viên': 'Staff',
  'Tạo tài khoản cho quản lý, thu ngân, phục vụ, bếp, dọn bàn.': 'Create accounts for managers, cashiers, waiters, kitchen staff and bussers.',
  'Thêm tài khoản': 'Add an account',
  'Mỗi người một tài khoản đăng nhập. Chọn vai trò: quản lý, thu ngân, phục vụ, bếp hay dọn bàn; mỗi vai trò chỉ thấy các màn của mình.':
    'One login per person. Choose a role: manager, cashier, waiter, kitchen or busser; each role only sees its own screens.',
  'Danh sách nhân viên': 'Staff list',
  'Xem ai đăng nhập gần nhất. Người nghỉ việc thì bấm "Sửa", bỏ chọn "Đang hoạt động" để khóa tài khoản, lịch sử vẫn giữ nguyên.':
    'See who signed in most recently. When someone leaves, click "Edit" and untick "Active" to lock the account; their history is kept.',
  // Tour: Sơ đồ bàn
  'Sơ đồ bàn': 'Table map',
  'Xem bàn trống, đang phục vụ, chờ dọn; mở bàn, vào đơn, xác nhận dọn xong.': 'See free, occupied and to-clean tables; open a table, go to its order, confirm cleaning.',
  'Trạng thái bàn': 'Table status',
  'Màu cho biết bàn trống, đang phục vụ, chờ thanh toán (khách đã gọi tính tiền), chờ dọn hay tạm khóa. Sơ đồ tự cập nhật khi nhân viên khác thao tác.':
    'Colours show whether a table is free, being served, waiting for payment (guests asked for the bill), waiting to be cleaned or locked. The map updates itself when other staff make changes.',
  'Các bàn': 'Tables',
  'Bàn đang phục vụ hiện tạm tính, số khách và số món còn chờ bếp. Bàn khách vừa trả tiền chuyển sang chờ dọn: dọn xong bấm "Đã dọn xong" để mở lại cho khách mới.':
    'Occupied tables show the running total, the number of guests and dishes still waiting on the kitchen. A table that has just paid turns to "to clean": once cleaned, click "Cleaned" to free it for new guests.',
  // Tour: Gọi món
  'Mở bàn và gọi món': 'Open a table and order',
  'Gọi món': 'Ordering',
  'Mở bàn, chọn món theo từng đợt, gửi bếp, theo dõi món xong và đã ra, chuyển hoặc ghép bàn.':
    'Open a table, order in rounds, send to the kitchen, track dishes done and served, move or merge tables.',
  'Mở bàn để gọi món': 'Open a table to order',
  'Bấm một bàn trống, nhập số khách rồi "Mở bàn & gọi món"; bàn đang có khách thì bấm để vào đơn. Hướng dẫn tự đi tiếp khi màn gọi món mở ra.':
    'Click a free table, enter the number of guests, then "Open table & order"; click an occupied table to go to its order. The guide continues by itself when the ordering screen opens.',
  'Chọn món': 'Pick dishes',
  'Lọc theo nhóm món hoặc gõ tên để tìm, bấm món để thêm vào đợt mới. Món có tùy chọn sẽ hỏi thêm tùy chọn, số lượng và ghi chú (ít cay, không hành...).':
    'Filter by category or type a name, then click a dish to add it to the new round. Dishes with options ask for options, quantity and a note (less spicy, no onion...).',
  'Gửi bếp theo từng đợt': 'Send to the kitchen in rounds',
  'Món vừa chọn nằm ở "Đợt mới (chưa gửi)"; bấm "Gửi bếp" để bếp nhận. Mỗi đợt đánh số #1, #2... Món đã gọi hiện số suất xong và đã ra bàn; hủy món phải ghi lý do.':
    'Picked dishes wait in "New round (not sent)"; click "Send to kitchen" so the kitchen gets them. Rounds are numbered #1, #2... Ordered dishes show how many portions are done and served; cancelling a dish needs a reason.',
  'Chuyển bàn, ghép bàn': 'Move or merge tables',
  'Khách gọi tính tiền': 'Guest asks for the bill',
  'Bấm khi khách xin thanh toán: bàn hiện chờ thanh toán trên sơ đồ để thu ngân biết. Khách gọi thêm món thì bàn tự về đang phục vụ.':
    'Click when guests ask for the bill: the table shows as waiting for payment on the map so the cashier knows. If they order more, the table goes back to being served.',
  'Khách đổi chỗ thì chuyển sang bàn trống; đoàn đông thì ghép thêm bàn trống vào cùng một đơn.':
    'When guests change seats, move them to a free table; for a large group, merge another free table into the same order.',
  // Tour: Bếp
  'Màn hình bếp': 'Kitchen screen',
  'Bếp': 'Kitchen',
  'Xem món cần làm theo món hoặc theo bàn; báo xong từng suất.': 'See dishes to cook by dish or by table; mark each portion done.',
  'Theo món hoặc theo bàn': 'By dish or by table',
  'Theo món: gộp số suất cùng món của mọi bàn để nấu một lượt. Theo bàn: xem từng bàn còn món gì. Màn hình tự cập nhật khi phục vụ gửi món mới.':
    'By dish: portions of the same dish from all tables are grouped so you cook them in one go. By table: see what each table is still waiting for. The screen updates by itself when waiters send new dishes.',
  'Báo món xong': 'Mark dishes done',
  '"Ra 1" báo xong một suất, "Xong" báo xong cả dòng, "Ra hết" báo xong cả món hoặc cả bàn. Món xong chuyển sang màn Ra đồ để phục vụ mang ra bàn.':
    '"+1 done" marks one portion done, "Done" the whole line, "Serve all" the whole dish or table. Finished dishes move to the Serving screen for waiters to bring out.',
  // Tour: Ra đồ
  'Ra đồ': 'Serving',
  'Món bếp đã làm xong, chờ mang ra bàn.': 'Dishes the kitchen has finished, waiting to be brought to the table.',
  'Món sẵn sàng mang ra': 'Ready to serve',
  'Món bếp báo xong hiện ở đây kèm tên bàn. Mang ra rồi bấm "Đã mang ra"; đơn của bàn cập nhật số suất đã ra.':
    'Dishes the kitchen has finished appear here with the table name. Bring them out, then click "Served"; the table\'s order updates the served count.',
  // Tour: Thanh toán
  'Thanh toán': 'Payment',
  'Tính tiền bàn, giảm giá, thu nhiều hình thức, tiền thừa; bàn chuyển sang chờ dọn.': 'Bill a table, apply discounts, take several payment methods, give change; the table turns to "to clean".',
  'Chọn bàn cần tính tiền': 'Pick the table to bill',
  'Khách xin thanh toán: bấm vào bàn để mở đơn (phục vụ có thể bấm "Khách gọi tính tiền" trước để bàn hiện chờ thanh toán). Hướng dẫn tự đi tiếp khi đơn mở ra.':
    'When guests ask for the bill, click their table to open the order (waiters can click "Guest asks for the bill" first so the table shows as waiting for payment). The guide continues by itself when the order opens.',
  'Bấm Thanh toán': 'Click Payment',
  'Nút "Thanh toán" mở hóa đơn của bàn. Hướng dẫn tự đi tiếp khi hóa đơn hiện ra.': 'The "Payment" button opens the table\'s bill. The guide continues by itself when the bill appears.',
  'Giảm giá và tổng tiền': 'Discount and total',
  'Kiểm tra chi tiết món. Giảm giá chỉ người có quyền mới sửa được; tổng thanh toán tự tính lại. Còn món chưa mang ra thì có cảnh báo, vẫn thu được nếu khách yêu cầu.':
    'Check the items. Only staff with permission can change the discount; the total recalculates. If some dishes have not been served yet you get a warning, but you can still take payment if the guests ask.',
  'Hình thức thu': 'Payment methods',
  'Chọn tiền mặt, chuyển khoản hoặc thẻ; bấm + để tách nhiều hình thức trong một lần thu, "Điền đủ" để điền số còn thiếu. Khách đưa dư thì phần mềm tính tiền thừa.':
    'Choose cash, bank transfer or card; click + to split one payment across several methods, "Fill full" to enter the remaining amount. If guests hand over more, the software works out the change.',
  'Xác nhận thu': 'Confirm payment',
  'Bấm khi đã nhận đủ tiền. Đơn đóng lại, bàn chuyển sang chờ dọn trên sơ đồ.': 'Click once you have received the full amount. The order closes and the table turns to "to clean" on the map.',
  // Tour: Tổng quan
  'Tổng quan': 'Overview',
  'Việc cần làm để bắt đầu, doanh thu, lượt bàn, món bán chạy trong ngày.': "Getting-started tasks, today's revenue, table turns and best sellers.",
  'Danh sách 6 việc tự đánh dấu khi bạn làm xong (tính từ dữ liệu của quán). Bấm một việc để được hướng dẫn từng bước.':
    'A list of 6 tasks that tick themselves off as you complete them (based on your restaurant data). Click a task for a step-by-step walkthrough.',
  'Số liệu hôm nay': "Today's figures",
  'Doanh thu đã thu, số lượt bàn, số đơn đang mở và số món còn chờ bếp.': 'Revenue collected, table turns, open orders and dishes still waiting on the kitchen.',
  'Theo giờ và món bán chạy': 'By hour and best sellers',
  'Biết giờ nào đông khách và món nào bán chạy để chuẩn bị nguyên liệu, xếp người phục vụ.': 'See the busy hours and best-selling dishes so you can prepare ingredients and schedule staff.',
  // Hành trình
  'Đi lần lượt qua các màn của quán, từ cài đặt, thực đơn, bàn tới gọi món, bếp, ra đồ, thanh toán và xem tổng quan.':
    'Goes through the restaurant screens in order, from settings, menu and tables to ordering, kitchen, serving, payment and the overview.',
  'Hướng dẫn đầy đủ': 'Complete walkthrough',
  'Tiếp: {screen} →': 'Next: {screen} →',
  'Màn {screen}/{screens} · Bước {current}/{total}': 'Screen {screen}/{screens} · Step {current}/{total}',
  'Bỏ qua': 'Skip',
  'Dừng hướng dẫn': 'Stop the guide',
  'Xem toàn bộ từ đầu': 'Start from the beginning',
  'Tiếp tục từ chỗ dừng': 'Continue where you left off',
  'Đang dừng ở: {screen}': 'Stopped at: {screen}',
  'Từ màn này đến hết': 'From this screen to the end',
  'Chỉ màn này': 'This screen only',
  'Hướng dẫn theo từng màn': 'Guides by screen',
  'Xem lại một màn riêng lẻ.': 'Replay a single screen.',
  'Chạy liền mạch qua {n} màn; màn tài khoản của bạn không dùng sẽ tự bỏ qua.': 'Runs through {n} screens in one go; screens your account cannot use are skipped.',
};

export default en;
