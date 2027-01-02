import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ADDRESS, BANK, DATES, PACKAGES, SESSIONS, type PackageId } from '../data/content'
import {
  CAPACITY,
  HOLD_MINUTES,
  normalizePhone,
  remaining,
  totals,
  validPhone,
  vnd,
  type Booking,
} from '../lib/booking'
import { getBookings, submitBooking, type SubmitResult } from '../lib/bookingService'
import { H2, Photo, Wrap } from '../components/ui'

export interface Form {
  name: string
  phone: string
  count: number
  date: string
  session: number | null
  packages: (PackageId | '')[]
}

export const EMPTY: Form = {
  name: '',
  phone: '',
  count: 1,
  date: DATES[0].id,
  session: null,
  packages: [''],
}

type Errors = Partial<Record<'name' | 'phone' | 'session' | 'packages', string>>
type Step = 'edit' | 'review' | 'done'
type SuccessfulResult = Extract<SubmitResult, { sent: true }>

const Err = ({ id, msg }: { id: string; msg?: string }) =>
  msg ? <p id={id} className="mt-1.5 text-sm font-semibold text-[#a3122b]">{msg}</p> : null

export default function BookingFlow({
  form,
  setForm,
}: {
  form: Form
  setForm: (f: (p: Form) => Form) => void
}) {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [bookingsLoading, setBookingsLoading] = useState(true)
  const [bookingsError, setBookingsError] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [step, setStep] = useState<Step>('edit')
  const [notice, setNotice] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [bookingResult, setBookingResult] = useState<SuccessfulResult | null>(null)
  const [endsAt, setEndsAt] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [copied, setCopied] = useState('')
  const panel = useRef<HTMLDivElement>(null)

  async function refreshBookings() {
    setBookingsLoading(true)
    setBookingsError('')
    try {
      const latest = await getBookings()
      setBookings(latest)
      return latest
    } catch (error) {
      setBookingsError(
        error instanceof Error ? error.message : 'Không thể tải tình trạng chỗ. Vui lòng thử lại.'
      )
      return null
    } finally {
      setBookingsLoading(false)
    }
  }

  useEffect(() => {
    void refreshBookings()
  }, [])

  useEffect(() => {
    if (!endsAt) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [endsAt])

  useEffect(() => {
    if (step !== 'edit') {
      panel.current?.focus({ preventScroll: true })
      panel.current?.scrollIntoView({ block: 'start' })
    }
  }, [step])

  const chosen = form.packages.filter((p): p is PackageId => p !== '')
  const sum = totals(chosen.map((p) => PACKAGES[p].price))
  const date = DATES.find((d) => d.id === form.date) ?? DATES[0]
  const selectedSession = form.session === null ? '' : SESSIONS[form.session]

  function patch(p: Partial<Form>) {
    setForm((current) => ({ ...current, ...p }))
    setStep('edit')
    setSubmitError('')
    setEndsAt(0)
  }

  function setCount(nextCount: number) {
    const count = Math.min(CAPACITY, Math.max(1, nextCount))
    const packages = Array.from({ length: count }, (_, index) => form.packages[index] ?? '')
    const isFull =
      form.session !== null && remaining(bookings, form.date, form.session) < count

    setNotice(
      isFull
        ? 'Khung giờ bạn chọn không đủ chỗ cho số người mới. Vui lòng chọn khung giờ khác.'
        : ''
    )
    patch({ count, packages, ...(isFull ? { session: null } : {}) })
  }

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Errors = {}

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Bạn cho MeeM Space xin họ và tên nhé.'
    }
    if (!validPhone(form.phone)) {
      nextErrors.phone = 'Số Zalo chưa đúng. Vui lòng nhập số điện thoại hợp lệ, ví dụ 0901 234 567.'
    }
    if (
      form.session === null ||
      bookingsLoading ||
      !!bookingsError ||
      remaining(bookings, form.date, form.session) < form.count
    ) {
      nextErrors.session = 'Bạn chọn một khung giờ còn đủ chỗ nhé. Vui lòng tải lại tình trạng chỗ nếu dữ liệu chưa tải được.'
    }
    if (chosen.length !== form.count) {
      nextErrors.packages = 'Vui lòng chọn kích thước bảng cho từng người tham gia.'
    }

    setErrors(nextErrors)
    const firstError = Object.keys(nextErrors)[0]
    if (firstError) {
      document.getElementById(`f-${firstError}`)?.scrollIntoView({ block: 'center' })
      return
    }

    setSubmitError('')
    setStep('review')
  }

  async function finish() {
    if (submitting || form.session === null) return

    setSubmitting(true)
    setSubmitError('')

    try {
      const result = await submitBooking({
        name: form.name.trim(),
        phone: normalizePhone(form.phone),
        date: form.date,
        session: form.session,
        packages: chosen,
      })

      if (!result.sent) {
        setSubmitError(result.message || 'Chưa thể gửi đăng ký. Vui lòng thử lại.')
        if (result.error === 'SLOT_FULL') {
          const latest = await refreshBookings()
          if (latest) {
            setNotice('Khung giờ vừa chọn không còn đủ chỗ. Vui lòng chọn khung giờ khác.')
            setStep('edit')
            setErrors((current) => ({ ...current, session: 'Khung giờ vừa chọn không còn đủ chỗ.' }))
          }
        }
        return
      }

      setBookingResult(result)
      setNow(Date.now())
      setEndsAt(Date.now() + HOLD_MINUTES * 60_000)
      setStep('done')
      setSubmitError('')
      await refreshBookings()
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Không thể kết nối máy chủ. Vui lòng thử lại.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const summaryText = () => [
    'Đăng ký workshop MY 2027 VISION BOARD',
    `Mã đăng ký: ${bookingResult?.code ?? ''}`,
    `Họ tên: ${form.name.trim()}`,
    `Zalo: ${normalizePhone(form.phone)}`,
    `Ngày: ${date.label}, ${selectedSession}`,
    ...chosen.map((p, index) => `Người ${index + 1}: ${PACKAGES[p].size} - ${vnd(PACKAGES[p].price)}`),
    `Tổng: ${vnd(bookingResult?.total ?? sum.total)}`,
    `Cọc 50%: ${vnd(bookingResult?.deposit ?? sum.deposit)}`,
    `Còn lại: ${vnd(bookingResult?.rest ?? sum.rest)}`,
    `Trạng thái: ${bookingResult?.status ?? 'Chờ thanh toán'}`,
  ].join('\n')

  async function copy(key: string, value: string) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(value)
      setCopied(key)
    } catch {
      setCopied('fail')
    }
  }

  const secondsLeft = Math.max(0, Math.ceil((endsAt - now) / 1000))

  const Money = () => (
    <dl aria-live="polite" className="space-y-1.5">
      <div className="flex justify-between gap-3"><dt>Số người</dt><dd>{form.count}</dd></div>
      <div className="flex justify-between gap-3"><dt>Tổng giá trị</dt><dd>{vnd(sum.total)}</dd></div>
      <div className="flex justify-between gap-3 border-y border-wine/25 py-2 text-lg font-semibold text-wine"><dt>Đặt cọc 50%</dt><dd>{vnd(sum.deposit)}</dd></div>
      <div className="flex justify-between gap-3"><dt>Trả tại workshop</dt><dd>{vnd(sum.rest)}</dd></div>
      {chosen.length < form.count && (
        <p className="text-xs">Mới tính {chosen.length}/{form.count} người đã chọn kích thước.</p>
      )}
    </dl>
  )

  return (
    <>
      <form noValidate onSubmit={review}>
        <section id="schedule" className="paper py-20 sm:py-28">
          <Wrap>
            <H2>Chọn khung giờ phù hợp</H2>
            <p className="mt-3 max-w-2xl">Mỗi ngày 6 khung giờ, mỗi khung 90 phút, tối đa 6 người.</p>

            <div className="mt-8 grid gap-8 md:grid-cols-[14rem_1fr]">
              <div>
                <label htmlFor="count" className="font-semibold">Số lượng người tham gia</label>
                <div className="mt-2 flex">
                  <button type="button" className="btn btn-line !px-4" onClick={() => setCount(form.count - 1)} disabled={form.count <= 1} aria-label="Bớt một người">−</button>
                  <select id="count" className="field !w-20 text-center" value={form.count} onChange={(event) => setCount(Number(event.target.value))}>
                    {[1, 2, 3, 4, 5, 6].map((number) => <option key={number} value={number}>{number}</option>)}
                  </select>
                  <button type="button" className="btn btn-line !px-4" onClick={() => setCount(form.count + 1)} disabled={form.count >= CAPACITY} aria-label="Thêm một người">+</button>
                </div>
                <p className="mt-2 text-xs">Tối đa 6 người mỗi lượt đăng ký.</p>
              </div>

              <div id="f-session">
                <fieldset>
                  <legend className="font-semibold">Ngày workshop</legend>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {DATES.map((item) => (
                      <label key={item.id} className={`cursor-pointer border px-2 py-3 text-center has-focus-visible:outline-2 ${form.date === item.id ? 'border-wine bg-wine text-ivory' : 'border-wine/30 bg-white'}`}>
                        <input type="radio" name="date" className="sr-only" checked={form.date === item.id} onChange={() => { setNotice(''); patch({ date: item.id, session: null }) }} />
                        <span className="block text-xs">{item.day}</span>
                        <span className="text-sm font-semibold sm:text-base">{item.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="mt-5">
                  <legend className="font-semibold">Khung giờ</legend>
                  {bookingsLoading && <p className="mt-2 text-sm" role="status">Đang tải tình trạng chỗ…</p>}
                  {bookingsError && (
                    <div className="mt-2 rounded border border-[#a3122b]/30 bg-white p-3 text-sm" role="alert">
                      <p>{bookingsError}</p>
                      <button type="button" className="mt-2 font-semibold text-wine underline" onClick={() => void refreshBookings()}>Tải lại tình trạng chỗ</button>
                    </div>
                  )}
                  <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {SESSIONS.map((time, index) => {
                      const placesLeft = remaining(bookings, form.date, index)
                      const unavailable = bookingsLoading || !!bookingsError || placesLeft < form.count
                      const selected = form.session === index
                      return (
                        <label key={time} className={`border p-4 has-focus-visible:outline-2 ${unavailable ? 'cursor-not-allowed border-ink/15 bg-ink/5 text-ink/55' : selected ? 'cursor-pointer border-wine bg-blush ring-2 ring-wine' : 'cursor-pointer border-wine/30 bg-white hover:border-wine'}`}>
                          <input type="radio" name="session" className="sr-only" disabled={unavailable} checked={selected} onChange={() => { setNotice(''); patch({ session: index }) }} />
                          <span className={`block font-semibold ${placesLeft === 0 ? 'line-through' : ''}`}>{time}</span>
                          <span className={`text-sm ${unavailable ? '' : 'text-moss'}`}>
                            {bookingsLoading ? 'Đang kiểm tra…' : bookingsError ? 'Chưa tải được dữ liệu' : placesLeft === 0 ? 'Đã đủ chỗ' : placesLeft < form.count ? `Còn ${placesLeft} chỗ, không đủ cho ${form.count} người` : `Còn chỗ (${placesLeft}/6)`}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>
                <p role="status" className="mt-2 text-sm font-semibold text-wine">{notice}</p>
                <Err id="e-session" msg={errors.session} />
              </div>
            </div>
          </Wrap>
        </section>

        <section id="register" className="bg-beige/70 py-20 sm:py-28">
          <Wrap className="grid gap-10 lg:grid-cols-[1.3fr_.7fr]">
            <div>
              <H2>Đăng ký trải nghiệm của bạn</H2>
              <p className="mt-3">Chỉ còn vài bước để bắt đầu hành trình sáng tạo cho năm 2027.</p>
              <div className="sheet mt-8 space-y-6 p-5 sm:p-8">
                <div id="f-name">
                  <label htmlFor="name" className="font-semibold">Họ và tên người đăng ký</label>
                  <input id="name" autoComplete="name" className="field mt-2" value={form.name} onChange={(event) => patch({ name: event.target.value })} aria-invalid={!!errors.name} aria-describedby="e-name" />
                  <Err id="e-name" msg={errors.name} />
                </div>
                <div id="f-phone">
                  <label htmlFor="phone" className="font-semibold">Số điện thoại Zalo</label>
                  <input id="phone" type="tel" inputMode="tel" autoComplete="tel" className="field mt-2" value={form.phone} onChange={(event) => patch({ phone: event.target.value })} aria-invalid={!!errors.phone} aria-describedby="n-phone e-phone" />
                  <p id="n-phone" className="mt-2 text-sm">Vui lòng nhập chính xác số điện thoại Zalo để MeeM Space có thể liên hệ xác nhận đăng ký và thanh toán của bạn.</p>
                  <Err id="e-phone" msg={errors.phone} />
                </div>
                <p className="border-y border-wine/20 py-3 text-sm">
                  {form.count} người, {date.label}, {form.session === null ? 'chưa chọn khung giờ' : selectedSession}. <a href="#schedule" className="font-semibold text-wine underline">Đổi lịch</a>
                </p>
                <div id="f-packages" className="space-y-4">
                  {form.packages.map((selectedPackage, index) => (
                    <fieldset key={index}>
                      <legend className="font-semibold">Người tham gia {index + 1}</legend>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {Object.values(PACKAGES).map((item) => (
                          <label key={item.id} className={`cursor-pointer border p-3 text-sm has-focus-visible:outline-2 ${selectedPackage === item.id ? 'border-wine bg-blush ring-2 ring-wine' : 'border-wine/30 hover:border-wine'}`}>
                            <input type="radio" name={`pkg-${index}`} className="sr-only" checked={selectedPackage === item.id} onChange={() => patch({ packages: form.packages.map((value, packageIndex) => packageIndex === index ? item.id : value) })} />
                            <span className="block font-semibold">{item.size}</span>{vnd(item.price)}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                  <Err id="e-packages" msg={errors.packages} />
                </div>
              </div>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="sheet torn p-7 text-sm">
                <h3 className="mb-4 text-2xl">Tạm tính</h3>
                <Money />
                <button type="submit" className="btn btn-solid mt-6 w-full" disabled={bookingsLoading || !!bookingsError}>
                  {bookingsLoading ? 'Đang tải tình trạng chỗ…' : 'Xem lại đăng ký'}
                </button>
              </div>
            </aside>
          </Wrap>
        </section>
      </form>

      <section id="payment" className="paper py-20 sm:py-28">
        <Wrap>
          <H2>Hoàn tất đăng ký</H2>
          <p className="mt-4 max-w-2xl">Bạn vui lòng thanh toán trước 50% tổng giá trị đơn đăng ký để giữ chỗ. 50% còn lại sẽ được thanh toán trực tiếp tại workshop.</p>

          <div ref={panel} tabIndex={-1} className="scroll-mt-20">
            {step === 'review' && (
              <div className="sheet mt-8 max-w-2xl border-t-4 border-wine p-6 sm:p-8">
                <h3 className="text-3xl">Kiểm tra lại đăng ký</h3>
                <dl className="mt-5 grid grid-cols-[7rem_1fr] gap-y-2 text-sm">
                  <dt>Họ và tên</dt><dd className="break-words font-semibold">{form.name.trim()}</dd>
                  <dt>Zalo</dt><dd className="font-semibold">{normalizePhone(form.phone)}</dd>
                  <dt>Thời gian</dt><dd className="font-semibold">{date.label}, {selectedSession}</dd>
                  <dt>Địa điểm</dt><dd>{ADDRESS}</dd>
                  {chosen.map((item, index) => <div key={index} className="contents"><dt>Người {index + 1}</dt><dd>{PACKAGES[item].size} — {vnd(PACKAGES[item].price)}</dd></div>)}
                </dl>
                <div className="mt-5 text-sm"><Money /></div>
                <p className="mt-4 text-sm">Sau khi được xác nhận, thông tin đăng ký sẽ được cố định và không hỗ trợ thay đổi. Nếu bạn chủ động hủy hoặc không thể tham gia, tiền cọc không được hoàn lại.</p>
                {submitError && <p role="alert" className="mt-4 border border-[#a3122b]/30 bg-white p-3 text-sm font-semibold text-[#a3122b]">{submitError}</p>}
                <div className="mt-5 flex flex-wrap gap-3">
                  <button type="button" className="btn btn-solid" onClick={() => void finish()} disabled={submitting}>
                    {submitting ? 'Đang gửi đăng ký…' : 'Xác nhận và gửi đăng ký'}
                  </button>
                  <a href="#register" className="btn btn-line" onClick={() => setStep('edit')}>Chỉnh sửa</a>
                </div>
                <p className="mt-3 text-xs">Vui lòng không bấm gửi nhiều lần. Nếu kết nối bị gián đoạn, bạn có thể thử lại; hệ thống dùng mã yêu cầu để hạn chế tạo booking trùng.</p>
              </div>
            )}

            {step === 'done' && bookingResult && (
              <div role="status" className="sheet mt-8 max-w-2xl border-t-4 border-sage p-6 sm:p-8">
                <p className="text-sm font-semibold uppercase tracking-wide text-moss">Đã ghi nhận đăng ký</p>
                <h3 className="mt-2 text-3xl">Cảm ơn bạn đã đăng ký!</h3>
                <p className="mt-3 text-sm">Hệ thống đã ghi nhận booking của bạn. MeeM Space sẽ kiểm tra thông tin và xác nhận thanh toán thủ công.</p>
                <div className="mt-5 rounded border border-wine/20 bg-white p-4 text-sm">
                  <div className="flex justify-between gap-3"><span>Mã đăng ký</span><strong className="break-all text-wine">{bookingResult.code}</strong></div>
                  <div className="mt-2 flex justify-between gap-3"><span>Trạng thái</span><strong>{bookingResult.status || 'Chờ thanh toán'}</strong></div>
                  <div className="mt-2 flex justify-between gap-3"><span>Số người</span><strong>{bookingResult.participants || form.count}</strong></div>
                  <div className="mt-2 flex justify-between gap-3"><span>Tổng giá trị</span><strong>{vnd(bookingResult.total ?? sum.total)}</strong></div>
                  <div className="mt-2 flex justify-between gap-3"><span>Đặt cọc 50%</span><strong>{vnd(bookingResult.deposit ?? sum.deposit)}</strong></div>
                  <div className="mt-2 flex justify-between gap-3"><span>Còn lại</span><strong>{vnd(bookingResult.rest ?? sum.rest)}</strong></div>
                </div>
                <button type="button" className="btn btn-line mt-4" onClick={() => void copy('sum', summaryText())}>{copied === 'sum' ? 'Đã sao chép thông tin' : 'Sao chép thông tin đăng ký'}</button>
                {copied === 'fail' && <p className="mt-2 text-sm">Không sao chép được tự động. Bạn có thể chọn và sao chép nội dung hiển thị.</p>}
                <div className="mt-5 border-t border-wine/20 pt-4 text-sm">
                  <p>Nhắc thanh toán: <strong className="text-xl tabular-nums text-wine">{String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:{String(secondsLeft % 60).padStart(2, '0')}</strong></p>
                  <p className="mt-1">Đây chỉ là đồng hồ nhắc thanh toán. Hết thời gian không làm booking tự hủy và không giải phóng chỗ. Chỗ chỉ được giải phóng khi MeeM Space cập nhật trạng thái thành “Đã hủy”.</p>
                </div>
              </div>
            )}
          </div>

          {step === 'done' && bookingResult && (
            <div className="mt-8 grid items-start gap-8 md:grid-cols-[20rem_1fr]">
              <div className="sheet mx-auto w-full max-w-80 p-4">
                <Photo name="qr" ratio="1/1" alt={`Mã QR ${BANK.bank}, tài khoản ${BANK.account}`} slot="Mã QR Vietcombank chính thức" />
              </div>
              <div className="max-w-xl">
                <dl className="divide-y divide-wine/20 border-y border-wine/20">
                  {[["Ngân hàng", BANK.bank], ["Chủ tài khoản", BANK.holder], ["Số tài khoản", BANK.account]].map(([label, value]) => (
                    <div key={label} className="flex flex-wrap justify-between gap-2 py-3"><dt>{label}</dt><dd className="font-semibold">{value}</dd></div>
                  ))}
                </dl>
                <button type="button" className="btn btn-line mt-4" onClick={() => void copy('acc', BANK.account)}>{copied === 'acc' ? 'Đã sao chép' : 'Sao chép số tài khoản'}</button>
                {copied === 'fail' && <p className="mt-2 text-sm">Không sao chép được. Bạn nhấn giữ vào nội dung để sao chép nhé.</p>}
                <p className="mt-6">Nội dung chuyển khoản: <strong>{bookingResult.code} – {normalizePhone(form.phone)}</strong></p>
                <p className="mt-2 text-sm">Vui lòng chuyển đúng số tiền đặt cọc hiển thị phía trên. Sau khi chuyển khoản, gửi ảnh xác nhận qua Instagram DM để MeeM Space kiểm tra thủ công.</p>
              </div>
            </div>
          )}
        </Wrap>
      </section>
    </>
  )
}
