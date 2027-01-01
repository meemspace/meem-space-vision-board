import { ADDRESS } from '../data/content'
import { H2, Photo, Ribbon, Wrap } from '../components/ui'

export function Hero() {
  return (
    <section id="top" className="paper overflow-hidden pt-10 pb-20 sm:pt-16">
      <Wrap className="grid items-center gap-14 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <h1 className="text-[clamp(3.4rem,12vw,7rem)] !leading-[.92] tracking-tight">MY 2027<br />VISION BOARD</h1>
          <p className="hand mt-7 max-w-xl text-2xl leading-snug text-moss sm:text-3xl">Một năm mới. Một phiên bản mới. Một hành trình bắt đầu từ những điều bạn mong muốn.</p>
          <p className="mt-5 max-w-lg">Cho phép bản thân dừng lại một chút, nhìn lại những điều mình mong muốn và biến những giấc mơ của bạn thành một bảng vision board thật riêng cho năm 2027.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#register" className="btn btn-solid">ĐĂNG KÝ WORKSHOP</a>
            <a href="#about" className="btn btn-line">KHÁM PHÁ WORKSHOP</a>
          </div>
          <dl className="mt-9 grid gap-1 border-t border-wine/25 pt-5 text-sm">
            <div><dt className="sr-only">Ngày</dt><dd className="font-semibold">January 8–10, 2027</dd></div>
            <div><dt className="sr-only">Địa điểm</dt><dd>MeeM Space — {ADDRESS}</dd></div>
          </dl>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div className="gingham absolute -inset-4 rotate-3" aria-hidden />
          <div className="sheet relative -rotate-2 p-4 pb-16">
            <span className="tape -top-3 left-8 -rotate-6" aria-hidden />
            <Photo name="hero" ratio="4/5" alt="Vision board tại MeeM Space" slot="Ảnh thật của một Vision Board" />
            <p className="hand absolute bottom-4 left-6 text-3xl text-wine">dear 2027,</p>
          </div>
          <Ribbon className="absolute -top-8 -right-2 w-24 rotate-12 text-wine" />
          <p className="sheet hand absolute -bottom-8 -right-1 rotate-3 bg-blush! px-5 py-3 text-2xl text-wine">slow down &amp; dream</p>
        </div>
      </Wrap>
    </section>
  )
}

const STEPS = [
  ['Chọn hình ảnh', 'Lật xem bộ sưu tập và giữ lại những gì khiến bạn dừng lại.'],
  ['Sắp xếp ý tưởng', 'Đặt thử lên bảng, đổi chỗ cho đến khi thấy đúng là mình.'],
  ['Trang trí', 'Cắt, dán và thêm vật liệu trang trí theo phong cách riêng.'],
  ['Viết Manifest', 'Ghi lại mục tiêu, ước mơ và dự định cho năm 2027.'],
]

export function About() {
  return (
    <section id="about" className="bg-beige/70 py-20 sm:py-28">
      <Wrap>
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[.18em] text-moss">ABOUT THE WORKSHOP</p>
            <H2>Bắt đầu từ một trang giấy, viết nên hành trình bạn mong muốn.</H2>
          </div>
          <div className="space-y-4 lg:pt-8">
            <p>MY 2027 VISION BOARD là một buổi workshop sáng tạo dành cho bạn muốn dành thời gian nhìn lại những mục tiêu, ước mơ và dự định của mình trong năm mới.</p>
            <p>Thông qua việc lựa chọn hình ảnh, sắp xếp ý tưởng và trang trí theo phong cách riêng, bạn sẽ tạo nên một tấm Vision Board mang dấu ấn cá nhân — như một lời nhắc nhở về những điều bạn muốn hướng đến trong năm 2027.</p>
          </div>
        </div>
        <h3 className="mt-16 text-2xl">90 phút của bạn</h3>
        <ol className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className={`sheet relative p-6 ${i % 2 ? 'lg:translate-y-5 lg:rotate-1' : 'lg:-rotate-1'}`}>
              <span className="tape -top-3 left-1/2 -ml-11" aria-hidden />
              <span className="hand text-5xl text-wine/50">{i + 1}</span>
              <h3 className="mt-1 text-2xl">{t}</h3>
              <p className="mt-2 text-sm">{d}</p>
            </li>
          ))}
        </ol>
      </Wrap>
    </section>
  )
}

const ITEMS = [
  ['01', 'Image Collections', 'Bộ sưu tập hơn 200 hình ảnh và sticker với đa dạng chủ đề, phong cách, giúp bạn tự do lựa chọn và thể hiện những điều mình yêu thích.'],
  ['02', 'Your Creative Kit', 'Bộ dụng cụ sáng tạo riêng: Bảng trang trí theo kích thước bạn đã chọn, kéo, keo dán và các vật liệu trang trí được chuẩn bị đầy đủ.'],
  ['03', 'My 2027 Manifest', 'Một tờ My 2027 Manifest để bạn ghi lại những mục tiêu, ước mơ và dự định muốn thực hiện trong năm mới.'],
  ['04', 'Your Personal Vision Board', 'Hoàn thiện một tấm Vision Board mang phong cách và câu chuyện riêng của bạn.'],
]

export function Experience() {
  return (
    <section id="experience" className="paper py-20 sm:py-28">
      <Wrap className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <H2>Không chỉ là một buổi workshop, mà là một khoảng thời gian dành riêng cho chính bạn.</H2>
          <div className="sheet torn mt-8 -rotate-1 p-7">
            <p className="text-sm">Mỗi người tham gia nhận được</p>
            <p className="hand mt-2 text-3xl leading-tight text-wine">01 decorative vision board<br />01 My 2027 Manifest</p>
          </div>
        </div>
        <ol>
          {ITEMS.map(([n, t, d]) => (
            <li key={n} className="grid grid-cols-[4rem_1fr] gap-4 border-t border-wine/25 py-9 sm:grid-cols-[7rem_1fr]">
              <span className="hand text-5xl text-sage sm:text-7xl" aria-hidden>{n}</span>
              <div><h3 className="text-3xl">{t}</h3><p className="mt-3 max-w-lg">{d}</p></div>
            </li>
          ))}
        </ol>
      </Wrap>
    </section>
  )
}
