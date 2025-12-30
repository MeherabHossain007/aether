import React, { useState, useRef, useEffect } from "react";
import { Product } from "../types";
import { OptimizedImage } from "./OptimizedImage";
import { useCartStore } from "../store/useCart";
import { Eye, X, ArrowRight, Heart, Check, MoveDown } from "lucide-react";

interface ArtifactProps {
  product: Product;
  index: number;
  align?: "left" | "center" | "right";
}

export const ProductCard: React.FC<ArtifactProps> = ({
  product,
  index,
  align = "left",
}) => {
  const addToCart = useCartStore((state) => state.addToCart);
  const addToMemory = useCartStore((state) => state.addToMemory);
  const { wishlist, toggleWishlist, emotionalState, quietMode } =
    useCartStore();

  // Interaction State
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartY, setDragStartY] = useState<number>(0);
  const [progress, setProgress] = useState(0);

  const [isCaptured, setIsCaptured] = useState(false);
  const [justAcquired, setJustAcquired] = useState(false);
  const [showQuickView, setShowQuickView] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inWishlist = wishlist.includes(product.id);

  // Linger Detection for Memory
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
          const timer = setTimeout(() => addToMemory(product), 2000);
          return () => clearTimeout(timer);
        }
      },
      { threshold: 0.6 }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [product, addToMemory]);

  // --- DRAG INTERACTION LOGIC ---
  const DRAG_THRESHOLD = 150; // px to pull down

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (isCaptured || showQuickView) return;

    // For touch, we need to be careful not to block scroll unless we are sure.
    // But since we want a specific gesture, we'll capture it on the image container.
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    setIsDragging(true);
    setDragStartY(clientY);
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || isCaptured) return;

    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    const deltaY = clientY - dragStartY;

    // Only calculate progress for downward drag
    // We clamp it between 0 and 100
    if (deltaY > 0) {
      const p = Math.min((deltaY / DRAG_THRESHOLD) * 100, 100);
      setProgress(p);

      if (p >= 100) {
        completeAcquisition();
      }
    } else {
      setProgress(0);
    }
  };

  const handleDragEnd = () => {
    if (isCaptured) return;
    setIsDragging(false);
    setProgress(0);
  };

  const completeAcquisition = () => {
    setIsDragging(false);
    setIsCaptured(true);
    setJustAcquired(true);
    addToCart(product);

    // Reset state after animation
    setTimeout(() => {
      setJustAcquired(false);
      setIsCaptured(false);
      setProgress(0);
    }, 2500);
  };

  // Dynamic Alignment Classes
  const textAlignClass =
    align === "right"
      ? "items-end text-right"
      : align === "center"
      ? "items-center text-center"
      : "items-start text-left";

  return (
    <>
      <div
        ref={containerRef}
        data-product-index={index}
        className={`
            relative flex flex-col w-full group/card 
            ${textAlignClass} 
            ${
              emotionalState === "rushed"
                ? "opacity-50 blur-[1px]"
                : "opacity-100"
            }
            transition-all duration-700
        `}
      >
        {/* Chapter Header */}
        <div
          className={`mb-5 md:mb-7 flex items-center gap-3 md:gap-4 ${
            align === "right" ? "flex-row-reverse" : ""
          }`}
        >
          <div className="relative">
            <span className="font-mono text-[10px] tabular-nums opacity-25 group-hover/card:opacity-50 transition-opacity duration-500 font-light">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="absolute -bottom-1.5 left-0 w-full h-px bg-current opacity-0 group-hover/card:opacity-15 transition-all duration-500 transform scale-x-0 group-hover/card:scale-x-100" />
          </div>
          <div className="h-px w-8 md:w-12 bg-current opacity-15 group-hover/card:w-14 md:group-hover/card:w-20 transition-all duration-700" />
          <span className="text-[9px] uppercase tracking-[0.3em] font-light opacity-35 group-hover/card:opacity-55 transition-opacity duration-500">
            {product.chapter}
          </span>
        </div>

        {/* --- VISUAL ARTIFACT (IMAGE CARD) --- */}
        <div
          className="relative w-full aspect-[4/5] overflow-hidden cursor-grab active:cursor-grabbing touch-none select-none group/image"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            handleDragEnd();
          }}
          onMouseDown={handleDragStart}
          onMouseMove={handleDragMove}
          onMouseUp={handleDragEnd}
          onTouchStart={handleDragStart}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
        >
          {/* Card Background with Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-stone-100 via-stone-50 to-stone-100 dark:from-stone-800 dark:via-stone-900 dark:to-stone-800" />

          {/* Subtle Border Frame */}
          <div className="absolute inset-0 border border-current/[0.03] group-hover/image:border-current/[0.08] transition-colors duration-700 z-30 pointer-events-none" />

          {/* Corner Accents */}
          <div className="absolute top-0 left-0 w-4 h-4 border-l border-t border-current/10 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 z-30" />
          <div className="absolute top-0 right-0 w-4 h-4 border-r border-t border-current/10 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 z-30" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-l border-b border-current/10 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 z-30" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-r border-b border-current/10 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 z-30" />
          {/* Timestamp Badge */}
          <div
            className={`absolute top-6 left-6 z-20 pointer-events-none transition-all duration-500 ${
              isDragging
                ? "opacity-0 -translate-y-2"
                : "opacity-100 translate-y-0"
            }`}
          >
            <span className="inline-flex items-center gap-2.5 bg-white/95 backdrop-blur-sm text-stone-800 text-[8px] uppercase tracking-[0.2em] px-3.5 py-2 font-light shadow-sm">
              <span className="w-1 h-1 rounded-full bg-stone-400" />
              {product.culturalTimestamp}
            </span>
          </div>

          {/* Wishlist Button (Top Right) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={`absolute top-5 right-5 z-30 w-10 h-10 flex items-center justify-center rounded-full transition-all duration-500 ${
              inWishlist
                ? "bg-stone-900 text-white scale-100 opacity-100"
                : "bg-white/90 backdrop-blur-sm text-stone-900 hover:bg-stone-900 hover:text-white"
            } ${
              isDragging
                ? "opacity-0 scale-90"
                : "opacity-0 group-hover/card:opacity-100 scale-90 group-hover/card:scale-100"
            }`}
          >
            <Heart
              size={16}
              fill={inWishlist ? "currentColor" : "none"}
              strokeWidth={1.5}
            />
          </button>

          {/* Main Images - Reveal Effect */}
          <div className="relative w-full h-full pointer-events-none">
            {/* Secondary Image (Atelier) - Visible on Hover OR Drag */}
            <div
              className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                isHovered || isDragging ? "opacity-100" : "opacity-0"
              }`}
            >
              <OptimizedImage
                src={product.detailImage}
                alt={`${product.name} Detail`}
                className={`w-full h-full object-cover transition-transform duration-300 ease-out ${
                  isDragging ? "scale-110" : "scale-105"
                }`}
              />
              {/* Darken overlay during drag for contrast with ring */}
              <div
                className={`absolute inset-0 bg-black/20 transition-opacity duration-300 ${
                  isDragging ? "opacity-100" : "opacity-0"
                }`}
              />
            </div>

            {/* Primary Image (Editorial) - Visible by default */}
            <div
              className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                isHovered || isDragging ? "opacity-0" : "opacity-100"
              }`}
            >
              <OptimizedImage
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* --- PULL / DRAG INDICATORS --- */}

          {/* 1. Hover Hint - Refined */}
          <div
            className={`
                absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none
                flex flex-col items-center gap-3
                transition-all duration-700 ease-out
                ${
                  isHovered && !isDragging && !justAcquired
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-6"
                }
            `}
          >
            <div className="w-12 h-12 rounded-full border border-white/30 flex items-center justify-center backdrop-blur-sm bg-black/10">
              <MoveDown
                size={18}
                strokeWidth={1.5}
                className="text-white animate-bounce"
              />
            </div>
            <span className="text-[10px] uppercase tracking-[0.3em] font-medium text-white drop-shadow-lg">
              Pull to Add
            </span>
          </div>

          {/* 2. Drag Progress Ring - Premium */}
          <div
            className={`
                absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none
                transition-all duration-300 ease-out
                ${isDragging ? "opacity-100 scale-100" : "opacity-0 scale-75"}
            `}
          >
            <div className="relative w-28 h-28 flex items-center justify-center">
              {/* Outer glow */}
              <div className="absolute inset-0 rounded-full bg-white/5 backdrop-blur-md" />

              {/* Progress SVG */}
              <svg className="absolute inset-0 w-full h-full -rotate-90 overflow-visible">
                {/* Background circle */}
                <circle
                  cx="50%"
                  cy="50%"
                  r="50"
                  fill="none"
                  stroke="white"
                  strokeWidth="1"
                  className="opacity-10"
                />
                {/* Progress circle */}
                <circle
                  cx="50%"
                  cy="50%"
                  r="50"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  strokeDasharray={314}
                  strokeDashoffset={314 - (314 * progress) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-100 ease-linear drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                />
              </svg>

              {/* Center Content */}
              <div className="relative flex flex-col items-center">
                <span className="text-white font-serif italic text-2xl drop-shadow-lg">
                  {Math.round(progress)}%
                </span>
                <span className="text-[8px] uppercase tracking-widest text-white/60 mt-1">
                  {progress >= 100 ? "Release" : "Hold"}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Success State - Celebratory */}
          <div
            className={`
                absolute inset-0 z-50 flex flex-col items-center justify-center
                transition-all duration-700
                ${
                  justAcquired ? "opacity-100" : "opacity-0 pointer-events-none"
                }
            `}
          >
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-b from-stone-900/60 via-stone-900/80 to-stone-900/60 backdrop-blur-sm" />

            {/* Content */}
            <div className="relative flex flex-col items-center">
              {/* Success Ring */}
              <div
                className={`w-16 h-16 rounded-full border-2 border-white flex items-center justify-center mb-6 ${
                  justAcquired ? "animate-in zoom-in duration-500" : ""
                }`}
              >
                <Check size={28} className="text-white" strokeWidth={1.5} />
              </div>

              <span
                className={`font-serif italic text-3xl md:text-4xl text-white mb-2 ${
                  justAcquired
                    ? "animate-in slide-in-from-bottom-4 duration-700"
                    : ""
                }`}
              >
                Acquired
              </span>
              <span className="text-[10px] uppercase tracking-[0.3em] text-white/60">
                Added to your bag
              </span>
            </div>
          </div>
        </div>

        {/* --- PRODUCT INFO --- */}
        <div
          className={`mt-7 md:mt-9 flex flex-col gap-3 md:gap-4 w-full relative z-10 ${
            align === "right" ? "items-end" : "items-start"
          }`}
        >
          {/* Product Name & Price Row */}
          <div
            className={`flex items-baseline gap-4 w-full cursor-pointer group/title ${
              align === "right" ? "flex-row-reverse" : ""
            }`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowQuickView(true);
            }}
          >
            <h3 className="font-serif text-xl md:text-2xl lg:text-[1.8rem] italic tracking-tight group-hover/title:opacity-55 transition-all duration-500 font-light">
              {product.name}
            </h3>
            <div className="flex-1 h-px bg-gradient-to-r from-current to-transparent opacity-0 group-hover/card:opacity-8 transition-opacity duration-700 hidden md:block" />
            <div className="flex items-baseline gap-2.5 flex-shrink-0">
              <span className="text-[9px] uppercase tracking-wider opacity-25 font-light">
                USD
              </span>
              <span className="font-mono text-sm tracking-wide opacity-45 group-hover/title:opacity-75 transition-opacity duration-300 font-light">
                {product.price}
              </span>
            </div>
          </div>

          {/* Poetic Description */}
          <p
            className={`font-sans text-[11px] md:text-xs leading-relaxed opacity-30 max-w-[320px] line-clamp-2 group-hover/card:opacity-45 transition-opacity duration-500 font-light ${
              align === "right" ? "text-right" : "text-left"
            }`}
          >
            {product.poeticHeading}
          </p>

          {/* Material Tag & Color Options */}
          <div
            className={`mt-5 flex items-center gap-5 transform transition-all duration-700 ${
              align === "right" ? "flex-row-reverse" : ""
            } opacity-0 group-hover/card:opacity-100 translate-y-3 group-hover/card:translate-y-0`}
          >
            <span className="text-[8px] uppercase tracking-[0.25em] px-4 py-2 border border-current/12 hover:border-current/25 hover:bg-current/3 transition-all duration-300 font-light">
              {product.materialFilter}
            </span>
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full border border-current/15 hover:border-current/35 transition-colors cursor-pointer" />
              <span className="w-3 h-3 rounded-full bg-stone-800 dark:bg-stone-200 hover:scale-110 transition-transform cursor-pointer" />
              <span className="w-3 h-3 rounded-full border border-current/15 hover:border-current/35 transition-colors cursor-pointer" />
            </div>
          </div>

          {/* Quick View CTA */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowQuickView(true);
            }}
            className={`mt-4 md:mt-5 px-5 py-2.5 border border-current/15 hover:border-current/35 hover:bg-current/5 opacity-0 group-hover/card:opacity-100 transition-all duration-500 delay-100 transform translate-y-3 group-hover/card:translate-y-0 cursor-pointer ${
              align === "right" ? "self-end" : "self-start"
            }`}
          >
            <span className="text-[8px] uppercase tracking-[0.25em] opacity-55 hover:opacity-100 transition-opacity flex items-center gap-2.5 font-light">
              <Eye size={11} />
              <span>View Details</span>
              <ArrowRight size={9} />
            </span>
          </button>
        </div>
      </div>

      {/* --- QUICK VIEW MODAL --- Rendered at root level to avoid z-index issues */}
      {showQuickView && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-8"
          style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowQuickView(false);
            }}
            style={{ cursor: "pointer" }}
          />

          {/* Modal Container */}
          <div
            className="relative w-full max-w-6xl h-[90vh] md:h-[85vh] bg-[#fafaf9] grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowQuickView(false);
              }}
              className="absolute top-6 right-6 z-50 w-12 h-12 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-full hover:bg-stone-900 hover:text-white transition-all duration-500 group shadow-lg cursor-pointer"
            >
              <X
                size={18}
                className="group-hover:rotate-90 transition-transform duration-500"
              />
            </button>

            {/* Left: Gallery */}
            <div className="relative h-1/2 md:h-full bg-gradient-to-br from-stone-100 to-stone-50 overflow-hidden">
              <OptimizedImage
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-[2s] hover:scale-105"
              />

              {/* Gallery Navigation */}
              <div className="absolute bottom-8 left-8 right-8 flex items-center justify-between">
                <div className="flex gap-2">
                  <div className="w-12 h-1 bg-stone-900 rounded-full" />
                  <div className="w-6 h-1 bg-stone-900/20 rounded-full" />
                  <div className="w-6 h-1 bg-stone-900/20 rounded-full" />
                </div>
                <span className="text-[9px] uppercase tracking-widest text-stone-500">
                  1 / 3
                </span>
              </div>

              {/* Wishlist in Gallery */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(product.id);
                }}
                className="absolute top-8 left-8 w-12 h-12 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-full hover:bg-stone-900 hover:text-white transition-all duration-300 shadow-lg"
              >
                <Heart
                  size={18}
                  fill={inWishlist ? "currentColor" : "none"}
                  strokeWidth={1.5}
                />
              </button>
            </div>

            {/* Right: Details */}
            <div className="h-1/2 md:h-full overflow-y-auto p-8 md:p-12 lg:p-16 flex flex-col bg-[#fafaf9]">
              <div className="flex-1">
                {/* Breadcrumb */}
                <div className="flex items-center gap-4 mb-10">
                  <span className="text-[9px] uppercase tracking-[0.35em] text-stone-400 font-light">
                    Chapter {product.chapter}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-stone-300" />
                  <span className="text-[9px] uppercase tracking-[0.35em] text-stone-400 font-light">
                    {product.materialFilter}
                  </span>
                </div>

                {/* Title */}
                <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl italic text-stone-900 mb-5 leading-[1.1] font-light tracking-tight">
                  {product.name}
                </h2>

                {/* Price & Availability */}
                <div className="flex items-center gap-6 mb-12">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-[9px] uppercase tracking-wider text-stone-400 font-light">
                      USD
                    </span>
                    <span className="font-mono text-2xl text-stone-900 font-light">
                      {product.price}
                    </span>
                  </div>
                  <span className="text-[8px] uppercase tracking-[0.2em] px-4 py-2 bg-emerald-50 text-emerald-700 font-medium">
                    In Stock
                  </span>
                </div>

                {/* Description */}
                <div className="mb-12">
                  <p className="font-sans text-sm md:text-[15px] leading-7 text-stone-600 mb-5 font-light">
                    {product.description}
                  </p>
                  <p className="font-sans text-sm leading-7 text-stone-400 italic font-light">
                    {product.fit}
                  </p>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-8 py-10 border-y border-stone-150">
                  <div>
                    <span className="block text-[8px] uppercase tracking-[0.25em] text-stone-400 mb-3 font-light">
                      Material
                    </span>
                    <span className="font-serif italic text-lg text-stone-900 font-light">
                      {product.materialFilter}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase tracking-[0.25em] text-stone-400 mb-3 font-light">
                      Origin
                    </span>
                    <span className="font-serif italic text-lg text-stone-900 font-light">
                      {product.origin}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase tracking-[0.25em] text-stone-400 mb-3 font-light">
                      Season
                    </span>
                    <span className="font-serif italic text-lg text-stone-900 font-light">
                      {product.culturalTimestamp}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase tracking-[0.25em] text-stone-400 mb-3 font-light">
                      Care
                    </span>
                    <span className="font-serif italic text-lg text-stone-900 font-light">
                      Dry Clean
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-10 space-y-5">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    addToCart(product);
                    setShowQuickView(false);
                  }}
                  className="w-full bg-stone-900 text-white py-5 flex items-center justify-center gap-4 hover:bg-stone-800 transition-all duration-300 group cursor-pointer"
                >
                  <span className="text-[10px] uppercase tracking-[0.3em] font-medium">
                    Add to Bag
                  </span>
                  <ArrowRight
                    size={15}
                    className="group-hover:translate-x-2 transition-transform duration-300"
                  />
                </button>
                <button
                  onClick={(e) => e.stopPropagation()}
                  className="w-full py-5 text-[9px] uppercase tracking-[0.25em] text-stone-400 hover:text-stone-900 transition-colors duration-300 font-light cursor-pointer"
                >
                  View Full Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
