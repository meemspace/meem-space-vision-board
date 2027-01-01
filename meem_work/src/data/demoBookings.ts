import type { Booking } from '../lib/booking'

// DỮ LIỆU MINH HỌA — not real bookings. Phase 2 replaces this with Google Sheets rows.
export const DEMO_BOOKINGS: Booking[] = [
  { date: '2027-01-08', session: 1, participants: 6, status: 'Đã xác nhận' },
  { date: '2027-01-08', session: 4, participants: 4, status: 'Chờ thanh toán' },
  { date: '2027-01-09', session: 0, participants: 3, status: 'Đã xác nhận' },
  { date: '2027-01-09', session: 0, participants: 3, status: 'Chờ thanh toán' },
  { date: '2027-01-09', session: 2, participants: 5, status: 'Đã xác nhận' },
  { date: '2027-01-10', session: 3, participants: 6, status: 'Chờ thanh toán' },
]
