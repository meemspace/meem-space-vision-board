import { PACKAGES, type PackageId } from '../data/content'
import { vnd } from '../lib/booking'
import { H2, Photo, Wrap } from '../components/ui'

export function Packages({ onPick }: { onPick: (id: PackageId) => void }) {
  return (
    <section id="packages" className="bg-blush/60 py-20 sm:py-28">
      <Wrap>
        <H2 className="text-center">Chọn kích thước phù hợp với bạn</H2>
        <p className="mx-auto mt-4 max-w-xl text-center">Đi theo nhóm? Mỗi người chọn một kích thước riêng, giá được tính theo từng người.</p>
        <div className="mx-auto mt-12 grid max-w-4xl gap-8 md:grid-cols-2">
          {Object.values(PACKAGES).map((p) => (
            <article key={p.id} className="sheet flex flex-col p-6 sm:p-8">
              {/* boards drawn to the same scale so the sizes can be compared */}
              <div className="flex h-56 items-end justify-center bg-beige/50 pb-4">
                <div style={{ width: p.w * 4.6, height: p.h * 4.6 }} className="gingham relative border-4 border-white shadow-md">
                  <span className="tape -top-3 left-1/2 -ml-11 scale-75" aria-hidden />
                  <span className="hand absolute inset-0 grid place-items-center text-2xl text-wine">{p.w} × {p.h}</span>
                </div>
              </div>
              <h3 className="mt-6 text-3xl">Package {p.id} — {p.size}</h3>
              <p className="mt-2 text-2xl font-semibold text-wine">{vnd(p.price)} <span className="text-sm font-normal text-ink">/ người</span></p>
              <ul className="mt-5 mb-7 divide-y divide-wine/15 text-sm">
                {[`01 bảng trang trí kích thước ${p.size}`, `${p.sheets} tờ hình ảnh theo chủ đề`, 'Kéo và keo dán', 'Vật liệu trang trí', '01 My 2027 Manifest', '01 phần Matcha Uji Nhật Bản'].map((x) => <li key={x} className="py-2">{x}</li>)}
              </ul>
              <a href="#register" onClick={() => onPick(p.id)} className="btn btn-solid mt-auto">Chọn {p.size}</a>
            </article>
          ))}
        </div>
      </Wrap>
    </section>
  )
}

export function Matcha() {
  return (
    <section className="bg-sage/45 py-20 sm:py-28">
      <Wrap className="grid items-center gap-12 md:grid-cols-2">
        <div className="sheet mx-auto w-full max-w-sm rotate-1 bg-ivory! p-4">
          <Photo name="matcha" ratio="3/4" alt="Matcha Uji tại MeeM Space" slot="Ảnh thật ly Matcha Uji" />
        </div>
        <div>
          <H2 className="hand !font-medium !text-moss sm:!text-6xl">A little Matcha moment</H2>
          <p className="mt-6 max-w-md text-lg">Mỗi khách tham gia sẽ được MeeM Space gửi tặng một phần Matcha Uji Nhật Bản để nhâm nhi trong lúc sáng tạo và tận hưởng khoảng thời gian thật thư giãn.</p>
        </div>
      </Wrap>
    </section>
  )
}

export function Popup() {
  return (
    <section id="popup" className="bg-wine py-20 text-ivory sm:py-28">
      <Wrap className="grid items-start gap-12 lg:grid-cols-2">
        <div>
          <H2 className="!text-blush">Make your New Year even more special.</H2>
          <div className="mt-6 space-y-4">
            <p>Ngoài trải nghiệm Vision Board, bạn còn có thể ghé thăm New Year Pop-up ngay tại MeeM Space — nơi quy tụ hơn 30 local brands với đa dạng sản phẩm thời trang, phụ kiện và nhiều món đồ thú vị dành cho các cô gái.</p>
            <p>Đặc biệt, đừng bỏ lỡ khu vực Clearance Sale với ưu đãi lên đến 50% và những mini game vui nhộn đang chờ bạn khám phá.</p>
            <p>Một buổi hẹn đầu năm thật xinh cùng hội bạn thân — vừa sáng tạo, vừa shopping và cùng nhau tận hưởng những điều thú vị!</p>
          </div>
          <dl className="mt-8 border-t border-ivory/30 text-sm">
            {[['Ngày', 'January 8–10, 2027'], ['Giờ', '09:00–20:00'], ['Địa điểm', '01 Thảo Điền, An Khánh, Ho Chi Minh City'], ['Thương hiệu', 'Hơn 30 local brands'], ['Ưu đãi', 'Clearance Sale lên đến 50%'], ['Hoạt động', 'Mini games và hoạt động tương tác']].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7.5rem_1fr] border-b border-ivory/30 py-2.5"><dt className="text-blush">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="mx-auto w-full max-w-lg bg-ivory p-3 text-ink">
          <Photo name="poster" ratio="4/5" alt="Poster chính thức New Year Pop-up tại MeeM Space, 8–10/01/2027" slot="Poster chính thức New Year Pop-up" />
        </div>
      </Wrap>
    </section>
  )
}
