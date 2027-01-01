import { ADDRESS } from '../data/content'
import { H2, Wrap } from '../components/ui'

const POLICIES = [
  ['Đăng ký tham gia', 'Mỗi lượt đăng ký dành cho tối đa 06 người. Người đại diện có thể lựa chọn kích thước bảng riêng cho từng thành viên trong nhóm.'],
  ['Thanh toán đặt cọc', 'Bạn vui lòng thanh toán trước 50% tổng giá trị đơn đăng ký để giữ chỗ. 50% còn lại được thanh toán trực tiếp tại workshop.'],
  ['Thời gian giữ chỗ', 'Chỗ được giữ trong 15 phút kể từ khi hoàn tất đăng ký. Nếu chưa thanh toán trong thời gian này, MeeM Space có thể liên hệ để kiểm tra và hủy lượt giữ chỗ.'],
  ['Xác nhận thanh toán', 'Sau khi nhận được thanh toán, MeeM Space sẽ chủ động liên hệ qua Zalo để xác nhận đăng ký thành công. Vui lòng cung cấp đúng số điện thoại Zalo khi đăng ký.'],
  ['Thông tin đăng ký', 'Vui lòng kiểm tra kỹ ngày, giờ, số lượng người tham gia và kích thước bảng của từng thành viên trước khi hoàn tất đăng ký. Sau khi được xác nhận, thông tin đăng ký sẽ được cố định và không hỗ trợ thay đổi.'],
  ['Chính sách hủy và hoàn cọc', 'Trường hợp khách chủ động hủy hoặc không thể tham gia, khoản đặt cọc sẽ không được hoàn lại.'],
  ['Trải nghiệm workshop', 'Mỗi người tham gia được chuẩn bị đầy đủ vật liệu theo kích thước bảng đã chọn, cùng quyền tự do lựa chọn hình ảnh và phụ kiện trang trí có sẵn. Thành phẩm gồm 01 My 2027 Manifest và 01 Vision Board.'],
  ['Thời gian tham gia', 'Bạn vui lòng đến đúng giờ để có trọn vẹn trải nghiệm workshop. Trường hợp đến trễ, bạn vẫn có thể tham gia trong khoảng thời gian còn lại của buổi workshop. Tuy nhiên, workshop sẽ kết thúc theo lịch đã định để chuẩn bị cho lượt tiếp theo và bạn vẫn cần thanh toán đầy đủ 50% chi phí còn lại, không phụ thuộc vào thời gian tham gia thực tế.'],
]

export default function Policies() {
  return (
    <>
      <section className="bg-beige/70 py-20 sm:py-28">
        <Wrap className="max-w-3xl!">
          <H2>Chính sách đăng ký</H2>
          <div className="mt-8 border-b border-wine/25">
            {POLICIES.map(([t, d], i) => (
              <details key={t} open={i === 0} className="border-t border-wine/25">
                <summary className="flex items-center gap-4 py-4">
                  <span className="hand w-9 text-2xl text-moss">0{i + 1}</span>
                  <span className="flex-1 font-semibold">{t}</span>
                  <span className="plus text-2xl text-wine" aria-hidden>+</span>
                </summary>
                <p className="pb-5 pl-13">{d}</p>
              </details>
            ))}
          </div>
        </Wrap>
      </section>
      <footer className="bg-ink py-14 pb-28 text-center text-ivory lg:pb-14">
        <p className="hand text-4xl text-blush">MeeM Space</p>
        <p className="mt-3 px-5 text-sm">MY 2027 VISION BOARD, January 8–10, 2027<br />{ADDRESS}</p>
        <a href="#register" className="btn mt-6 border-blush! text-blush">ĐĂNG KÝ WORKSHOP</a>
      </footer>
    </>
  )
}
