import React, { useState } from 'react';
import { Product } from '../types';

interface ChapterIndexProps {
  products: Product[];
  currentScrollProgress: number;
}

export const ChapterIndex: React.FC<ChapterIndexProps> = ({ products, currentScrollProgress }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const scrollToProduct = (index: number) => {
    // Rough estimation of scroll position based on product index
    // In a real app, we'd use Refs and scrollIntoView
    const productElements = document.querySelectorAll('[data-product-index]');
    if (productElements[index]) {
      productElements[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="fixed left-6 md:left-12 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col gap-6 mix-blend-difference text-white">
      {products.map((product, idx) => (
        <div 
          key={product.id}
          className="group relative flex items-center cursor-pointer"
          onMouseEnter={() => setHoveredIndex(idx)}
          onMouseLeave={() => setHoveredIndex(null)}
          onClick={() => scrollToProduct(idx)}
        >
          {/* Chapter Number */}
          <span 
            className={`
              font-serif text-sm transition-all duration-500
              ${hoveredIndex === idx ? 'opacity-100 translate-x-2' : 'opacity-40'}
            `}
          >
            {product.chapter}
          </span>

          {/* Title Reveal */}
          <span 
            className={`
              absolute left-full ml-4 whitespace-nowrap text-[10px] uppercase tracking-[0.2em]
              transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]
              ${hoveredIndex === idx ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4 pointer-events-none'}
            `}
          >
            {product.chapterTitle}
          </span>
          
          {/* Active Indicator Line if we had scroll tracking logic per chapter, we could light this up */}
        </div>
      ))}
    </div>
  );
};