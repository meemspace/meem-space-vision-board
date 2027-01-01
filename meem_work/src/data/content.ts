export const PACKAGES = {
  A: { id: 'A', size: '20 × 30 cm', w: 20, h: 30, price: 70000, sheets: '02' },
  B: { id: 'B', size: '30 × 40 cm', w: 30, h: 40, price: 80000, sheets: '03' },
} as const
export type PackageId = keyof typeof PACKAGES

export const DATES = [
  { id: '2027-01-08', label: '08/01/2027', day: 'Thứ Sáu' },
  { id: '2027-01-09', label: '09/01/2027', day: 'Thứ Bảy' },
  { id: '2027-01-10', label: '10/01/2027', day: 'Chủ Nhật' },
]

export const SESSIONS = ['09:00 – 10:30', '10:45 – 12:15', '13:00 – 14:30', '14:45 – 16:15', '16:30 – 18:00', '18:15 – 19:45']

export const BANK = { bank: 'Vietcombank', holder: 'NGUYEN THANH VY', account: '1017334610' }
export const ADDRESS = 'Số 1, Thảo Điền, An Khánh, TP. Hồ Chí Minh'
