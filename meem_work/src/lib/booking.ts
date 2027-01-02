export const CAPACITY = 6
export const HOLD_MINUTES = 15 // payment reminder only: never cancels or frees a place
export type Status = 'Chờ thanh toán' | 'Đã xác nhận' | 'Đã hủy'
export interface Booking {
  date: string
  session: number
  participants: number
  status: Status | string
}

/** Only Pending Payment and Confirmed bookings occupy capacity. */
export function reserved(all: Booking[], date: string, session: number) {
  return all
    .filter(
      (booking) =>
        booking.date === date &&
        booking.session === session &&
        (booking.status === 'Chờ thanh toán' || booking.status === 'Đã xác nhận')
    )
    .reduce((count, booking) => count + (Number(booking.participants) || 0), 0)
}

export const remaining = (all: Booking[], date: string, session: number) =>
  Math.max(0, CAPACITY - reserved(all, date, session))

export function totals(prices: number[]) {
  const total = prices.reduce((sum, price) => sum + price, 0)
  // All package prices are multiples of 10,000, so the 50% deposit is an integer.
  const deposit = Math.round(total * 0.5)
  return { total, deposit, rest: total - deposit }
}

export const vnd = (amount: number) => `${amount.toLocaleString('vi-VN')} VNĐ`

/** Vietnamese mobile: 0xxxxxxxxx or +84xxxxxxxxx */
export const normalizePhone = (value: string) =>
  value.replace(/[\s.-]/g, '').replace(/^\+?84/, '0')

export const validPhone = (value: string) =>
  /^0[35789]\d{8}$/.test(normalizePhone(value))
