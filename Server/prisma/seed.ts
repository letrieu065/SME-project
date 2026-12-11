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
      ten: 'Nguyễn Văn Giám Đốc',
      cccd: '079080000000',
      mail: 'director@ptit.edu.vn',
      vaiTro: Role.DIRECTOR,
      diaChi: 'Số 11 Nguyễn Đình Chiểu, Quận 1, TP.HCM',
      gioiTinh: Gender.NAM,
      ngaySinh: new Date('1982-05-15'),
      soDienThoai: '0912345699',
      chucVu: 'Giám đốc',
      ngayVaoLam: new Date('2020-01-01'),
      soPhepNamConLai: 12,
      soNguoiPhuThuoc: 2,
      trangThai: EmployeeStatus.DANG_LAM_VIEC,
      maPB: 'PB-BGD',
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

  console.log('Đã seed thành công 3 phòng ban, 5 nhân viên, 5 tài khoản và 5 hợp đồng!');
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
