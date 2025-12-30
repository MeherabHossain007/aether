import React, { useState } from 'react';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

/**
 * In Next.js, replace this with: 
 * import Image from 'next/image';
 * 
 * And use: <Image src={src} alt={alt} fill ... />
 */
export const OptimizedImage: React.FC<OptimizedImageProps> = ({ 
  src, 
  alt, 
  className, 
  priority = false,
  ...props 
}) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onLoad={() => setIsLoaded(true)}
      className={`
        transition-all duration-700 ease-in-out
        ${isLoaded ? 'opacity-100 blur-0' : 'opacity-0 blur-lg'}
        ${className}
      `}
      {...props}
    />
  );
};