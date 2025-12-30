import React, { useRef, useState } from "react";
import { Product } from "../types";
import { useCartStore } from "../store/useCart";
import { OptimizedImage } from "./OptimizedImage";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingBag,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

interface RecentlyViewedProps {
  products: Product[];
  isDarkMode: boolean;
  onOpenProduct?: (product: Product) => void;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RECENTLY VIEWED COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export const RecentlyViewed: React.FC<RecentlyViewedProps> = ({
  products,
  isDarkMode,
  onOpenProduct,
}) => {
  const { memory, wishlist, toggleWishlist, addToCart, cart } = useCartStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Get recently viewed products from memory
  const recentProducts = React.useMemo(() => {
    const productIds = memory
      .sort((a, b) => b.lingeredAt - a.lingeredAt)
      .slice(0, 10)
      .map((m) => m.id);

    return products.filter((p) => productIds.includes(p.id));
  }, [memory, products]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 300;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  if (recentProducts.length === 0) return null;

  return (
    <section className="py-16 md:py-24 px-6 md:px-12 lg:px-16">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-4">
          <Clock size={20} className="opacity-40" />
          <div>
            <h2 className="font-serif text-2xl md:text-3xl italic font-light">
              Recently Viewed
            </h2>
            <p className="text-[10px] uppercase tracking-[0.3em] opacity-40 mt-1">
              {recentProducts.length} items in your memory
            </p>
          </div>
        </div>

        {/* Navigation Arrows */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className={`
              w-10 h-10 rounded-full border flex items-center justify-center
              transition-all duration-300
              ${
                canScrollLeft
                  ? "border-current/20 hover:bg-current/5 opacity-100"
                  : "border-current/10 opacity-30 cursor-not-allowed"
              }
            `}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className={`
              w-10 h-10 rounded-full border flex items-center justify-center
              transition-all duration-300
              ${
                canScrollRight
                  ? "border-current/20 hover:bg-current/5 opacity-100"
                  : "border-current/10 opacity-30 cursor-not-allowed"
              }
            `}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Scrollable Product Row */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 -mx-6 px-6 md:-mx-12 md:px-12 lg:-mx-16 lg:px-16"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {recentProducts.map((product) => {
          const isInWishlist = wishlist.includes(product.id);
          const isInCart = cart.some((item) => item.id === product.id);

          return (
            <div
              key={product.id}
              className="flex-shrink-0 w-48 md:w-56 group cursor-pointer"
              onClick={() => onOpenProduct?.(product)}
            >
              {/* Image */}
              <div
                className={`
                relative aspect-[3/4] rounded-xl overflow-hidden mb-4
                ${isDarkMode ? "bg-stone-800/50" : "bg-stone-100/50"}
              `}
              >
                <OptimizedImage
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Overlay */}
                <div
                  className={`
                  absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300
                  ${
                    isDarkMode
                      ? "bg-gradient-to-t from-stone-900/80 to-transparent"
                      : "bg-gradient-to-t from-white/80 to-transparent"
                  }
                `}
                />

                {/* Wishlist Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(product.id);
                  }}
                  className={`
                    absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center
                    transition-all duration-300
                    ${
                      isInWishlist
                        ? isDarkMode
                          ? "bg-stone-100 text-stone-900"
                          : "bg-stone-900 text-stone-100"
                        : "bg-black/20 backdrop-blur-sm text-white opacity-0 group-hover:opacity-100"
                    }
                  `}
                >
                  <Heart
                    size={14}
                    fill={isInWishlist ? "currentColor" : "none"}
                  />
                </button>

                {/* Quick Add */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isInCart) addToCart(product);
                  }}
                  className={`
                    absolute bottom-3 left-3 right-3 py-2 rounded-lg
                    text-[9px] uppercase tracking-[0.1em] font-medium
                    flex items-center justify-center gap-1.5
                    opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0
                    transition-all duration-300
                    ${
                      isInCart
                        ? "bg-green-500 text-white"
                        : isDarkMode
                        ? "bg-stone-100 text-stone-900"
                        : "bg-stone-900 text-stone-100"
                    }
                  `}
                >
                  <ShoppingBag size={12} />
                  {isInCart ? "Added" : "Quick Add"}
                </button>
              </div>

              {/* Info */}
              <h3 className="font-serif text-base italic font-light truncate">
                {product.name}
              </h3>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[10px] uppercase tracking-widest opacity-40">
                  {product.materialFilter}
                </span>
                <span className="font-mono text-sm opacity-60">
                  ${product.price}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default RecentlyViewed;
