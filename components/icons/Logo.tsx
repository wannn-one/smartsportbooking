
import React from 'react';

interface LogoProps {
    className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className }) => {
  return (
    <div className={`flex items-center justify-center bg-black p-2 rounded-lg aspect-square ${className}`}>
      <span className="text-yellow-400 font-black text-5xl" style={{ fontFamily: '"Arial Black", Gadget, sans-serif' }}>
        PS
      </span>
    </div>
  );
};
