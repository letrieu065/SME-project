import 'dotenv/config';
import bcrypt from 'bcrypt';
import prisma, { pool } from '../src/config/prisma';
import {
  ContractStatus,
  ContractType,
  EmployeeStatus,
  Gender,
  Role,
} from '../src/generated/prisma/client';

async function main() {
  const defaultPassword = 'Password@123';
  const hashedPassword = await bcrypt.hash(defaultPassword, 10);

  // 1. Phòng ban mẫu
  const departments = [
    { maPB: 'PB-BGD', tenPB: 'Ban Giám đốc', moTa: 'Điều hành chiến lược doanh nghiệp' },
    { maPB: 'PB-HR', tenPB: 'Phòng Nhân sự', moTa: 'Quản lý hồ sơ nhân sự, chấm công và tiền lương' },
    { maPB: 'PB-KT', tenPB: 'Phòng Kế toán', moTa: 'Xử lý chốt công và bảng lương' },
    { maPB: 'PB-IT', tenPB: 'Phòng Kỹ thuật', moTa: 'Phát triển và vận hành hệ thống phần mềm' },
  ];

  for (const dept of departments) {
    await prisma.phongBan.upsert({
      where: { maPB: dept.maPB },
      update: { tenPB: dept.tenPB, moTa: dept.moTa },
      create: dept,
    });
  }

  // 2. Nhân viên & Tài khoản mẫu (đồng bộ với Client/src/data/authMock.ts)
  const sampleUsers = [
    {
      maNV: 'NV000',
      ten: 'Nguyễn Văn Kế Toán',
      cccd: '079080000000',
      mail: 'accountant@ptit.edu.vn',
      vaiTro: Role.ACCOUNTANT,
      diaChi: 'Số 11 Nguyễn Đình Chiểu, Quận 1, TP.HCM',
      gioiTinh: Gender.NAM,
      ngaySinh: new Date('1982-05-15'),
      soDienThoai: '0912345699',
      chucVu: 'Kế toán',
      ngayVaoLam: new Date('2020-01-01'),
      soPhepNamConLai: 12,
      soNguoiPhuThuoc: 2,
      trangThai: EmployeeStatus.DANG_LAM_VIEC,
      maPB: 'PB-KT',
      hopDong: {
        maHopDong: 'HD-NV000-2024',
        loai: ContractType.KHONG_XAC_DINH_THOI_HAN,
        ngayBatDau: new Date('2024-01-01'),
        luongCoBan: 35000000,
        phuCap: 5000000,
      },
    },
    {
      maNV: 'NV001',
      ten: 'Quản trị Nhân sự',
      cccd: '079090000001',
      mail: 'admin@ptit.edu.vn',
      vaiTro: Role.ADMIN,
      diaChi: 'Số 97 Man Thiện, TP. Thủ Đức, TP.HCM',
      gioiTinh: Gender.NU,
      ngaySinh: new Date('1992-08-20'),
      soDienThoai: '0912345678',
      chucVu: 'Quản trị hệ thống & Nhân sự',
      ngayVaoLam: new Date('2022-03-01'),
      soPhepNamConLai: 12,
      soNguoiPhuThuoc: 1,
      trangThai: EmployeeStatus.DANG_LAM_VIEC,
      maPB: 'PB-HR',
      hopDong: {
        maHopDong: 'HD-NV001-2024',
        loai: ContractType.KHONG_XAC_DINH_THOI_HAN,
        ngayBatDau: new Date('2024-01-01'),
        luongCoBan: 22000000,
        phuCap: 2500000,
      },
    },
    {
      maNV: 'NV003',
      ten: 'Trần Thị Nhân Sự',
      cccd: '079094000003',
      mail: 'hr@ptit.edu.vn',
      vaiTro: Role.HR,
      diaChi: 'Số 15 Lê Văn Việt, TP. Thủ Đức, TP.HCM',
      gioiTinh: Gender.NU,
      ngaySinh: new Date('1995-11-10'),
      soDienThoai: '0912345679',
      chucVu: 'Chuyên viên Nhân sự',
      ngayVaoLam: new Date('2023-06-15'),
      soPhepNamConLai: 12,
      soNguoiPhuThuoc: 0,
      trangThai: EmployeeStatus.DANG_LAM_VIEC,
      maPB: 'PB-HR',
      hopDong: {
        maHopDong: 'HD-NV003-2024',
        loai: ContractType.XAC_DINH_THOI_HAN,
        ngayBatDau: new Date('2024-06-15'),
        ngayKetThuc: new Date('2027-06-15'),
        luongCoBan: 16000000,
        phuCap: 1500000,
      },
    },
    {
      maNV: 'NV010',
      ten: 'Lê Minh Trưởng Phòng',
      cccd: '079091000010',
      mail: 'manager@ptit.edu.vn',
      vaiTro: Role.MANAGER,
      diaChi: 'Số 20 Võ Văn Ngân, TP. Thủ Đức, TP.HCM',
      gioiTinh: Gender.NAM,
      ngaySinh: new Date('1991-04-12'),
      soDienThoai: '0912345688',
      chucVu: 'Trưởng phòng Kỹ thuật',
      ngayVaoLam: new Date('2021-09-01'),
      soPhepNamConLai: 12,
      soNguoiPhuThuoc: 1,
      trangThai: EmployeeStatus.DANG_LAM_VIEC,
      maPB: 'PB-IT',
      hopDong: {
        maHopDong: 'HD-NV010-2024',
        loai: ContractType.KHONG_XAC_DINH_THOI_HAN,
        ngayBatDau: new Date('2024-01-01'),
        luongCoBan: 26000000,
        phuCap: 3000000,
      },
    },
    {
      maNV: 'NV002',
      ten: 'Nguyễn Hoàng Nhân Viên',
      cccd: '079098000002',
      mail: 'user1@company.com',
      vaiTro: Role.EMPLOYEE,
      diaChi: 'Số 52 Đỗ Xuân Hợp, TP. Thủ Đức, TP.HCM',
      gioiTinh: Gender.NAM,
      ngaySinh: new Date('1998-09-25'),
      soDienThoai: '0900000001',
      chucVu: 'Kỹ sư Phần mềm',
      ngayVaoLam: new Date('2024-02-01'),
      soPhepNamConLai: 12,
      soNguoiPhuThuoc: 0,
      trangThai: EmployeeStatus.DANG_LAM_VIEC,
      maPB: 'PB-IT',
      hopDong: {
        maHopDong: 'HD-NV002-2024',
        loai: ContractType.XAC_DINH_THOI_HAN,
        ngayBatDau: new Date('2024-02-01'),
        ngayKetThuc: new Date('2027-02-01'),
        luongCoBan: 15000000,
        phuCap: 1200000,
      },
    },
  ];

  for (const item of sampleUsers) {
    const { hopDong, ...nvData } = item;

    await prisma.nhanVien.upsert({
      where: { maNV: nvData.maNV },
      update: {
        ten: nvData.ten,
        mail: nvData.mail,
        vaiTro: nvData.vaiTro,
        chucVu: nvData.chucVu,
        maPB: nvData.maPB,
        trangThai: nvData.trangThai,
      },
      create: nvData,
    });

    await prisma.taiKhoan.upsert({
      where: { maNV: nvData.maNV },
      update: {
        password: hashedPassword,
        trangThai: 'HOAT_DONG',
        soLanDangNhapSai: 0,
        maOTP: null,
        thoiGianHetHanOTP: null,
      },
      create: {
        maNV: nvData.maNV,
        password: hashedPassword,
        trangThai: 'HOAT_DONG',
        soLanDangNhapSai: 0,
      },
    });

    await prisma.hopDong.upsert({
      where: { maHopDong: hopDong.maHopDong },
      update: {
        luongCoBan: hopDong.luongCoBan,
        phuCap: hopDong.phuCap,
        trangThai: ContractStatus.HIEU_LUC,
      },
      create: {
        maHopDong: hopDong.maHopDong,
        maNV: nvData.maNV,
        loai: hopDong.loai,
        ngayBatDau: hopDong.ngayBatDau,
        ngayKetThuc: 'ngayKetThuc' in hopDong ? hopDong.ngayKetThuc : null,
        luongCoBan: hopDong.luongCoBan,
        phuCap: hopDong.phuCap,
        trangThai: ContractStatus.HIEU_LUC,
      },
    });
  }

  // 3. Gán Trưởng phòng cho PB-IT
  await prisma.phongBan.update({
    where: { maPB: 'PB-IT' },
    data: { truongPhongMaNV: 'NV010' },
  });

  // 4. Seed Kỳ công (KiCong) các tháng 10, 11, 12 năm 2026
  const periods = [
    {
      maKiCong: '2026-10',
      thang: 10,
      nam: 2026,
      ngayBatDau: new Date('2026-10-01'),
      ngayKetThuc: new Date('2026-10-31'),
      soCongChuan: 22,
      trangThai: 'DA_KHOA' as const,
      nguoiChotMaNV: 'NV001',
      thoiGianChot: new Date('2026-11-02T09:00:00Z'),
    },
    {
      maKiCong: '2026-11',
      thang: 11,
      nam: 2026,
      ngayBatDau: new Date('2026-11-01'),
      ngayKetThuc: new Date('2026-11-30'),
      soCongChuan: 21,
      trangThai: 'DA_KHOA' as const,
      nguoiChotMaNV: 'NV001',
      thoiGianChot: new Date('2026-12-02T09:00:00Z'),
    },
    {
      maKiCong: '2026-12',
      thang: 12,
      nam: 2026,
      ngayBatDau: new Date('2026-12-01'),
      ngayKetThuc: new Date('2026-12-31'),
      soCongChuan: 23,
      trangThai: 'MO' as const,
      nguoiChotMaNV: null,
      thoiGianChot: null,
    },
  ];

  const savedPeriodIds: Record<string, string> = {};
  for (const p of periods) {
    const saved = await prisma.kiCong.upsert({
      where: { thang_nam: { thang: p.thang, nam: p.nam } },
      update: { trangThai: p.trangThai, soCongChuan: p.soCongChuan },
      create: p,
    });
    savedPeriodIds[p.maKiCong] = saved.maKiCong;
  }

  // 5. Seed Chấm công (ChamCong) cho các nhân viên hiện có trong tháng 10, 11, 12/2026
  const allEmployees = await prisma.nhanVien.findMany({
    include: { hopDongs: { take: 1 } },
  });
  const empIds = allEmployees.map((e) => e.maNV);
  const sampleDays = [1, 2, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16];
  for (const p of periods) {
    for (const maNV of empIds) {
      for (const day of sampleDays) {
        const dd = String(day).padStart(2, '0');
        const mm = String(p.thang).padStart(2, '0');
        const dateStr = `${p.nam}-${mm}-${dd}`;
        const maChamCong = `CC-${p.nam}${mm}${dd}-${maNV}`;
        const isLate = day === 6 && maNV === 'NV002';
        const isError = day === 12 && maNV === 'NV003' && p.maKiCong === '2026-12';

        await prisma.chamCong.upsert({
          where: { maChamCong },
          update: {},
          create: {
            maChamCong,
            maNV,
            maKiCong: savedPeriodIds[p.maKiCong],
            ngayLamViec: new Date(`${dateStr}T00:00:00.000Z`),
            checkinTime: new Date(`${dateStr}T${isLate ? '08:25' : '08:00'}:00.000Z`),
            checkOutTime: isError ? null : new Date(`${dateStr}T17:30:00.000Z`),
            soGioLamViec: isError ? 0 : 8,
            soCong: isError ? 0 : 1,
            ot: day === 8 && maNV === 'NV010' ? 2 : 0,
            isDiMuon: isLate,
            isVeSom: false,
            trangThai: isError ? 'CONG_LOI' : 'HOP_LE',
            ghiChu: isError ? 'Thiếu dữ liệu check-out' : isLate ? 'Đi muộn 25 phút' : null,
          },
        });
      }
    }
  }

  // 6. Seed Bảng lương (Luong) cho kỳ 2026-10 (DA_CHI_TRA) và 2026-11 (DA_DUYET)
  const payrollConfigs = [
    { kiLuong: savedPeriodIds['2026-10'], congChuan: 22, trangThai: 'DA_CHI_TRA' as const },
    { kiLuong: savedPeriodIds['2026-11'], congChuan: 21, trangThai: 'DA_DUYET' as const },
  ];
  const empContracts = allEmployees
    .filter((e) => e.hopDongs.length > 0)
    .map((e) => ({
      maNV: e.maNV,
      maHopDong: e.hopDongs[0].maHopDong,
      luongCoBan: Number(e.hopDongs[0].luongCoBan),
      phuCap: Number(e.hopDongs[0].phuCap),
    }));

  for (const cfg of payrollConfigs) {
    for (const ec of empContracts) {
      const gross = ec.luongCoBan + ec.phuCap;
      const baoHiem = Math.round(ec.luongCoBan * 0.105);
      const giamTru = 11000000;
      const thuNhapTinhThue = Math.max(0, gross - baoHiem - giamTru);
      const thue = Math.round(thuNhapTinhThue * 0.05);
      const net = gross - baoHiem - thue;

      await prisma.luong.upsert({
        where: { maNV_kiLuong: { maNV: ec.maNV, kiLuong: cfg.kiLuong } },
        update: {},
        create: {
          maNV: ec.maNV,
          kiLuong: cfg.kiLuong,
          maHopDong: ec.maHopDong,
          congChuan: cfg.congChuan,
          tongSoCong: cfg.congChuan,
          tongGioOT: ec.maNV === 'NV010' ? 2 : 0,
          soNguoiPhuThuoc: 0,
          luongCoBan: ec.luongCoBan,
          phuCap: ec.phuCap,
          luongThoiGian: ec.luongCoBan,
          luongOT: 0,
          tongThuNhapGross: gross,
          baoHiem,
          giamTruGiaCanh: giamTru,
          thuNhapTinhThue,
          thue,
          luongThucNhan: net,
          trangThai: cfg.trangThai,
          nguoiTinhMaNV: 'NV001',
          nguoiDuyetMaNV: 'NV001',
          ngayDuyet: new Date(),
        },
      });
    }
  }

  // 7. Seed Đơn từ (Don)
  const sampleRequests = [
    {
      maDon: 'DON-202612-001',
      maNV: 'NV002',
      loai: 'NGHI_PHEP_NAM' as const,
      ngayBatDau: new Date('2026-12-22'),
      ngayKetThuc: new Date('2026-12-23'),
      lyDo: 'Nghỉ phép năm về quê có việc gia đình',
      trangThai: 'CHO_DUYET' as const,
    },
    {
      maDon: 'DON-202612-002',
      maNV: 'NV003',
      loai: 'GIAI_TRINH_QUEN_CHAM_CONG' as const,
      ngayBatDau: new Date('2026-12-12'),
      ngayKetThuc: new Date('2026-12-12'),
      maChamCong: 'CC-20261212-NV003',
      lyDo: 'Quên bấm check-out lúc 17:30 do họp gấp',
      trangThai: 'CHO_DUYET' as const,
    },
    {
      maDon: 'DON-202611-003',
      maNV: 'NV010',
      loai: 'LAM_THEM_GIO_OT' as const,
      ngayBatDau: new Date('2026-11-08'),
      ngayKetThuc: new Date('2026-11-08'),
      soGioOT: 2,
      lyDo: 'Triển khai release hệ thống cuối tuần',
      trangThai: 'DA_DUYET' as const,
      maNguoiDuyet: 'NV001',
      ngayDuyet: new Date('2026-11-09T09:00:00Z'),
    },
  ];

  for (const r of sampleRequests) {
    await prisma.don.upsert({
      where: { maDon: r.maDon },
      update: r.loai === 'GIAI_TRINH_QUEN_CHAM_CONG'
        ? { maChamCong: r.maChamCong }
        : {},
      create: r,
    });
  }

  console.log('Đã seed thành công dữ liệu phòng ban, nhân viên, kỳ công, chấm công, bảng lương và đơn từ!');
}

main()
  .catch((error) => {
    console.error('Lỗi khi seed dữ liệu:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
