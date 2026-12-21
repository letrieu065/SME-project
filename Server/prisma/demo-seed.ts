import 'dotenv/config';
import bcrypt from 'bcrypt';
import { prisma } from '../src/config/prisma';
import {
  AccountStatus,
  AttendanceStatus,
  ContractStatus,
  ContractType,
  EmployeeStatus,
  Gender,
  LeaveShift,
  PayrollStatus,
  PeriodStatus,
  RequestStatus,
  RequestType,
  Role,
} from '../src/generated/prisma/client';

const DEMO_PASSWORD = 'Demo@12345';
const DEMO_ACCOUNTS = [
  { mail: 'admin.demo@ptit.local', vaiTro: Role.ADMIN, ten: 'Admin Demo', chucVu: 'Quản trị hệ thống' },
  { mail: 'accountant.demo@ptit.local', vaiTro: Role.ACCOUNTANT, ten: 'Accountant Demo', chucVu: 'Kế toán trưởng' },
  { mail: 'hr.demo@ptit.local', vaiTro: Role.HR, ten: 'HR Demo', chucVu: 'Chuyên viên nhân sự' },
  { mail: 'manager.demo@ptit.local', vaiTro: Role.MANAGER, ten: 'Manager Demo', chucVu: 'Trưởng phòng Kỹ thuật' },
  { mail: 'employee.demo@ptit.local', vaiTro: Role.EMPLOYEE, ten: 'Employee Demo', chucVu: 'Nhân viên' },
] as const;

const DEPARTMENTS = [
  { maPB: 'PB_NS', tenPB: 'Phòng Nhân sự', moTa: 'Quản lý nhân sự, tuyển dụng và đào tạo' },
  { maPB: 'PB_KT', tenPB: 'Phòng Kế toán', moTa: 'Quản lý tài chính, kế toán và tiền lương' },
  { maPB: 'PB_KYT', tenPB: 'Phòng Kỹ thuật', moTa: 'Phát triển phần mềm và hạ tầng kỹ thuật' },
  { maPB: 'PB_KD', tenPB: 'Phòng Kinh doanh', moTa: 'Phát triển thị trường và chăm sóc khách hàng' },
  { maPB: 'PB_HC', tenPB: 'Phòng Hành chính', moTa: 'Quản trị văn phòng và hành chính tổng hợp' },
  { maPB: 'PB_MKT', tenPB: 'Phòng Marketing', moTa: 'Truyền thông, thương hiệu và digital marketing' },
  { maPB: 'PB_QA', tenPB: 'Phòng Đảm bảo chất lượng', moTa: 'Kiểm thử phần mềm và quản lý chất lượng' },
  { maPB: 'PB_DA', tenPB: 'Phòng Quản lý dự án', moTa: 'Điều phối tiến độ và nguồn lực dự án' },
  { maPB: 'PB_CSKH', tenPB: 'Phòng Chăm sóc khách hàng', moTa: 'Hỗ trợ kỹ thuật và giải đáp khách hàng' },
  { maPB: 'PB_RD', tenPB: 'Phòng Nghiên cứu & Phát triển', moTa: 'Nghiên cứu công nghệ mới và sản phẩm lõi' },
  { maPB: 'PB_PC', tenPB: 'Phòng Pháp chế', moTa: 'Tư vấn pháp lý và tuân thủ quy định' },
  { maPB: 'PB_ANTT', tenPB: 'Phòng An toàn thông tin', moTa: 'Bảo mật hệ thống và an ninh mạng' },
];

const FIRST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ'];
const MIDDLE_NAMES = ['Văn', 'Thị', 'Minh', 'Hoàng', 'Gia', 'Quốc', 'Thanh', 'Ngọc', 'Đức', 'Anh'];
const LAST_NAMES = ['An', 'Bình', 'Châu', 'Dũng', 'Giang', 'Hà', 'Hải', 'Hùng', 'Hương', 'Khang', 'Khánh', 'Lan', 'Linh', 'Long', 'Minh', 'Nam', 'Ngân', 'Ngọc', 'Phúc', 'Phương', 'Quân', 'Quang', 'Sơn', 'Tâm', 'Thảo', 'Thành', 'Trang', 'Trung', 'Tú', 'Tuấn', 'Uyên', 'Việt', 'Vy'];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function pad(n: number, width: number): string {
  return String(n).padStart(width, '0');
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const res: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    res.push(arr.slice(i, i + size));
  }
  return res;
}

function getWorkdaysInMonth(year: number, month: number): Date[] {
  const days: Date[] = [];
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(Date.UTC(year, month - 1, d));
    const dow = dt.getUTCDay();
    if (dow !== 0 && dow !== 6) {
      days.push(dt);
    }
  }
  return days;
}

async function main() {
  console.log('=== BẮT ĐẦU SEED DỮ LIỆU DEMO PTIT HRM ===');
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await prisma.$transaction(
    async (tx) => {
      // BƯỚC 3: XÓA DỮ LIỆU DEMO CŨ THEO ĐÚNG THỨ TỰ KHÓA NGOẠI
      console.log('1. Đang xóa dữ liệu nghiệp vụ cũ trong transaction...');
      await tx.luong.deleteMany({ where: { maNV: { not: '' } } });
      await tx.don.deleteMany({ where: { maDon: { not: '' } } });
      await tx.chamCong.deleteMany({ where: { maChamCong: { not: '' } } });
      await tx.kiCong.deleteMany({ where: { maKiCong: { not: '' } } });
      await tx.hopDong.deleteMany({ where: { maHopDong: { not: '' } } });
      await tx.taiKhoan.deleteMany({ where: { maNV: { not: '' } } });
      await tx.phongBan.updateMany({ where: { maPB: { not: '' } }, data: { truongPhongMaNV: null } });
      await tx.nhanVien.deleteMany({ where: { maNV: { not: '' } } });
      await tx.phongBan.deleteMany({ where: { maPB: { not: '' } } });

      // BƯỚC 4A: PHÒNG BAN (12 phòng ban)
      console.log('2. Đang tạo 12 phòng ban...');
      await tx.phongBan.createMany({ data: DEPARTMENTS });

      // BƯỚC 4B: NHÂN VIÊN & TÀI KHOẢN (360 nhân viên)
      // Phân bố: EMPLOYEE ~80% (288), MANAGER ~10% (36), HR ~5% (18), ACCOUNTANT ~3% (11), ADMIN ~2% (7)
      console.log('3. Đang tạo 360 nhân viên và tài khoản...');
      const totalEmployees = 360;
      const rolePool: Role[] = [
        ...Array(287).fill(Role.EMPLOYEE),
        ...Array(35).fill(Role.MANAGER),
        ...Array(17).fill(Role.HR),
        ...Array(10).fill(Role.ACCOUNTANT),
        ...Array(6).fill(Role.ADMIN),
      ]; // 355 + 5 demo accounts = 360

      const employeesData: any[] = [];
      const accountsData: any[] = [];
      const contractsData: any[] = [];

      const baseDate = new Date(Date.UTC(2026, 11, 1)); // 2026-12-01

      for (let i = 0; i < totalEmployees; i++) {
        const idx = i + 1;
        const maNV = `NV${pad(idx, 4)}`;
        const isDemo = i < DEMO_ACCOUNTS.length;
        const demo = isDemo ? DEMO_ACCOUNTS[i] : null;

        const vaiTro = demo ? demo.vaiTro : rolePool[i - DEMO_ACCOUNTS.length];
        const ten = demo
          ? demo.ten
          : `${FIRST_NAMES[i % FIRST_NAMES.length]} ${MIDDLE_NAMES[(i * 3) % MIDDLE_NAMES.length]} ${LAST_NAMES[(i * 7) % LAST_NAMES.length]}`;
        const mail = demo ? demo.mail : `nv${pad(idx, 4)}@ptit.local`;
        const cccd = `0010${pad(10000000 + idx, 8)}`;
        const soDienThoai = `09${pad(10000000 + idx, 8)}`;
        const gioiTinh = i % 3 === 0 ? Gender.NU : i % 15 === 0 ? Gender.KHAC : Gender.NAM;
        const maPB =
          vaiTro === Role.HR
            ? 'PB_NS'
            : vaiTro === Role.ACCOUNTANT
              ? 'PB_KT'
              : DEPARTMENTS[i % DEPARTMENTS.length].maPB;

        const chucVu = demo
          ? demo.chucVu
          : vaiTro === Role.ADMIN
            ? 'Quản trị viên'
            : vaiTro === Role.MANAGER
              ? 'Trưởng nhóm / Quản lý'
              : vaiTro === Role.HR
                ? 'Chuyên viên nhân sự'
                : vaiTro === Role.ACCOUNTANT
                  ? 'Kế toán viên'
                  : 'Nhân viên';

        const ngaySinh = new Date(Date.UTC(1985 + (i % 16), i % 12, 1 + (i % 28)));
        const ngayVaoLam = new Date(Date.UTC(2022 + (i % 4), i % 12, 1 + (i % 20)));

        employeesData.push({
          maNV,
          ten,
          cccd,
          mail,
          vaiTro,
          diaChi: `Số ${10 + (i % 190)} Đường Nguyễn Trãi, Hà Đông, Hà Nội`,
          gioiTinh,
          ngaySinh,
          soDienThoai,
          chucVu,
          ngayVaoLam,
          soPhepNamConLai: 12.0,
          soNguoiPhuThuoc: i % 4,
          trangThai: EmployeeStatus.DANG_LAM_VIEC,
          maPB,
        });

        accountsData.push({
          maNV,
          password: passwordHash,
          trangThai: AccountStatus.HOAT_DONG,
          soLanDangNhapSai: 0,
          tokenVersion: 0,
        });

        // BƯỚC 4C: HỢP ĐỒNG (1 hợp đồng HIEU_LUC cho mỗi nhân viên đang làm việc)
        const isIndefinite = i % 4 === 0;
        const loai = isIndefinite
          ? ContractType.KHONG_XAC_DINH_THOI_HAN
          : i % 10 === 0
            ? ContractType.THU_VIEC
            : ContractType.XAC_DINH_THOI_HAN;
        const ngayBatDauHD = new Date(ngayVaoLam);
        const ngayKetThucHD = isIndefinite
          ? null
          : new Date(Date.UTC(ngayVaoLam.getUTCFullYear() + 2, ngayVaoLam.getUTCMonth(), ngayVaoLam.getUTCDate()));
        const luongCoBan =
          vaiTro === Role.ADMIN || vaiTro === Role.MANAGER
            ? 25000000 + (i % 5) * 2000000
            : vaiTro === Role.ACCOUNTANT || vaiTro === Role.HR
              ? 16000000 + (i % 4) * 1500000
              : 10000000 + (i % 8) * 1000000;
        const phuCap = 1000000 + (i % 5) * 500000;

        contractsData.push({
          maHopDong: `HD${pad(idx, 5)}`,
          maNV,
          loai,
          ngayBatDau: ngayBatDauHD,
          ngayKetThuc: ngayKetThucHD,
          luongCoBan,
          phuCap,
          trangThai: ContractStatus.HIEU_LUC,
        });
      }

      await tx.nhanVien.createMany({ data: employeesData });
      await tx.taiKhoan.createMany({ data: accountsData });
      await tx.hopDong.createMany({ data: contractsData });

      // Gán trưởng phòng cho các phòng ban
      const managers = employeesData.filter((e) => e.vaiTro === Role.MANAGER);
      for (let d = 0; d < DEPARTMENTS.length && d < managers.length; d++) {
        await tx.phongBan.update({
          where: { maPB: DEPARTMENTS[d].maPB },
          data: { truongPhongMaNV: managers[d].maNV },
        });
      }

      // BƯỚC 4D: KỲ CÔNG (12 kỳ công gần nhất: 2026-01 .. 2026-12)
      console.log('4. Đang tạo 12 kỳ công...');
      const periodsData: any[] = [];
      const adminMaNV = employeesData[0].maNV;
      for (let m = 1; m <= 12; m++) {
        const year = 2026;
        const maKiCong = `${year}-${pad(m, 2)}`;
        const workdays = getWorkdaysInMonth(year, m);
        const isLocked = m <= 10; // 10 kỳ đã khóa, 2 kỳ mở
        periodsData.push({
          maKiCong,
          thang: m,
          nam: year,
          ngayBatDau: new Date(Date.UTC(year, m - 1, 1)),
          ngayKetThuc: new Date(Date.UTC(year, m, 0)),
          soCongChuan: workdays.length,
          trangThai: isLocked ? PeriodStatus.DA_KHOA : PeriodStatus.MO,
          nguoiChotMaNV: isLocked ? adminMaNV : null,
          thoiGianChot: isLocked ? new Date(Date.UTC(year, m, 1, 9, 0, 0)) : null,
        });
      }
      await tx.kiCong.createMany({ data: periodsData });

      // BƯỚC 4E: CHẤM CÔNG (8 tháng gần nhất: tháng 5..12/2026)
      console.log('5. Đang tạo dữ liệu chấm công (8 tháng)...');
      const attendanceData: any[] = [];
      const forgetAttendanceIds: { maChamCong: string; maNV: string; ngayLamViec: Date }[] = [];
      let attCounter = 1;

      for (let m = 5; m <= 12; m++) {
        const maKiCong = `2026-${pad(m, 2)}`;
        const workdays = getWorkdaysInMonth(2026, m);
        for (let eIdx = 0; eIdx < employeesData.length; eIdx++) {
          const emp = employeesData[eIdx];
          for (let dIdx = 0; dIdx < workdays.length; dIdx++) {
            const ngayLamViec = workdays[dIdx];
            const maChamCong = `CC${pad(attCounter++, 7)}`;
            const mod = (eIdx + dIdx + m) % 25;

            if (mod === 0) {
              // Vắng không phép / chưa chấm
              attendanceData.push({
                maChamCong,
                maNV: emp.maNV,
                maKiCong,
                ngayLamViec,
                checkinTime: null,
                checkOutTime: null,
                khoangCachCheckIn: null,
                trangThaiCheckIn: null,
                khoangCachCheckOut: null,
                trangThaiCheckOut: null,
                soGioLamViec: 0,
                soCong: 0,
                ot: 0,
                isDiMuon: false,
                isVeSom: false,
                trangThai: AttendanceStatus.VANG_KHONG_PHEP,
                ghiChu: 'Chưa chấm công',
              });
              if (forgetAttendanceIds.length < 400) {
                forgetAttendanceIds.push({ maChamCong, maNV: emp.maNV, ngayLamViec });
              }
            } else if (mod === 1) {
              // Sai vị trí
              const checkinTime = new Date(Date.UTC(2026, m - 1, ngayLamViec.getUTCDate(), 1, 0, 0));
              const checkOutTime = new Date(Date.UTC(2026, m - 1, ngayLamViec.getUTCDate(), 10, 0, 0));
              attendanceData.push({
                maChamCong,
                maNV: emp.maNV,
                maKiCong,
                ngayLamViec,
                checkinTime,
                checkOutTime,
                khoangCachCheckIn: 450.5,
                trangThaiCheckIn: AttendanceStatus.SAI_VI_TRI,
                khoangCachCheckOut: 420.0,
                trangThaiCheckOut: AttendanceStatus.SAI_VI_TRI,
                soGioLamViec: 8.0,
                soCong: 1.0,
                ot: 0,
                isDiMuon: false,
                isVeSom: false,
                trangThai: AttendanceStatus.SAI_VI_TRI,
                ghiChu: 'Ngoài bán kính GPS cho phép',
              });
            } else if (mod === 2) {
              // Công lỗi (quên checkout)
              const checkinTime = new Date(Date.UTC(2026, m - 1, ngayLamViec.getUTCDate(), 1, 5, 0));
              attendanceData.push({
                maChamCong,
                maNV: emp.maNV,
                maKiCong,
                ngayLamViec,
                checkinTime,
                checkOutTime: null,
                khoangCachCheckIn: 25.0,
                trangThaiCheckIn: AttendanceStatus.HOP_LE,
                khoangCachCheckOut: null,
                trangThaiCheckOut: null,
                soGioLamViec: 0,
                soCong: 0,
                ot: 0,
                isDiMuon: false,
                isVeSom: false,
                trangThai: AttendanceStatus.CONG_LOI,
                ghiChu: 'Thiếu dữ liệu check-out',
              });
              if (forgetAttendanceIds.length < 400) {
                forgetAttendanceIds.push({ maChamCong, maNV: emp.maNV, ngayLamViec });
              }
            } else {
              // Hợp lệ (có đi muộn, về sớm, OT)
              const isDiMuon = mod === 3;
              const isVeSom = mod === 4;
              const hasOT = mod === 5;
              const checkinHourUTC = isDiMuon ? 1 : 0; // 08:xx hoặc 07:xx giờ VN
              const checkinMin = isDiMuon ? 45 : 55;
              const checkoutHourUTC = hasOT ? 12 : isVeSom ? 9 : 10;
              const checkinTime = new Date(Date.UTC(2026, m - 1, ngayLamViec.getUTCDate(), checkinHourUTC, checkinMin, 0));
              const checkOutTime = new Date(Date.UTC(2026, m - 1, ngayLamViec.getUTCDate(), checkoutHourUTC, 30, 0));
              const ot = hasOT ? 2.0 : 0.0;
              attendanceData.push({
                maChamCong,
                maNV: emp.maNV,
                maKiCong,
                ngayLamViec,
                checkinTime,
                checkOutTime,
                khoangCachCheckIn: round2(10 + (mod % 40)),
                trangThaiCheckIn: AttendanceStatus.HOP_LE,
                khoangCachCheckOut: round2(12 + (mod % 35)),
                trangThaiCheckOut: AttendanceStatus.HOP_LE,
                soGioLamViec: isVeSom ? 7.0 : 8.0,
                soCong: 1.0,
                ot,
                isDiMuon,
                isVeSom,
                trangThai: AttendanceStatus.HOP_LE,
                ghiChu: null,
              });
            }
          }
        }
      }

      for (const batch of chunkArray(attendanceData, 2000)) {
        await tx.chamCong.createMany({ data: batch });
      }

      // BƯỚC 4F: ĐƠN TỪ (1.000 đơn)
      console.log('6. Đang tạo 1.000 đơn từ...');
      const requestsData: any[] = [];
      const usedEmpDates = new Set<string>();
      const reqTypes = [
        RequestType.NGHI_PHEP_NAM,
        RequestType.NGHI_OM,
        RequestType.XIN_DI_MUON_VE_SOM,
        RequestType.LAM_THEM_GIO_OT,
        RequestType.GIAI_TRINH_QUEN_CHAM_CONG,
      ];
      const reqStatuses = [RequestStatus.CHO_DUYET, RequestStatus.DA_DUYET, RequestStatus.TU_CHOI];
      const hrApprover = employeesData.find((e) => e.vaiTro === Role.HR)?.maNV ?? adminMaNV;

      let reqCounter = 1;
      for (let i = 0; i < 1000; i++) {
        const loai = reqTypes[i % reqTypes.length];
        const trangThai = reqStatuses[i % reqStatuses.length];
        let maNV = employeesData[i % employeesData.length].maNV;
        let ngayBatDau = new Date(Date.UTC(2026, 4 + (i % 8), 1 + (i % 25)));
        let maChamCong: string | null = null;

        if (loai === RequestType.GIAI_TRINH_QUEN_CHAM_CONG && forgetAttendanceIds.length > 0) {
          const item = forgetAttendanceIds[i % forgetAttendanceIds.length];
          maNV = item.maNV;
          ngayBatDau = item.ngayLamViec;
          maChamCong = item.maChamCong;
        }

        const key = `${maNV}_${ngayBatDau.toISOString().slice(0, 10)}`;
        if (usedEmpDates.has(key) && trangThai !== RequestStatus.TU_CHOI) {
          // Tránh trùng ngày cho đơn đang chờ duyệt hoặc đã duyệt
          ngayBatDau = new Date(Date.UTC(2026, 4 + ((i + 3) % 8), 1 + ((i + 7) % 25)));
        }
        usedEmpDates.add(`${maNV}_${ngayBatDau.toISOString().slice(0, 10)}`);

        requestsData.push({
          maDon: `DON${pad(reqCounter++, 6)}`,
          maNV,
          loai,
          ngayBatDau,
          ngayKetThuc: ngayBatDau,
          buoiNghi: LeaveShift.CA_NGAY,
          soNgayNghi: loai === RequestType.NGHI_PHEP_NAM || loai === RequestType.NGHI_OM ? 1.0 : 0.0,
          soGioOT: loai === RequestType.LAM_THEM_GIO_OT ? 2.0 : 0.0,
          lyDo: `Đơn ${loai} mẫu phục vụ kiểm thử hệ thống`,
          trangThai,
          maNguoiDuyet: trangThai === RequestStatus.CHO_DUYET ? null : hrApprover,
          lyDoTuChoi: trangThai === RequestStatus.TU_CHOI ? 'Không đủ điều kiện duyệt theo quy định' : null,
          ngayDuyet: trangThai === RequestStatus.CHO_DUYET ? null : new Date(),
          maChamCong,
        });
      }
      await tx.don.createMany({ data: requestsData });

      // BƯỚC 4G: BẢNG LƯƠNG (cho các kỳ đã khóa: 2026-01 .. 2026-10)
      console.log('7. Đang tạo bảng lương cho 10 kỳ đã khóa...');
      const accountantMaNV = employeesData.find((e) => e.vaiTro === Role.ACCOUNTANT)?.maNV ?? adminMaNV;
      const payrollData: any[] = [];
      const contractMap = new Map(contractsData.map((c) => [c.maNV, c]));

      for (const period of periodsData.filter((p) => p.trangThai === PeriodStatus.DA_KHOA)) {
        const congChuan = Number(period.soCongChuan);
        const payrollStatus =
          period.thang <= 8
            ? PayrollStatus.DA_CHI_TRA
            : period.thang === 9
              ? PayrollStatus.DA_DUYET
              : PayrollStatus.NHAP;

        for (const emp of employeesData) {
          const hd = contractMap.get(emp.maNV)!;
          const luongCoBan = Number(hd.luongCoBan);
          const phuCap = Number(hd.phuCap);
          const tongSoCong = congChuan;
          const tongGioOT = 4.0;
          const luongThoiGian = round2((luongCoBan / congChuan) * tongSoCong);
          const luongOT = round2((luongCoBan / (congChuan * 8)) * 1.5 * tongGioOT);
          const tongThuNhapGross = round2(luongThoiGian + phuCap + luongOT);
          const baoHiem = round2(luongCoBan * 0.105);
          const giamTruGiaCanh = round2(11000000 + emp.soNguoiPhuThuoc * 4400000);
          const thuNhapTinhThue = Math.max(0, round2(tongThuNhapGross - baoHiem - giamTruGiaCanh));
          const thue = round2(thuNhapTinhThue * 0.05);
          const luongThucNhan = Math.max(0, round2(tongThuNhapGross - baoHiem - thue));

          payrollData.push({
            maNV: emp.maNV,
            kiLuong: period.maKiCong,
            maHopDong: hd.maHopDong,
            congChuan,
            tongSoCong,
            tongGioOT,
            soNguoiPhuThuoc: emp.soNguoiPhuThuoc,
            luongCoBan,
            phuCap,
            luongThoiGian,
            luongOT,
            tongThuNhapGross,
            baoHiem,
            giamTruGiaCanh,
            thuNhapTinhThue,
            thue,
            luongThucNhan,
            trangThai: payrollStatus,
            nguoiTinhMaNV: accountantMaNV,
            nguoiDuyetMaNV: payrollStatus === PayrollStatus.NHAP ? null : adminMaNV,
            ngayDuyet: payrollStatus === PayrollStatus.NHAP ? null : new Date(),
          });
        }
      }

      for (const batch of chunkArray(payrollData, 1000)) {
        await tx.luong.createMany({ data: batch });
      }
    },
    { timeout: 120000 }
  );

  // BƯỚC 5: KIỂM TRA SAU KHI SEED
  console.log('\n=== BƯỚC 5: KIỂM TRA TOÀN VẸN DỮ LIỆU ===');
  const counts = {
    PhongBan: await prisma.phongBan.count(),
    NhanVien: await prisma.nhanVien.count(),
    TaiKhoan: await prisma.taiKhoan.count(),
    HopDong: await prisma.hopDong.count(),
    KiCong: await prisma.kiCong.count(),
    ChamCong: await prisma.chamCong.count(),
    Don: await prisma.don.count(),
    Luong: await prisma.luong.count(),
  };
  console.table(counts);

  const nvNoAccount = await prisma.nhanVien.count({ where: { taiKhoan: null } });
  const nvNoActiveContract = await prisma.nhanVien.count({
    where: { trangThai: EmployeeStatus.DANG_LAM_VIEC, hopDongs: { none: { trangThai: ContractStatus.HIEU_LUC } } },
  });
  const invalidRoles = await prisma.nhanVien.count({
    where: { vaiTro: { notIn: [Role.EMPLOYEE, Role.MANAGER, Role.HR, Role.ACCOUNTANT, Role.ADMIN] } },
  });

  console.log('Nhân viên không có tài khoản:', nvNoAccount);
  console.log('Nhân viên đang làm việc không có hợp đồng hiệu lực:', nvNoActiveContract);
  console.log('Bản ghi có Role không hợp lệ:', invalidRoles);

  // Kiểm tra đăng nhập 5 tài khoản demo
  for (const demo of DEMO_ACCOUNTS) {
    const nv = await prisma.nhanVien.findUnique({
      where: { mail: demo.mail },
      include: { taiKhoan: true },
    });
    const ok = nv?.taiKhoan ? await bcrypt.compare(DEMO_PASSWORD, nv.taiKhoan.password) : false;
    console.log(`Kiểm tra đăng nhập ${demo.mail} (${demo.vaiTro}): ${ok ? 'PASS' : 'FAIL'}`);
    if (!ok) throw new Error(`Tài khoản demo ${demo.mail} không xác thực được!`);
  }

  if (nvNoAccount > 0 || nvNoActiveContract > 0 || invalidRoles > 0) {
    throw new Error('Phát hiện lỗi toàn vẹn dữ liệu sau khi seed!');
  }

  console.log('\n=== TÀI KHOẢN DEMO (Mật khẩu chung: Demo@12345) ===');
  for (const demo of DEMO_ACCOUNTS) {
    console.log(`- ${demo.mail} / ${DEMO_PASSWORD} (${demo.vaiTro})`);
  }
  console.log('=== HOÀN TẤT SEED DỮ LIỆU DEMO ===');
}

main()
  .catch((err) => {
    console.error('LỖI SEED:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
