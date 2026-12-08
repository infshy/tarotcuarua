// Hằng số và hàm nhỏ dùng chung cho cửa hàng

/** 190000 -> "190.000 ₫" */
export const formatPrice = (vnd) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(vnd)

// Tên tiếng Việt của trạng thái đơn (khớp với OrderStatus.java)
export const ORDER_STATUS = { NEW: 'Mới', CONFIRMED: 'Đã xác nhận', DONE: 'Hoàn tất', CANCELLED: 'Đã hủy' }

// Ba tầm giá để khách lọc. `match` nhận giá và trả true nếu thuộc nhóm.
export const PRICE_TIERS = [
  { id: 'all', label: 'Tất cả', match: () => true },
  { id: 'nhap-mon', label: 'Nhập môn · dưới 300k', match: (p) => p < 300000 },
  { id: 'pho-bien', label: 'Phổ biến · 300k – 1 triệu', match: (p) => p >= 300000 && p < 1000000 },
  { id: 'suu-tam', label: 'Sưu tầm · từ 1 triệu', match: (p) => p >= 1000000 },
]
