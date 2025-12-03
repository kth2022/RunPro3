import React from 'react';

export const ShoeIcon = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M2 18h18a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v0a2 2 0 0 1 2-2Z" />
    <path d="M3.5 18l.8-4.5a2 2 0 0 1 2-1.6h.4a2 2 0 0 0 1.9-1.4l.6-2.1a2 2 0 0 1 1.9-1.5h1.2a2 2 0 0 1 1.9 1.5l1.1 4a2 2 0 0 0 1.9 1.5h3.4" />
  </svg>
);