export const CAPACITY = 6
export const HOLD_MINUTES = 15 // payment reminder only: never cancels or frees a place
export type Status = 'Chờ thanh toán' | 'Đã xác nhận' | 'Đã hủy'
export interface Booking { date: string; session: number; participants: number; status: Status }

/** Every booking except "Đã hủy" holds places. */
export function reserved(all: Booking[], date: string, session: number) {
  return all
    .filter((b) => b.date === date && b.session === session && b.status !== 'Đã hủy')
    .reduce((n, b) => n + b.participants, 0)
}
export const remaining = (all: Booking[], date: string, session: number) =>
  Math.max(0, CAPACITY - reserved(all, date, session))

export function totals(prices: number[]) {
  const total = prices.reduce((a, b) => a + b, 0)
  const deposit = total / 2
  return { total, deposit, rest: total - deposit }
}

export const vnd = (n: number) => `${n.toLocaleString('vi-VN')} VNĐ`

/** Vietnamese mobile: 0xxxxxxxxx or +84xxxxxxxxx */
export const normalizePhone = (s: string) => s.replace(/[\s.-]/g, '').replace(/^\+?84/, '0')
export const validPhone = (s: string) => /^0[35789]\d{8}$/.test(normalizePhone(s))
