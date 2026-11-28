import { useNavigate } from "react-router-dom";
import WeekendFeastBanner from "./WeekendFeastBanner";
import PromoCodesSection from "./PromoCodesSection";
import HotDealsSection from "./HotDealsSection";
import FlashSalesSection from "./FlashSalesSection";

export default function OffersPage({ onAddToCart, onNavigate }) {
  const navigate = useNavigate();

  const handleOrderRedirect = () => {
    if (typeof onNavigate === "function") {
      onNavigate("cart");
    } else {
      navigate("/cart");
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF3EB] px-[16px] py-[48px] pt-20 sm:px-[24px] lg:px-[32px]">
      <div className="mx-auto flex w-full max-w-[1286px] flex-col gap-[100px]">
        <WeekendFeastBanner onOrderClick={handleOrderRedirect} />
        <PromoCodesSection />
        <FlashSalesSection onAddToCart={onAddToCart} />
        <HotDealsSection onAddToCart={onAddToCart} />
      </div>
    </main>
  );
}