import React from 'react';

export default function Title({ title }) {
  return (
    <div className="flex flex-col justify-center items-center text-center gap-2 px-4 mt-12 sm:mt-16 lg:mt-20">
      <h2 className="text-[28px] sm:text-[34px] lg:text-[40px] font-bold font-serif text-savora-black leading-tight">
        {title}
      </h2>
      <div className="bg-savora-orange w-28 sm:w-36 lg:w-41 h-1.25 rounded-full"></div>
    </div>
  );
}