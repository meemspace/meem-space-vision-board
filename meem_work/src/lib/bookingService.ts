import type { PackageId } from '../data/content'
import type { Booking } from './booking'

const API_URL = import.meta.env.VITE_APPS_SCRIPT_URL as string

export interface BookingRequest {
  name: string
  phone: string
  date: string
  session: number
  packages: PackageId[]
  note?: string
}

export type SubmitResult =
  | {
      sent: true
      code: string
      participants: number
      total: number
      deposit: number
      rest: number
      status: string
    }
  | {
      sent: false
      error: string
      message: string
      remaining?: number
    }

type BookingResponse = {
  sent: boolean
  bookings?: Booking[]
  error?: string
  message?: string
}

function ensureApiUrl() {
  if (!API_URL || !API_URL.includes('/exec')) {
    throw new Error('Chưa cấu hình URL Apps Script Web App.')
  }
}

function requestKey(req: BookingRequest) {
  return `meem_request_${JSON.stringify(req)}`
}

function getRequestId(req: BookingRequest) {
  const key = requestKey(req)
  let id = sessionStorage.getItem(key)

  if (!id) {
    id = crypto.randomUUID()
    sessionStorage.setItem(key, id)
  }

  return id
}

function jsonp<T>(url: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const callback = `meemCallback_${crypto.randomUUID().replace(/-/g, '')}`
    const script = document.createElement('script')
    const timeout = window.setTimeout(() => {
      cleanup()
      reject(new Error('Hết thời gian chờ dữ liệu từ hệ thống.'))
    }, 15000)

    function cleanup() {
      window.clearTimeout(timeout)
      delete (window as any)[callback]
      script.remove()
    }

    ;(window as any)[callback] = (data: T) => {
      cleanup()
      resolve(data)
    }

    script.onerror = () => {
      cleanup()
      reject(new Error('Không thể kết nối hệ thống booking.'))
    }

    script.src =
      `${url}?action=bookings&callback=${encodeURIComponent(callback)}`

    document.body.appendChild(script)
  })
}

export async function getBookings(): Promise<Booking[]> {
  ensureApiUrl()

  const result = await jsonp<BookingResponse>(API_URL)

  if (!result.sent || !Array.isArray(result.bookings)) {
    throw new Error(result.message || 'Không thể tải dữ liệu booking.')
  }

  return result.bookings
}

export async function submitBooking(
  req: BookingRequest
): Promise<SubmitResult> {
  ensureApiUrl()

  const key = requestKey(req)
  const requestId = getRequestId(req)

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        ...req,
        requestId,
      }),
      redirect: 'follow',
    })

    const raw = await response.text()
    let result: SubmitResult

    try {
      result = JSON.parse(raw)
    } catch {
      throw new Error(
        'Server trả về dữ liệu không hợp lệ. Vui lòng thử lại.'
      )
    }

    if (result.sent) {
      sessionStorage.removeItem(key)
    } else if (
      result.error === 'SLOT_FULL' ||
      result.error === 'INVALID_INPUT'
    ) {
      sessionStorage.removeItem(key)
    }

    return result
  } catch (error) {
    // Keep requestId after network errors so retry won't create
    // a second booking if the first request actually succeeded.
    return {
      sent: false,
      error: 'NETWORK_ERROR',
      message:
        error instanceof Error
          ? error.message
          : 'Không thể kết nối máy chủ. Vui lòng thử lại.',
    }
  }
}

export const IS_DEMO = false
