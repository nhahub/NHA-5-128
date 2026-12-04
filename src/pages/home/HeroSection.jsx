import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Play, Star, Zap } from 'lucide-react';
import heroFoodImg from '../../assets/images/hero-food.png';
import customer1Img from '../../assets/images/C1.png';
import customer2Img from '../../assets/images/C2.png';
import customer3Img from '../../assets/images/C3.png';

const VIDEO_URL = 'https://res.cloudinary.com/vsttlpiy/video/upload/v1795908126/Savora_Showcase.mp4';

export default function HeroSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      navigate('/menu');
      return;
    }
    navigate(`/menu?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <section className="w-full pt-4 sm:pt-6 md:pt-10 px-4 md:px-8 overflow-x-clip">
      <style>{`
        @keyframes savoraHeroPulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.025);
          }
        }
        @keyframes savoraBadgeFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        .animate-hero-food-pulse {
          animation: savoraHeroPulse 6s ease-in-out infinite;
          will-change: transform;
        }
        .animate-badge-float-slow {
          animation: savoraBadgeFloat 4.5s ease-in-out infinite;
          will-change: transform;
        }
        .animate-badge-float-delayed {
          animation: savoraBadgeFloat 5.2s ease-in-out 1.2s infinite;
          will-change: transform;
        }
      `}</style>

      <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-1">
        
        {/* Left Column */}
        <div className="lg:col-span-6 flex flex-col items-start lg:pr-2">
          
          {/* Top Badge */}
          <div className="inline-flex items-center mt-4 sm:mt-8 lg:mt-10 gap-2 bg-savora-amber/20 px-3.5 py-1.5 rounded-full mb-5">
            <span className="w-2 h-2 rounded-full bg-savora-amber shrink-0"></span>
            <span className="font-sans text-[15px] sm:text-[18px] font-medium text-savora-amber leading-none">
              Craving Something Delicious?
            </span>
          </div>

          {/* Main Headline - Larger */}
          <h1 className="font-serif text-[44px] sm:text-[60px] lg:text-[84px] font-bold leading-[1.08] text-savora-black mb-5">
            Feel The <span className="text-savora-orange">Taste</span>
            <br />
            Order <span className="text-savora-orange">&amp;</span> Savor
          </h1>

          {/* Subtitle - Larger */}
          <p className="font-sans text-[16px] sm:text-[20px] leading-[1.65] text-savora-gray-text max-w-[490px] mb-7">
            Skip the wait, savor the flavor. Get mouth-watering meals from your favorite restaurants delivered straight to your doorstep in minutes.
          </p>

          {/* Search Pill Bar */}
          <form
            onSubmit={handleSearch}
            className="w-full max-w-[495px] h-[58px] sm:h-[66px] bg-white rounded-full shadow-[0_12px_28px_rgba(0,0,0,0.06)] pl-4 sm:pl-6 pr-2 sm:pr-2.5 flex items-center justify-between gap-2 sm:gap-3 mb-7"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter your delivery address"
              aria-label="Search meals or restaurants"
              className="w-full min-w-0 bg-transparent text-savora-black placeholder:text-savora-border font-sans text-[15px] sm:text-[18px] outline-none"
            />
            <button
              type="submit"
              className="h-[44px] sm:h-[48px] px-4 sm:px-6 rounded-full bg-savora-orange hover:bg-savora-orange/90 text-white font-sans font-medium text-[13px] sm:text-[15px] inline-flex items-center gap-1.5 sm:gap-2 shrink-0 transition-all cursor-pointer"
            >
              <span>Explore Menu</span>
              <ArrowRight size={16} strokeWidth={2.2} />
            </button>
          </form>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-8">
            <Link
              to="/menu"
              className="h-[48px] sm:h-[52px] px-6 sm:px-8 rounded-full bg-savora-orange hover:bg-savora-orange/90 text-white font-sans font-medium text-[14px] sm:text-[15px] inline-flex items-center justify-center shadow-[0_10px_22px_rgba(227,89,34,0.25)] transition-all"
            >
              Order Now
            </Link>

            <button
              type="button"
              onClick={() => setIsVideoOpen(true)}
              className="h-[48px] sm:h-[52px] px-5 sm:px-7 rounded-full bg-white hover:bg-savora-amber/10 text-savora-orange border border-savora-orange font-sans font-medium text-[14px] sm:text-[15px] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Play size={15} className="fill-savora-orange text-savora-orange" />
              <span>Watch Video</span>
            </button>
          </div>

          {/* Happy Customers Proof */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-3.5">
            <div className="flex -space-x-2.5 shrink-0">
              <img
                src={customer1Img}
                alt="Happy customer 1"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white object-cover"
              />
              <img
                src={customer2Img}
                alt="Happy customer 2"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white object-cover"
              />
              <img
                src={customer3Img}
                alt="Happy customer 3"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white object-cover"
              />
            </div>

            <p className="font-sans text-[15px] sm:text-[18px] text-savora-black">
              <span className="font-bold">12K+</span>{' '}
              <span className="text-savora-gray-text">Happy Customers</span>
            </p>

            <div className="flex items-center gap-0.5 text-savora-amber">
              <Star size={16} className="fill-yellow-400 text-yellow-400" />
              <Star size={16} className="fill-yellow-400 text-yellow-400" />
              <Star size={16} className="fill-yellow-400 text-yellow-400" />
              <Star size={16} className="fill-yellow-400 text-yellow-400" />
              <Star size={16} className="fill-yellow-400 text-yellow-400" />
            </div>
          </div>
        </div>

        {/* Right Column: Hero Food Image + Translucent Floating Badges */}
        <div className="lg:col-span-6 relative flex items-center justify-center lg:justify-end">
          <div className="relative w-full max-w-[600px] lg:scale-105 origin-right">
            <img
              src={heroFoodImg}
              alt="Delicious Pizza, Burger, Pastries and Drinks"
              className="w-full h-auto object-contain select-none animate-hero-food-pulse"
            />

            {/* Floating Rating Badge (Top above Pizza) */}
            <div className="bg-white/85 backdrop-blur-md rounded-[20px] sm:rounded-[22px] shadow-[0_14px_30px_rgba(0,0,0,0.07)] px-3.5 py-2.5 sm:px-5 sm:py-3.5 flex flex-col items-center justify-center min-w-[94px] sm:min-w-[114px] border border-white/60 absolute top-5 right-[54%] sm:top-10 sm:right-[66%] animate-badge-float-slow">
              <div className="flex items-center gap-1.5">
                <Star size={16} className="fill-savora-amber text-savora-amber" />
                <span className="font-sans text-[16px] sm:text-[18px] font-bold text-savora-black">
                  4.8
                </span>
              </div>
              <span className="font-sans text-[13px] sm:text-[16px] text-savora-gray-text mt-0.5">
                Rating
              </span>
            </div>

            {/* Floating Fast Delivery Badge (Bottom Right) */}
            <div className="bg-white/85 backdrop-blur-md rounded-[20px] sm:rounded-[22px] shadow-[0_14px_30px_rgba(0,0,0,0.07)] px-4 py-3 sm:px-6 sm:py-4 flex flex-col items-center justify-center min-w-[118px] sm:min-w-[144px] border border-white/60 absolute bottom-1 right-0 sm:bottom-5 sm:right-2 animate-badge-float-delayed">
              <div className="flex items-center gap-1.5 mb-0.5 sm:mb-1">
                <Zap size={15} className="fill-savora-amber text-savora-amber" />
                <span className="font-sans text-[12px] sm:text-[13px] font-medium text-savora-gray-text">
                  Fast Delivery
                </span>
              </div>
              <span className="font-sans text-[18px] sm:text-[21px] font-bold text-savora-black leading-tight">
                20-30
              </span>
              <span className="font-sans text-[12px] sm:text-[13px] text-savora-gray-text mt-0.5">
                Mins
              </span>
            </div>
          </div>
        </div>

      </div>

      {isVideoOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setIsVideoOpen(false)}
        >
          <div
            className="w-full max-w-[780px] bg-black rounded-2xl overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsVideoOpen(false)}
              className="absolute top-3 right-3 z-10 bg-white/90 text-black px-3 py-1 rounded-full text-xs font-bold cursor-pointer"
            >
              ✕
            </button>
            <video
              src={VIDEO_URL}
              controls
              autoPlay
              className="w-full aspect-video"
            />
          </div>
        </div>
      )}
    </section>
  );
}