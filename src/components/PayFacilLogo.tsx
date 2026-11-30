import React from 'react';

interface PayFacilLogoProps {
  className?: string;
}

export const PayFacilLogo: React.FC<PayFacilLogoProps> = ({ className = 'w-9 h-9' }) => {
  return (
    <div className={`${className} rounded-lg bg-primary flex items-center justify-center shadow-sm shrink-0`}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6"
        aria-hidden="true"
      >
        <path
          d="M11 24V12.5C11 11.1193 12.1193 10 13.5 10H19.5C22.5376 10 25 12.4624 25 15.5C25 18.5376 22.5376 21 19.5 21H14.5"
          stroke="#ffffff"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22.5 24.5C24.5 22.7 25.8 20.1 26 17.2"
          stroke="#85f8c4"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M26.2 26.8C29 24.2 30.7 20.5 31 16.5"
          stroke="#6ffbbe"
          strokeWidth="2.0"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
    </div>
  );
};
