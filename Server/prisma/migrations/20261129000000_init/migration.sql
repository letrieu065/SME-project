-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "role_enum" AS ENUM ('EMPLOYEE', 'MANAGER', 'HR', 'DIRECTOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "gender_enum" AS ENUM ('NAM', 'NU', 'KHAC');

-- CreateEnum
CREATE TYPE "employee_status_enum" AS ENUM ('DANG_LAM_VIEC', 'DA_NGHI_VIEC');

-- CreateEnum
CREATE TYPE "account_status_enum" AS ENUM ('HOAT_DONG', 'BI_KHOA');

-- CreateEnum
CREATE TYPE "contract_type_enum" AS ENUM ('THU_VIEC', 'XAC_DINH_THOI_HAN', 'KHONG_XAC_DINH_THOI_HAN');

-- CreateEnum
CREATE TYPE "contract_status_enum" AS ENUM ('HIEU_LUC', 'HET_HAN', 'DA_HUY');

-- CreateEnum
CREATE TYPE "request_type_enum" AS ENUM ('NGHI_PHEP_NAM', 'NGHI_OM', 'XIN_DI_MUON_VE_SOM', 'LAM_THEM_GIO_OT', 'GIAI_TRINH_QUEN_CHAM_CONG');

-- CreateEnum
CREATE TYPE "request_status_enum" AS ENUM ('CHO_DUYET', 'DA_DUYET', 'TU_CHOI');

-- CreateEnum
CREATE TYPE "leave_shift_enum" AS ENUM ('CA_NGAY', 'BUOI_SANG', 'BUOI_CHIEU');

-- CreateEnum
CREATE TYPE "attendance_status_enum" AS ENUM ('HOP_LE', 'SAI_VI_TRI', 'CONG_LOI', 'NGHI_CO_PHEP', 'VANG_KHONG_PHEP');

-- CreateEnum
CREATE TYPE "period_status_enum" AS ENUM ('MO', 'DA_KHOA');

-- CreateEnum
CREATE TYPE "payroll_status_enum" AS ENUM ('NHAP', 'DA_DUYET', 'DA_CHI_TRA');

-- CreateTable
CREATE TABLE "phong_ban" (
    "ma_pb" VARCHAR(20) NOT NULL,
    "ten_pb" VARCHAR(100) NOT NULL,
    "truong_phong_ma_nv" VARCHAR(20),
    "mo_ta" TEXT,

    CONSTRAINT "phong_ban_pkey" PRIMARY KEY ("ma_pb")
);

-- CreateTable
CREATE TABLE "nhan_vien" (
    "ma_nv" VARCHAR(20) NOT NULL,
    "ten" VARCHAR(100) NOT NULL,
    "cccd" VARCHAR(12) NOT NULL,
    "mail" VARCHAR(150) NOT NULL,
    "vai_tro" "role_enum" NOT NULL DEFAULT 'EMPLOYEE',
    "dia_chi" VARCHAR(255) NOT NULL,
    "gioi_tinh" "gender_enum" NOT NULL,
    "ngay_sinh" DATE NOT NULL,
    "so_dien_thoai" VARCHAR(15) NOT NULL,
    "anh_dai_dien" VARCHAR(255),
    "chuc_vu" VARCHAR(100) NOT NULL DEFAULT 'Nhân viên',
    "ngay_vao_lam" DATE NOT NULL,
    "so_phep_nam_con_lai" DECIMAL(4,1) NOT NULL DEFAULT 12.0,
    "so_nguoi_phu_thuoc" INTEGER NOT NULL DEFAULT 0,
    "trang_thai" "employee_status_enum" NOT NULL DEFAULT 'DANG_LAM_VIEC',
    "ma_pb" VARCHAR(20) NOT NULL,

    CONSTRAINT "nhan_vien_pkey" PRIMARY KEY ("ma_nv")
);

-- CreateTable
CREATE TABLE "tai_khoan" (
    "ma_nv" VARCHAR(20) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "trang_thai" "account_status_enum" NOT NULL DEFAULT 'HOAT_DONG',
    "so_lan_dang_nhap_sai" INTEGER NOT NULL DEFAULT 0,
    "ma_otp" VARCHAR(64),
    "thoi_gian_het_han_otp" TIMESTAMPTZ,
    "ngay_cap_nhat" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tai_khoan_pkey" PRIMARY KEY ("ma_nv")
);

-- CreateTable
CREATE TABLE "hop_dong" (
    "ma_hop_dong" VARCHAR(30) NOT NULL,
    "ma_nv" VARCHAR(20) NOT NULL,
    "loai" "contract_type_enum" NOT NULL,
    "ngay_bat_dau" DATE NOT NULL,
    "ngay_ket_thuc" DATE,
    "luong_co_ban" DECIMAL(15,2) NOT NULL,
    "phu_cap" DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    "trang_thai" "contract_status_enum" NOT NULL DEFAULT 'HIEU_LUC',

    CONSTRAINT "hop_dong_pkey" PRIMARY KEY ("ma_hop_dong")
);

-- CreateTable
CREATE TABLE "ki_cong" (
    "ma_ki_cong" VARCHAR(7) NOT NULL,
    "thang" SMALLINT NOT NULL,
    "nam" SMALLINT NOT NULL,
    "ngay_bat_dau" DATE NOT NULL,
    "ngay_ket_thuc" DATE NOT NULL,
    "so_cong_chuan" DECIMAL(4,1) NOT NULL DEFAULT 22.0,
    "trang_thai" "period_status_enum" NOT NULL DEFAULT 'MO',
    "nguoi_chot_ma_nv" VARCHAR(20),
    "thoi_gian_chot" TIMESTAMPTZ,

    CONSTRAINT "ki_cong_pkey" PRIMARY KEY ("ma_ki_cong")
);

-- CreateTable
CREATE TABLE "cham_cong" (
    "ma_cham_cong" VARCHAR(30) NOT NULL,
    "ma_nv" VARCHAR(20) NOT NULL,
    "ma_ki_cong" VARCHAR(7) NOT NULL,
    "ngay_lam_viec" DATE NOT NULL,
    "checkin_time" TIMESTAMPTZ,
    "checkout_time" TIMESTAMPTZ,
    "khoang_cach_checkin" DECIMAL(10,2),
    "trang_thai_checkin" "attendance_status_enum",
    "khoang_cach_checkout" DECIMAL(10,2),
    "trang_thai_checkout" "attendance_status_enum",
    "so_gio_lam_viec" DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    "so_cong" DECIMAL(3,1) NOT NULL DEFAULT 0.0,
    "ot" DECIMAL(4,2) NOT NULL DEFAULT 0.00,
    "is_di_muon" BOOLEAN NOT NULL DEFAULT false,
    "is_ve_som" BOOLEAN NOT NULL DEFAULT false,
    "trang_thai" "attendance_status_enum" NOT NULL DEFAULT 'HOP_LE',
    "ghi_chu" TEXT,

    CONSTRAINT "cham_cong_pkey" PRIMARY KEY ("ma_cham_cong")
);

-- CreateTable
CREATE TABLE "don" (
    "ma_don" VARCHAR(30) NOT NULL,
    "ma_nv" VARCHAR(20) NOT NULL,
    "loai" "request_type_enum" NOT NULL,
    "ngay_gui" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_bat_dau" DATE NOT NULL,
    "ngay_ket_thuc" DATE NOT NULL,
    "buoi_nghi" "leave_shift_enum" NOT NULL DEFAULT 'CA_NGAY',
    "so_ngay_nghi" DECIMAL(4,1) NOT NULL DEFAULT 0.0,
    "so_gio_ot" DECIMAL(4,1) NOT NULL DEFAULT 0.0,
    "ly_do" TEXT NOT NULL,
    "anh_minh_chung" VARCHAR(255),
    "trang_thai" "request_status_enum" NOT NULL DEFAULT 'CHO_DUYET',
    "ma_nguoi_duyet" VARCHAR(20),
    "ly_do_tu_choi" TEXT,
    "ngay_duyet" TIMESTAMPTZ,
    "ma_cham_cong" VARCHAR(30),

    CONSTRAINT "don_pkey" PRIMARY KEY ("ma_don")
);

-- CreateTable
CREATE TABLE "luong" (
    "ma_nv" VARCHAR(20) NOT NULL,
    "ki_luong" VARCHAR(7) NOT NULL,
    "ma_hop_dong" VARCHAR(30) NOT NULL,
    "cong_chuan" DECIMAL(4,1) NOT NULL,
    "tong_so_cong" DECIMAL(5,2) NOT NULL,
    "tong_gio_ot" DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    "so_nguoi_phu_thuoc" INTEGER NOT NULL DEFAULT 0,
    "luong_co_ban" DECIMAL(15,2) NOT NULL,
    "phu_cap" DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    "luong_thoi_gian" DECIMAL(15,2) NOT NULL,
    "luong_ot" DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    "tong_thu_nhap_gross" DECIMAL(15,2) NOT NULL,
    "bao_hiem" DECIMAL(15,2) NOT NULL,
    "giam_tru_gia_canh" DECIMAL(15,2) NOT NULL,
    "thu_nhap_tinh_thue" DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    "thue" DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    "luong_thuc_nhan" DECIMAL(15,2) NOT NULL,
    "trang_thai" "payroll_status_enum" NOT NULL DEFAULT 'NHAP',
    "nguoi_tinh_ma_nv" VARCHAR(20),
    "nguoi_duyet_ma_nv" VARCHAR(20),
    "ngay_tinh" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_duyet" TIMESTAMPTZ,

    CONSTRAINT "luong_pkey" PRIMARY KEY ("ma_nv","ki_luong")
);

-- CreateIndex
CREATE UNIQUE INDEX "phong_ban_ten_pb_key" ON "phong_ban"("ten_pb");

-- CreateIndex
CREATE UNIQUE INDEX "phong_ban_truong_phong_ma_nv_key" ON "phong_ban"("truong_phong_ma_nv");

-- CreateIndex
CREATE UNIQUE INDEX "nhan_vien_cccd_key" ON "nhan_vien"("cccd");

-- CreateIndex
CREATE UNIQUE INDEX "nhan_vien_mail_key" ON "nhan_vien"("mail");

-- CreateIndex
CREATE INDEX "idx_nhanvien_mapb_trangthai" ON "nhan_vien"("ma_pb", "trang_thai");

-- CreateIndex
CREATE INDEX "idx_nhanvien_ten" ON "nhan_vien"("ten");

-- CreateIndex
CREATE INDEX "idx_hopdong_manv_trangthai" ON "hop_dong"("ma_nv", "trang_thai", "ngay_bat_dau");

-- CreateIndex
CREATE UNIQUE INDEX "uq_hopdong_hieu_luc_per_nv" ON "hop_dong"("ma_nv") WHERE ("trang_thai" = 'HIEU_LUC');

-- CreateIndex
CREATE UNIQUE INDEX "ki_cong_thang_nam_key" ON "ki_cong"("thang", "nam");

-- CreateIndex
CREATE INDEX "idx_chamcong_makicong_manv" ON "cham_cong"("ma_ki_cong", "ma_nv");

-- CreateIndex
CREATE INDEX "idx_chamcong_makicong_trangthai" ON "cham_cong"("ma_ki_cong", "trang_thai");

-- CreateIndex
CREATE UNIQUE INDEX "cham_cong_ma_nv_ngay_lam_viec_key" ON "cham_cong"("ma_nv", "ngay_lam_viec");

-- CreateIndex
CREATE INDEX "idx_don_trangthai_manv" ON "don"("trang_thai", "ma_nv");

-- CreateIndex
CREATE INDEX "idx_don_manv_ngay" ON "don"("ma_nv", "ngay_bat_dau", "ngay_ket_thuc");

-- CreateIndex
CREATE INDEX "idx_luong_kiluong_trangthai" ON "luong"("ki_luong", "trang_thai");

-- AddForeignKey
ALTER TABLE "phong_ban" ADD CONSTRAINT "fk_phongban_truongphong" FOREIGN KEY ("truong_phong_ma_nv") REFERENCES "nhan_vien"("ma_nv") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nhan_vien" ADD CONSTRAINT "nhan_vien_ma_pb_fkey" FOREIGN KEY ("ma_pb") REFERENCES "phong_ban"("ma_pb") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tai_khoan" ADD CONSTRAINT "tai_khoan_ma_nv_fkey" FOREIGN KEY ("ma_nv") REFERENCES "nhan_vien"("ma_nv") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hop_dong" ADD CONSTRAINT "hop_dong_ma_nv_fkey" FOREIGN KEY ("ma_nv") REFERENCES "nhan_vien"("ma_nv") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ki_cong" ADD CONSTRAINT "ki_cong_nguoi_chot_ma_nv_fkey" FOREIGN KEY ("nguoi_chot_ma_nv") REFERENCES "nhan_vien"("ma_nv") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cham_cong" ADD CONSTRAINT "cham_cong_ma_nv_fkey" FOREIGN KEY ("ma_nv") REFERENCES "nhan_vien"("ma_nv") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cham_cong" ADD CONSTRAINT "cham_cong_ma_ki_cong_fkey" FOREIGN KEY ("ma_ki_cong") REFERENCES "ki_cong"("ma_ki_cong") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "don" ADD CONSTRAINT "don_ma_nv_fkey" FOREIGN KEY ("ma_nv") REFERENCES "nhan_vien"("ma_nv") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "don" ADD CONSTRAINT "don_ma_nguoi_duyet_fkey" FOREIGN KEY ("ma_nguoi_duyet") REFERENCES "nhan_vien"("ma_nv") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "don" ADD CONSTRAINT "don_ma_cham_cong_fkey" FOREIGN KEY ("ma_cham_cong") REFERENCES "cham_cong"("ma_cham_cong") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "luong" ADD CONSTRAINT "luong_ma_nv_fkey" FOREIGN KEY ("ma_nv") REFERENCES "nhan_vien"("ma_nv") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "luong" ADD CONSTRAINT "luong_ki_luong_fkey" FOREIGN KEY ("ki_luong") REFERENCES "ki_cong"("ma_ki_cong") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "luong" ADD CONSTRAINT "luong_ma_hop_dong_fkey" FOREIGN KEY ("ma_hop_dong") REFERENCES "hop_dong"("ma_hop_dong") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "luong" ADD CONSTRAINT "luong_nguoi_tinh_ma_nv_fkey" FOREIGN KEY ("nguoi_tinh_ma_nv") REFERENCES "nhan_vien"("ma_nv") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "luong" ADD CONSTRAINT "luong_nguoi_duyet_ma_nv_fkey" FOREIGN KEY ("nguoi_duyet_ma_nv") REFERENCES "nhan_vien"("ma_nv") ON DELETE SET NULL ON UPDATE CASCADE;


-- AddCheckConstraints (theo docs/DATABASE_DESIGN.md Phần 6 + bảng tai_khoan)
ALTER TABLE "nhan_vien"
    ADD CONSTRAINT "chk_nhan_vien_cccd" CHECK ("cccd" ~ '^[0-9]{12}$'),
    ADD CONSTRAINT "chk_nhan_vien_ngay_sinh" CHECK ("ngay_sinh" < CURRENT_DATE),
    ADD CONSTRAINT "chk_nhan_vien_so_dien_thoai" CHECK ("so_dien_thoai" ~ '^[0-9]{9,15}$'),
    ADD CONSTRAINT "chk_nhan_vien_so_phep_nam_con_lai" CHECK ("so_phep_nam_con_lai" >= 0),
    ADD CONSTRAINT "chk_nhan_vien_so_nguoi_phu_thuoc" CHECK ("so_nguoi_phu_thuoc" >= 0);

ALTER TABLE "tai_khoan"
    ADD CONSTRAINT "chk_tai_khoan_so_lan_dang_nhap_sai" CHECK ("so_lan_dang_nhap_sai" >= 0);

ALTER TABLE "hop_dong"
    ADD CONSTRAINT "chk_hop_dong_ngay_ket_thuc" CHECK ("ngay_ket_thuc" IS NULL OR "ngay_ket_thuc" >= "ngay_bat_dau"),
    ADD CONSTRAINT "chk_hop_dong_luong_co_ban" CHECK ("luong_co_ban" >= 0),
    ADD CONSTRAINT "chk_hop_dong_phu_cap" CHECK ("phu_cap" >= 0);

ALTER TABLE "ki_cong"
    ADD CONSTRAINT "chk_ki_cong_ma_ki_cong" CHECK ("ma_ki_cong" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
    ADD CONSTRAINT "chk_ki_cong_thang" CHECK ("thang" BETWEEN 1 AND 12),
    ADD CONSTRAINT "chk_ki_cong_nam" CHECK ("nam" >= 2020),
    ADD CONSTRAINT "chk_ki_cong_ngay_ket_thuc" CHECK ("ngay_ket_thuc" >= "ngay_bat_dau"),
    ADD CONSTRAINT "chk_ki_cong_so_cong_chuan" CHECK ("so_cong_chuan" > 0);

ALTER TABLE "cham_cong"
    ADD CONSTRAINT "chk_cham_cong_checkout_time" CHECK ("checkout_time" IS NULL OR "checkin_time" IS NULL OR "checkout_time" >= "checkin_time"),
    ADD CONSTRAINT "chk_cham_cong_khoang_cach_checkin" CHECK ("khoang_cach_checkin" >= 0),
    ADD CONSTRAINT "chk_cham_cong_khoang_cach_checkout" CHECK ("khoang_cach_checkout" >= 0),
    ADD CONSTRAINT "chk_cham_cong_so_gio_lam_viec" CHECK ("so_gio_lam_viec" >= 0),
    ADD CONSTRAINT "chk_cham_cong_so_cong" CHECK ("so_cong" IN (0.0, 0.5, 1.0)),
    ADD CONSTRAINT "chk_cham_cong_ot" CHECK ("ot" >= 0);

ALTER TABLE "don"
    ADD CONSTRAINT "chk_don_ngay_ket_thuc" CHECK ("ngay_ket_thuc" >= "ngay_bat_dau"),
    ADD CONSTRAINT "chk_don_so_ngay_nghi" CHECK ("so_ngay_nghi" >= 0),
    ADD CONSTRAINT "chk_don_so_gio_ot" CHECK ("so_gio_ot" >= 0),
    ADD CONSTRAINT "chk_don_khong_tu_duyet" CHECK ("ma_nguoi_duyet" IS NULL OR "ma_nguoi_duyet" <> "ma_nv"),
    ADD CONSTRAINT "chk_don_tu_choi_ly_do" CHECK ("trang_thai" <> 'TU_CHOI' OR length(trim(COALESCE("ly_do_tu_choi", ''))) > 0),
    ADD CONSTRAINT "chk_don_nghi_om_minh_chung" CHECK ("loai" <> 'NGHI_OM' OR length(trim(COALESCE("anh_minh_chung", ''))) > 0),
    ADD CONSTRAINT "chk_don_ot_so_gio" CHECK ("loai" <> 'LAM_THEM_GIO_OT' OR "so_gio_ot" > 0);

ALTER TABLE "luong"
    ADD CONSTRAINT "chk_luong_cong_chuan" CHECK ("cong_chuan" > 0),
    ADD CONSTRAINT "chk_luong_tong_so_cong" CHECK ("tong_so_cong" >= 0),
    ADD CONSTRAINT "chk_luong_tong_gio_ot" CHECK ("tong_gio_ot" >= 0),
    ADD CONSTRAINT "chk_luong_so_nguoi_phu_thuoc" CHECK ("so_nguoi_phu_thuoc" >= 0),
    ADD CONSTRAINT "chk_luong_luong_co_ban" CHECK ("luong_co_ban" >= 0),
    ADD CONSTRAINT "chk_luong_phu_cap" CHECK ("phu_cap" >= 0),
    ADD CONSTRAINT "chk_luong_luong_thoi_gian" CHECK ("luong_thoi_gian" >= 0),
    ADD CONSTRAINT "chk_luong_luong_ot" CHECK ("luong_ot" >= 0),
    ADD CONSTRAINT "chk_luong_gross" CHECK ("tong_thu_nhap_gross" >= 0),
    ADD CONSTRAINT "chk_luong_bao_hiem" CHECK ("bao_hiem" >= 0),
    ADD CONSTRAINT "chk_luong_giam_tru_gia_canh" CHECK ("giam_tru_gia_canh" >= 0),
    ADD CONSTRAINT "chk_luong_thu_nhap_tinh_thue" CHECK ("thu_nhap_tinh_thue" >= 0),
    ADD CONSTRAINT "chk_luong_thue" CHECK ("thue" >= 0),
    ADD CONSTRAINT "chk_luong_khong_tu_duyet" CHECK ("nguoi_duyet_ma_nv" IS NULL OR "nguoi_duyet_ma_nv" <> "ma_nv");
