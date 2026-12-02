import React from 'react';

export const CasanoviaLoadingScreen: React.FC = () => {
  return (
    <div
      id="casanovia-loading-screen"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#EBEBEB] px-6 select-none transition-opacity duration-300"
    >
      <img
        src="/casanovia.svg"
        alt="Casanovia Logo"
        className="w-[180px] sm:w-[240px] h-auto object-contain"
      />
    </div>
  );
};
