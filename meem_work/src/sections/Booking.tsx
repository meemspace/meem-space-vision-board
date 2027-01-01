import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ADDRESS, BANK, DATES, PACKAGES, SESSIONS, type PackageId } from '../data/content'
import { CAPACITY, HOLD_MINUTES, normalizePhone, remaining, totals, validPhone, vnd, type Booking } from '../lib/booking'
import { IS_DEMO, getBookings, submitBooking } from '../lib/bookingService'
import { H2, Photo, Wrap } from '../components/ui'

export interface Form { name: string; phone: string; count: number; date: string; session: number | null; packages: (PackageId | '')[] }
export const EMPTY: Form = { name: '', phone: '', count: 1, date: DATES[0].id, session: null, packages: [''] }
type Errors = Partial<Record<'name' | 'phone' | 'session' | 'packages', string>>

const Err = ({ id, msg }: { id: string; msg?: string }) => msg ? <p id={id} className="mt-1.5 text-sm font-semibold text-[#a3122b]">{msg}</p> : null

export default function BookingFlow({ form, setForm }: { form: Form; setForm: (f: (p: Form) => Form) => void }) {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [errors, setErrors] = useState<Errors>({})
  const [step, setStep] = useState<'edit' | 'review' | 'done'>('edit')
  const [notice, setNotice] = useState('')
  const [endsAt, setEndsAt] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [copied, setCopied] = useState('')
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => { getBookings().then(setBookings) }, [])
  useEffect(() => { if (!endsAt) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [endsAt])
  useEffect(() => { if (step !== 'edit') { panel.current?.focus({ preventScroll: true }); panel.current?.scrollIntoView({ block: 'start' }) } }, [step])

  const chosen = form.packages.filter((p): p is PackageId => p !== '')
  const sum = totals(chosen.map((p) => PACKAGES[p].price))
  const date = DATES.find((d) => d.id === form.date)!

  const patch = (p: Partial<Form>) => { setForm((f) => ({ ...f, ...p })); setStep('edit'); setEndsAt(0) }

  function setCount(n: number) {
    const count = Math.min(CAPACITY, Math.max(1, n))
    const packages = Array.from({ length: count }, (_, i) => form.packages[i] ?? '')
    const full = form.session !== null && remaining(bookings, form.date, form.session) < count
    setNotice(full ? 'Khung giờ bạn chọn không đủ chỗ cho số người mới. Vui lòng chọn khung giờ khác.' : '')
    patch({ count, packages, ...(full ? { session: null } : {}) })
  }

  function review(e: FormEvent) {
    e.preventDefault()
    const er: Errors = {}
    if (form.name.trim().length < 2) er.name = 'Bạn cho MeeM Space xin họ và tên nhé.'
    if (!validPhone(form.phone)) er.phone = 'Số Zalo chưa đúng. Vui lòng nhập 10 số, ví dụ 0901 234 567.'
    if (form.session === null || remaining(bookings, form.date, form.session) < form.count) er.session = 'Bạn chọn một khung giờ còn đủ chỗ nhé.'
    if (chosen.length !== form.count) er.packages = 'Vui lòng chọn kích thước bảng cho từng người tham gia.'
    setErrors(er)
    const first = Object.keys(er)[0]
    if (first) return document.getElementById('f-' + first)?.scrollIntoView({ block: 'center' })
    setStep('review')
  }

  async function finish() {
    await submitBooking({ name: form.name.trim(), phone: normalizePhone(form.phone), date: form.date, session: form.session!, packages: chosen })
    setNow(Date.now()); setEndsAt(Date.now() + HOLD_MINUTES * 60000); setStep('done')
  }

  const summaryText = () => [
    'Đăng ký workshop MY 2027 VISION BOARD', `Họ tên: ${form.name.trim()}`, `Zalo: ${normalizePhone(form.phone)}`,
    `Ngày: ${date.label}, ${SESSIONS[form.session!]}`, ...chosen.map((p, i) => `Người ${i + 1}: ${PACKAGES[p].size} - ${vnd(PACKAGES[p].price)}`),
    `Tổng: ${vnd(sum.total)} | Cọc 50%: ${vnd(sum.deposit)} | Còn lại: ${vnd(sum.rest)}`,
  ].join('\n')

  const copy = (key: string, text: string) => navigator.clipboard?.writeText(text).then(() => setCopied(key)).catch(() => setCopied('fail'))

  const left = Math.max(0, Math.round((endsAt - now) / 1000))

  const Money = () => (
    <dl aria-live="polite" className="space-y-1.5">
      <div className="flex justify-between gap-3"><dt>Số người</dt><dd>{form.count}</dd></div>
      <div className="flex justify-between gap-3"><dt>Tổng giá trị</dt><dd>{vnd(sum.total)}</dd></div>
      <div className="flex justify-between gap-3 border-y border-wine/25 py-2 text-lg font-semibold text-wine"><dt>Đặt cọc 50%</dt><dd>{vnd(sum.deposit)}</dd></div>
      <div className="flex justify-between gap-3"><dt>Trả tại workshop</dt><dd>{vnd(sum.rest)}</dd></div>
      {chosen.length < form.count && <p className="text-xs">Mới tính {chosen.length}/{form.count} người đã chọn kích thước.</p>}
    </dl>
  )

  return (
    <>
      <form noValidate onSubmit={review}>
        <section id="schedule" className="paper py-20 sm:py-28">
          <Wrap>
            <H2>Chọn khung giờ phù hợp</H2>
            <p className="mt-3 max-w-2xl">Mỗi ngày 6 khung giờ, mỗi khung 90 phút, tối đa 6 người.</p>
            {IS_DEMO && <p className="mt-4 inline-block border-l-4 border-sage bg-beige/70 px-4 py-2 text-sm"><strong>Dữ liệu minh họa.</strong> Tình trạng chỗ bên dưới chưa phải số chỗ thực tế.</p>}

            <div className="mt-8 grid gap-8 md:grid-cols-[14rem_1fr]">
              <div>
                <label htmlFor="count" className="font-semibold">Số lượng người tham gia</label>
                <div className="mt-2 flex">
                  <button type="button" className="btn btn-line !px-4" onClick={() => setCount(form.count - 1)} disabled={form.count <= 1} aria-label="Bớt một người">−</button>
                  <select id="count" className="field !w-20 text-center" value={form.count} onChange={(e) => setCount(+e.target.value)}>
                    {[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}
                  </select>
                  <button type="button" className="btn btn-line !px-4" onClick={() => setCount(form.count + 1)} disabled={form.count >= CAPACITY} aria-label="Thêm một người">+</button>
                </div>
                <p className="mt-2 text-xs">Tối đa 6 người mỗi lượt đăng ký.</p>
              </div>
              <div id="f-session">
                <fieldset>
                  <legend className="font-semibold">Ngày workshop</legend>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {DATES.map((d) => (
                      <label key={d.id} className={`cursor-pointer border px-2 py-3 text-center has-focus-visible:outline-2 ${form.date === d.id ? 'border-wine bg-wine text-ivory' : 'border-wine/30 bg-white'}`}>
                        <input type="radio" name="date" className="sr-only" checked={form.date === d.id} onChange={() => { setNotice(''); patch({ date: d.id, session: null }) }} />
                        <span className="block text-xs">{d.day}</span><span className="text-sm font-semibold sm:text-base">{d.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="mt-5">
                  <legend className="font-semibold">Khung giờ</legend>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {SESSIONS.map((time, i) => {
                      const r = remaining(bookings, form.date, i)
                      const off = r < form.count
                      const on = form.session === i
                      return (
                        <label key={time} className={`border p-4 has-focus-visible:outline-2 ${off ? 'cursor-not-allowed border-ink/15 bg-ink/5 text-ink/55' : on ? 'cursor-pointer border-wine bg-blush ring-2 ring-wine' : 'cursor-pointer border-wine/30 bg-white hover:border-wine'}`}>
                          <input type="radio" name="session" className="sr-only" disabled={off} checked={on} onChange={() => { setNotice(''); patch({ session: i }) }} />
                          <span className={`block font-semibold ${r === 0 ? 'line-through' : ''}`}>{time}</span>
                          <span className={`text-sm ${off ? '' : 'text-moss'}`}>{r === 0 ? 'Đã đủ chỗ' : off ? `Còn ${r} chỗ, không đủ cho ${form.count} người` : `Còn chỗ (${r}/6)`}</span>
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
                  <input id="name" autoComplete="name" className="field mt-2" value={form.name} onChange={(e) => patch({ name: e.target.value })} aria-invalid={!!errors.name} aria-describedby="e-name" />
                  <Err id="e-name" msg={errors.name} />
                </div>
                <div id="f-phone">
                  <label htmlFor="phone" className="font-semibold">Số điện thoại Zalo</label>
                  <input id="phone" type="tel" inputMode="tel" autoComplete="tel" className="field mt-2" value={form.phone} onChange={(e) => patch({ phone: e.target.value })} aria-invalid={!!errors.phone} aria-describedby="n-phone e-phone" />
                  <p id="n-phone" className="mt-2 text-sm">Vui lòng nhập chính xác số điện thoại Zalo để MeeM Space có thể liên hệ xác nhận đăng ký và thanh toán của bạn.</p>
                  <Err id="e-phone" msg={errors.phone} />
                </div>
                <p className="border-y border-wine/20 py-3 text-sm">
                  {form.count} người, {date.label}, {form.session === null ? 'chưa chọn khung giờ' : SESSIONS[form.session]}. <a href="#schedule" className="font-semibold text-wine underline">Đổi lịch</a>
                </p>
                <div id="f-packages" className="space-y-4">
                  {form.packages.map((sel, i) => (
                    <fieldset key={i}>
                      <legend className="font-semibold">Người tham gia {i + 1}</legend>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {Object.values(PACKAGES).map((p) => (
                          <label key={p.id} className={`cursor-pointer border p-3 text-sm has-focus-visible:outline-2 ${sel === p.id ? 'border-wine bg-blush ring-2 ring-wine' : 'border-wine/30 hover:border-wine'}`}>
                            <input type="radio" name={`pkg-${i}`} className="sr-only" checked={sel === p.id} onChange={() => patch({ packages: form.packages.map((x, j) => (j === i ? p.id : x)) })} />
                            <span className="block font-semibold">{p.size}</span>{vnd(p.price)}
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
                <button type="submit" className="btn btn-solid mt-6 w-full">Xem lại đăng ký</button>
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
                  <dt>Họ và tên</dt><dd className="font-semibold break-words">{form.name.trim()}</dd>
                  <dt>Zalo</dt><dd className="font-semibold">{normalizePhone(form.phone)}</dd>
                  <dt>Thời gian</dt><dd className="font-semibold">{date.label}, {SESSIONS[form.session!]}</dd>
                  <dt>Địa điểm</dt><dd>{ADDRESS}</dd>
                  {chosen.map((p, i) => <div key={i} className="contents"><dt>Người {i + 1}</dt><dd>{PACKAGES[p].size} — {vnd(PACKAGES[p].price)}</dd></div>)}
                </dl>
                <div className="mt-5 text-sm"><Money /></div>
                <p className="mt-4 text-sm">Sau khi được xác nhận, thông tin đăng ký sẽ được cố định và không hỗ trợ thay đổi. Nếu bạn chủ động hủy hoặc không thể tham gia, tiền cọc không được hoàn lại.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button type="button" className="btn btn-solid" onClick={finish}>{IS_DEMO ? 'Xem bước thanh toán' : 'Gửi đăng ký'}</button>
                  <a href="#register" className="btn btn-line" onClick={() => setStep('edit')}>Chỉnh sửa</a>
                </div>
              </div>
            )}
            {step === 'done' && (
              <div role="status" className="sheet mt-8 max-w-2xl border-t-4 border-sage p-6 sm:p-8">
                <h3 className="text-3xl">Đăng ký của bạn chưa được gửi đi</h3>
                <p className="mt-3 text-sm">Đây là bản xem trước: website chưa kết nối hệ thống đặt chỗ, nên chưa có chỗ nào được giữ. Bạn có thể sao chép thông tin và gửi cho MeeM Space qua Zalo.</p>
                <pre className="mt-4 overflow-x-auto bg-beige/60 p-4 text-xs whitespace-pre-wrap font-sans">{summaryText()}</pre>
                <button type="button" className="btn btn-line mt-3" onClick={() => copy('sum', summaryText())}>{copied === 'sum' ? 'Đã sao chép' : 'Sao chép thông tin'}</button>
                <p className="mt-5 border-t border-wine/20 pt-4 text-sm">
                  Nhắc thanh toán (minh họa): <strong className="tabular-nums text-wine text-xl">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</strong><br />
                  {left ? 'Thời gian giữ chỗ là 15 phút kể từ khi hoàn tất đăng ký.' : 'Đã qua 15 phút. Chỗ không tự hủy; MeeM Space sẽ kiểm tra và liên hệ.'}
                </p>
              </div>
            )}
          </div>

          {IS_DEMO && <p className="mt-8 max-w-2xl border-l-4 border-wine bg-blush/60 px-4 py-3 text-sm"><strong>Vui lòng chưa chuyển khoản từ bản xem trước này.</strong> Đăng ký trên trang chưa được ghi nhận. Hãy liên hệ MeeM Space để xác nhận còn chỗ trước khi đặt cọc.</p>}

          <div className="mt-8 grid items-start gap-8 md:grid-cols-[20rem_1fr]">
            <div className="sheet mx-auto w-full max-w-80 p-4">
              <Photo name="qr" ratio="1/1" alt={`Mã QR ${BANK.bank}, tài khoản ${BANK.account}`} slot="Mã QR Vietcombank chính thức" />
            </div>
            <div className="max-w-xl">
              <dl className="divide-y divide-wine/20 border-y border-wine/20">
                {[['Ngân hàng', BANK.bank], ['Chủ tài khoản', BANK.holder], ['Số tài khoản', BANK.account]].map(([k, v]) => (
                  <div key={k} className="flex flex-wrap justify-between gap-2 py-3"><dt>{k}</dt><dd className="font-semibold">{v}</dd></div>
                ))}
              </dl>
              <button type="button" className="btn btn-line mt-4" onClick={() => copy('acc', BANK.account)}>{copied === 'acc' ? 'Đã sao chép' : 'Sao chép số tài khoản'}</button>
              {copied === 'fail' && <p className="mt-2 text-sm">Không sao chép được. Bạn nhấn giữ vào nội dung để sao chép nhé.</p>}
              <p className="mt-6">Nội dung chuyển khoản: <strong>[Mã đăng ký] – {validPhone(form.phone) ? normalizePhone(form.phone) : '[Số điện thoại]'}</strong></p>
              <p className="text-xs">[Mã đăng ký] là ký hiệu tạm; mã thật sẽ do hệ thống đặt chỗ tạo ở giai đoạn 2.</p>
              <div className="mt-6 text-sm"><Money /></div>
            </div>
          </div>
        </Wrap>
      </section>
    </>
  )
}
