import loginPanelBg from '../../assets/login-panel-bg.svg';
import ptitLogoWhite from '../../assets/ptit-hrm-logo-white.png';

export function LoginBrandPanel() {
  return (
    <div className="relative flex w-full flex-col justify-center overflow-hidden bg-[#49a5c1] px-8 py-12 text-white lg:min-h-screen lg:w-1/2 lg:rounded-r-[58px] lg:bg-transparent lg:px-14 xl:px-20">
      <img
        src={loginPanelBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-right lg:block"
      />

      <div className="relative z-10 mx-auto flex max-w-[540px] flex-col gap-8">
        <div className="flex items-center gap-6 sm:gap-8">
          <img
            src={ptitLogoWhite}
            alt="PTIT HRM Logo"
            className="h-auto w-[140px] shrink-0 object-contain sm:w-[210px] xl:w-[290px]"
          />
          <div className="flex flex-col font-extrabold text-[34px] leading-[1.003] tracking-[0.47em] text-white sm:text-[42px] xl:text-[48px]">
            <span>ptit</span>
            <span>hrm</span>
          </div>
        </div>

        <h1 className="font-extrabold text-[28px] leading-[1.05] tracking-normal text-white uppercase sm:text-[38px] xl:text-[48px]">
          PHẦN MỀM QUẢN LÝ NHÂN SỰ TIỆN ÍCH
        </h1>
      </div>
    </div>
  );
}
