import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../../redux/cartSlice";
import HeroSection from "./HeroSection";
import CategoryTabs from "./CategoryTabs";
import PopularItemsSection from "./PopularItemsSection";
import PromoBanner from "./PromoBanner";
import WhyChooseUs from "./WhyChooseUs";
import TestimonialsSection from "./TestimonialsSection";

const Home = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleViewAll = () => {
    navigate("/menu");
  };

  const handleOrderNow = () => {
    navigate("/offers");
  };

  const handleAddToCart = (item) => {
    dispatch(
      addToCart({
        id: item.id,
        name: item.name,
        price: Number(item.price) || 0,
        image: item.image || "/images/classic-beef-burger.jpg",
        category: item.category || "",
        quantity: 1,
      })
    );
  };

  return (
    <div className="min-h-screen text-[#2D2420]" data-handler-ready={Boolean(handleViewAll && handleAddToCart)}>
      <HeroSection />

      <CategoryTabs
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      <PopularItemsSection
        activeCategory={activeCategory}
        onViewAll={handleViewAll}
      />

      <PromoBanner onOrderNow={handleOrderNow} />
      <WhyChooseUs />
      <TestimonialsSection />
    </div>
  );
};

export default Home;