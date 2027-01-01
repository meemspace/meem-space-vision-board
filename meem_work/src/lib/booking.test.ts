import assert from 'node:assert/strict'
import { remaining, totals, validPhone, type Booking } from './booking.ts'

const b = (participants: number, status: Booking['status']): Booking => ({ date: 'd', session: 0, participants, status })
assert.equal(remaining([b(3, 'Chờ thanh toán'), b(2, 'Đã xác nhận')], 'd', 0), 1)
assert.equal(remaining([b(6, 'Đã hủy')], 'd', 0), 6)
assert.equal(remaining([b(5, 'Đã xác nhận'), b(4, 'Chờ thanh toán')], 'd', 0), 0)
assert.deepEqual(totals([70000]), { total: 70000, deposit: 35000, rest: 35000 })
assert.deepEqual(totals([80000]), { total: 80000, deposit: 40000, rest: 40000 })
assert.deepEqual(totals([70000, 80000, 70000]), { total: 220000, deposit: 110000, rest: 110000 })
assert.ok(validPhone('0901 234 567') && validPhone('+84901234567'))
assert.ok(!validPhone('12345') && !validPhone('0201234567'))
console.log('booking tests passed')
