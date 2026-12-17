import React from 'react';

interface RoadAwareLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export const RoadAwareLogo: React.FC<RoadAwareLogoProps> = ({
  variant = 'light',
  className = '',
}) => {
  const textColor = variant === 'light' ? '#0E273C' : '#FFFFFF';
  const roadGreen = '#3D7A37';
  const stripeColor = variant === 'light' ? '#FFFFFF' : '#173D22';

  return (
    <svg
      viewBox="0 0 338 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-8 w-auto select-none ${className}`}
      role="img"
      aria-label="RoadAware"
    >
      {/* R */}
      <path
        d="M4 42V10H19.4C25.6 10 29.6 13.4 29.6 19.1C29.6 23.6 27.1 26.7 23.0 27.9L30.6 42H23.7L17.0 29.0H10.5V42H4ZM10.5 23.7H18.8C21.7 23.7 23.3 22.1 23.3 19.3C23.3 16.6 21.7 15.1 18.8 15.1H10.5V23.7Z"
        fill={textColor}
      />

      {/* O */}
      <path
        d="M50.5 42.6C40.7 42.6 34.4 35.8 34.4 26C34.4 16.2 40.7 9.4 50.5 9.4C60.3 9.4 66.6 16.2 66.6 26C66.6 35.8 60.3 42.6 50.5 42.6ZM50.5 36.9C56.4 36.9 60.0 32.6 60.0 26C60.0 19.4 56.4 15.1 50.5 15.1C44.6 15.1 41.0 19.4 41.0 26C41.0 32.6 44.6 36.9 50.5 36.9Z"
        fill={textColor}
      />

      {/* Official Green Highway Ribbon 'A' with Open Center Road & Dashed Stripes */}
      <g>
        {/* Left ascending highway lane */}
        <path
          d="M72.6 42L87.8 9.2H94.8L81.2 42H72.6Z"
          fill={roadGreen}
        />
        {/* Right descending highway lane */}
        <path
          d="M110.0 42L94.8 9.2H87.8L101.4 42H110.0Z"
          fill={roadGreen}
        />
        {/* Center highway asphalt gap between lanes */}
        <path
          d="M91.3 14.5L81.8 42H100.8L91.3 14.5Z"
          fill={stripeColor}
        />
        {/* Inner road surface tint to frame dashed stripes cleanly */}
        <path
          d="M91.3 15.2L82.4 42H100.2L91.3 15.2Z"
          fill={roadGreen}
          fillOpacity="0.14"
        />
        {/* Vertical dashed center highway stripes */}
        <rect x="90.3" y="18.0" width="2.0" height="4.2" rx="0.6" fill={roadGreen} />
        <rect x="90.1" y="25.2" width="2.4" height="5.2" rx="0.6" fill={roadGreen} />
        <rect x="89.9" y="33.5" width="2.8" height="6.8" rx="0.6" fill={roadGreen} />
      </g>

      {/* D */}
      <path
        d="M116.5 42V10H128.4C138.2 10 144.4 16.1 144.4 26C144.4 35.9 138.2 42 128.4 42H116.5ZM123.0 36.5H128.2C134.1 36.5 137.8 32.5 137.8 26C137.8 19.5 134.1 15.5 128.2 15.5H123.0V36.5Z"
        fill={textColor}
      />

      {/* A */}
      <path
        d="M148.5 42L160.8 10H168.0L180.3 42H173.4L170.7 34.7H158.1L155.4 42H148.5ZM159.9 29.4H168.9L164.4 16.8L159.9 29.4Z"
        fill={textColor}
      />

      {/* W */}
      <path
        d="M188.6 42L180.4 10H187.2L192.6 33.4L198.7 10H204.7L210.8 33.4L216.2 10H223.0L214.8 42H207.8L201.7 19.6L195.6 42H188.6Z"
        fill={textColor}
      />

      {/* A */}
      <path
        d="M223.4 42L235.7 10H242.9L255.2 42H248.3L245.6 34.7H233.0L230.3 42H223.4ZM234.8 29.4H243.8L239.3 16.8L234.8 29.4Z"
        fill={textColor}
      />

      {/* R */}
      <path
        d="M260.4 42V10H275.8C282.0 10 286.0 13.4 286.0 19.1C286.0 23.6 283.5 26.7 279.4 27.9L287.0 42H280.1L273.4 29.0H266.9V42H260.4ZM266.9 23.7H275.2C278.1 23.7 279.7 22.1 279.7 19.3C279.7 16.6 278.1 15.1 275.2 15.1H266.9V23.7Z"
        fill={textColor}
      />

      {/* E */}
      <path
        d="M293.0 42V10H316.0V15.5H299.5V23.1H314.3V28.5H299.5V36.5H316.5V42H293.0Z"
        fill={textColor}
      />
    </svg>
  );
};
