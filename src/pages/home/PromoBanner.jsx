import React from "react";
import bannerImg from "../../assets/images/banner.png";

const PromoBanner = ({ onOrderNow }) => {
  return (
    <section className="w-full px-4 sm:px-8 md:px-14 lg:px-30 mt-14 sm:mt-20 lg:mt-30">
      <div className="relative w-full min-h-[250px] bg-[#F0D9B5] rounded-[28px] sm:rounded-[36px] px-5 sm:px-8 lg:px-10 py-8 sm:py-6 flex flex-col lg:flex-row items-center justify-center gap-6 sm:gap-10 lg:gap-20 shadow-[0_14px_28px_rgba(30,30,30,0.08)] overflow-visible">
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left z-10 shrink-0">
          <span className="text-[14px] sm:text-[17px] lg:text-[20px] font-sans font-bold tracking-[0.14em] uppercase text-savora-orange mb-2">
            EXCLUSIVE OFFER
          </span>

          <h2 className="font-serif text-[32px] sm:text-[40px] lg:text-[46px] font-bold leading-[1.1] text-savora-black mb-2.5">
            Up to <span className="text-savora-black">30% OFF</span>
          </h2>

          <p className="font-sans text-[15px] sm:text-[17px] lg:text-[18px] font-medium text-savora-gray-text mb-5">
            On selected combos
          </p>

          <button
            type="button"
            onClick={onOrderNow}
            className="h-[42px] sm:h-[44px] px-6 sm:px-7 rounded-full bg-savora-orange hover:opacity-95 text-white font-sans text-[16px] sm:text-[18px] lg:text-[20px] font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer shadow-xs"
          >
            Order Now
          </button>
        </div>

        {/* Center Food Image */}
        <div className="flex items-center justify-center shrink-0">
          <img
            src={bannerImg}
            alt="Exclusive Savora Combo Offer"
            className="h-[190px] sm:h-[245px] lg:h-[295px] w-auto object-contain select-none scale-100 sm:scale-105 lg:scale-110 transition-transform duration-300"
          />
        </div>

        {/* Right Discount Badge */}
        <div className="w-[115px] h-[115px] sm:w-[140px] sm:h-[140px] lg:w-[160px] lg:h-[160px] rounded-full bg-savora-orange text-savora-black flex flex-col items-center justify-center text-center shrink-0">
          <span className="font-serif text-[34px] sm:text-[42px] lg:text-[48px] font-bold leading-none">
            30%
          </span>
          <span className="font-serif text-[20px] sm:text-[24px] lg:text-[28px] font-bold leading-tight mt-2 sm:mt-3 lg:mt-4">
            OFF
          </span>
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;