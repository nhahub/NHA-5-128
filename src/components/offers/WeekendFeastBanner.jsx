import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addToCart } from "../../redux/cartSlice";

const WEEKEND_DURATION_MS =
  ((2 * 24 + 14) * 60 + 45) * 60 * 1000 + 30 * 1000;

const getRemainingParts = (targetMs) => {
  const diff = Math.max(0, targetMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { diff, days, hours, minutes, seconds };
};

export default function WeekendFeastBanner({
  imageSrc = "/images/weekend-feast.png",
  durationMs = WEEKEND_DURATION_MS,
  onOrderClick,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [targetMs, setTargetMs] = useState(() => Date.now() + durationMs);
  const [timeLeft, setTimeLeft] = useState(() => getRemainingParts(targetMs));

  useEffect(() => {
    const syncTimer = () => {
      const current = getRemainingParts(targetMs);
      if (current.diff <= 0) {
        const nextTarget = Date.now() + durationMs;
        setTargetMs(nextTarget);
        setTimeLeft(getRemainingParts(nextTarget));
      } else {
        setTimeLeft(current);
      }
    };

    syncTimer();
    const timer = setInterval(syncTimer, 1000);
    return () => clearInterval(timer);
  }, [targetMs, durationMs]);

  const pad = (n) => String(n).padStart(2, "0");

  const timeBoxes = [
    { value: timeLeft.days, label: "Days" },
    { value: timeLeft.hours, label: "Hrs" },
    { value: timeLeft.minutes, label: "Mins" },
    { value: timeLeft.seconds, label: "Secs" },
  ];

  const handleOrderNow = () => {
    dispatch(
      addToCart({
        id: "weekend-feast-combo",
        name: "Weekend Feast Family Combo",
        price: 19.99,
        image: imageSrc,
        category: "Combos",
        quantity: 1,
      })
    );

    if (typeof onOrderClick === "function") {
      onOrderClick();
    } else {
      navigate("/cart");
    }
  };

  return (
    <section
      className="
        relative mx-auto flex w-full max-w-[1286px] flex-col
        overflow-hidden rounded-[28px]
        bg-[#F3DFC1] shadow-[0_14px_30px_rgba(30,30,30,0.08)]
        md:min-h-[420px] md:flex-row md:items-center
      "
    >
      {/* Left Content */}
      <div
        className="
          relative z-20 flex w-full flex-col
          items-start space-y-4
          px-[24px] pt-[36px] pb-[16px]
          md:w-[54%] md:px-[48px] md:py-[48px]
        "
      >
       <span className="inline-block bg-white text-[#E35922] font-sans text-[14px] sm:text-[16px] font-extrabold tracking-[0.12em] uppercase px-4 py-1 rounded-full mb-4">
         Limited Time Offer
        </span>

        <h2
          className="
            max-w-[490px] font-serif
            text-3xl font-bold leading-[1.15]
            text-[#1E1E1E]
            lg:text-[38px]
          "
        >
          Weekend Feast: Up to 40% OFF
        </h2>

        <p className="max-w-[390px] text-[15px] leading-[1.55] text-[#5C534E]">
          Order your favorite family combos today and enjoy free express delivery.
        </p>

        {/* Countdown (Days : Hrs : Mins : Secs) */}
        <div className="flex flex-wrap items-start gap-[10px] pt-[4px] sm:gap-[12px]">
          {timeBoxes.map((box, i) => (
            <div
              key={box.label}
              className="flex items-start gap-[10px] sm:gap-[12px]"
            >
              <div className="flex flex-col items-center">
                <span
                  className="
                    flex h-[52px] w-[52px]
                    items-center justify-center
                    rounded-[8px] bg-[#FAF2E6]
                    text-[20px] font-semibold tabular-nums
                    text-[#1E1E1E] shadow-2xs
                  "
                >
                  {pad(box.value)}
                </span>

                <span className="mt-[6px] text-[11px] font-medium text-[#6E655F]">
                  {box.label}
                </span>
              </div>

              {i < timeBoxes.length - 1 && (
                <span className="pt-[10px] text-[20px] font-bold text-[#1E1E1E]">
                  :
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Order Button */}
        <div className="pt-[4px]">
          <button
            type="button"
            onClick={handleOrderNow}
            className="
              rounded-full bg-[#E35922]
              px-[34px] py-[13px]
              text-[15px] font-semibold text-white
              shadow-[0_8px_18px_rgba(227,89,34,0.28)] transition cursor-pointer
              hover:bg-[#cf4d19]
              active:scale-[0.98]
            "
          >
            Order Now
          </button>
        </div>
      </div>

      {/* Right Single Curved Wave + Dashed Accent + Food Combo */}
      <div
        className="
          relative mt-[8px] h-[290px] w-full
          shrink-0
          md:static md:mt-0 md:h-[420px] md:w-[46%]
        "
      >
        <svg
          viewBox="0 0 640 420"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-y-0 right-0
            z-0 h-full w-full md:w-[66%]
          "
        >
          {/* Single Orange Curved Shape */}
          <path
            d="M175 420C156 322 232 232 365 186C482 145 572 78 640 0V420H175Z"
            fill="#E35922"
          />

          {/* Outer Dashed Curve Matching Design */}
          <path
            d="M128 420C106 306 195 205 344 154C468 112 562 48 622 -18"
            stroke="#E35922"
            strokeWidth="2.5"
            strokeDasharray="7 7"
            strokeLinecap="round"
          />
        </svg>

        <img
          src={imageSrc}
          alt="Weekend Feast Family Combo"
          className="
            pointer-events-none
            relative z-10 mx-auto h-full
            w-[92%] max-w-[470px]
            object-contain
            drop-shadow-[0_18px_26px_rgba(0,0,0,0.26)]
            md:absolute md:right-[24px] md:top-1/2
            md:h-[88%] md:w-auto md:max-w-[540px]
            md:-translate-y-1/2
          "
        />
      </div>
    </section>
  );
}