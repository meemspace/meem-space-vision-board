import { DEMO_BOOKINGS } from '../data/demoBookings'
import type { PackageId } from '../data/content'
import type { Booking } from './booking'

export interface BookingRequest { name: string; phone: string; date: string; session: number; packages: PackageId[] }
export type SubmitResult = { sent: true; code: string } | { sent: false }

/**
 * Phase 2: point these two functions at a Google Apps Script web app.
 * The script must re-check capacity inside LockService before appending a row,
 * and recompute prices itself; the browser values are not trusted.
 */
export const IS_DEMO = true
export async function getBookings(): Promise<Booking[]> { return DEMO_BOOKINGS }
export async function submitBooking(_req: BookingRequest): Promise<SubmitResult> { return { sent: false } }
