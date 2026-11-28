import { useState } from "react";

const PROMO_CODES = [
  {
    id: 1,
    discount: "20% OFF",
    condition: "On your first order",
    code: "SAVORA20",
  },
  {
    id: 2,
    discount: "FREE DELIVERY",
    condition: "Orders above 200 EGP",
    code: "FREEDEL",
  },
  {
    id: 3,
    discount: "50 EGP OFF",
    condition: "Family combos special",
    code: "FAMILY50",
  },
];

export default function PromoCodesSection() {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = async (code, id) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("Failed to copy code:", err);
    }
  };

  return (
    <section className="w-full">
      <div className="mb-[24px]">
        <h2 className="font-['Playfair_Display'] text-3xl font-bold leading-none text-[#1E1E1E] sm:text-[38px]">
          Exclusive Promo Codes
        </h2>
        <p className="mt-[8px] text-sm text-[#4A443F]">
          Copy code at checkout to claim your savings
        </p>
      </div>

      <div className="grid grid-cols-1 gap-[24px] md:grid-cols-3">
        {PROMO_CODES.map((item) => {
          const isCopied = copiedId === item.id;

          return (
            <div
              key={item.id}
              className="relative flex h-[161px] w-full max-w-[408px] flex-col justify-between rounded-[16px] border-[2px] border-dashed border-[#E35922] bg-white px-[35px] py-[19px]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 -left-[2px] z-10 h-[28px] w-[14px] -translate-y-1/2 rounded-r-full border-y-[2px] border-r-[2px] border-dashed border-[#E35922] bg-[#FAF3EB]"
              />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 -right-[2px] z-10 h-[28px] w-[14px] -translate-y-1/2 rounded-l-full border-y-[2px] border-l-[2px] border-dashed border-[#E35922] bg-[#FAF3EB]"
              />

              <div>
                <h3 className="font-['Playfair_Display'] text-[30px] font-bold leading-none text-[#E35922] sm:text-[32px]">
                  {item.discount}
                </h3>
                <p className="mt-[8px] text-xs font-medium text-[#4A443F]">
                  {item.condition}
                </p>
              </div>

              <div className="flex items-center justify-between gap-[8px]">
                <div className="flex h-[36px] min-w-0 flex-1 items-center rounded-[8px] border-[2px] border-dashed border-[#8A8A8A] px-[12px] sm:px-[18px]">
                  <span className="truncate font-['DM_Sans'] text-base font-medium leading-none text-[#1E1E1E]/85 sm:text-[20px]">
                    {item.code}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(item.code, item.id)}
                  className={`flex h-[36px] shrink-0 items-center justify-center rounded-[8px] border-[2px] px-[14px] text-xs font-semibold transition sm:w-[127px] sm:px-0 ${
                    isCopied
                      ? "border-green-600 bg-green-50 text-green-700"
                      : "border-[#E35922] bg-white text-[#E35922] hover:bg-[#E35922] hover:text-white"
                  }`}
                >
                  {isCopied ? "Copied!" : "Copy Code"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}