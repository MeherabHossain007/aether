import React, { useState, useEffect, useCallback } from "react";
import { Product } from "../types";
import { OptimizedImage } from "./OptimizedImage";
import { useCartStore } from "../store/useCart";
import { useToast } from "./Toast";
import {
  X,
  Heart,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Check,
  Ruler,
  MapPin,
  Sparkles,
  ArrowRight,
  Minus,
  Plus,
  Share2,
  Maximize2,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onNavigate?: (direction: "prev" | "next") => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  onViewCart?: () => void;
}

type ImageView = "main" | "detail" | "patina";
type Size = "XS" | "S" | "M" | "L" | "XL" | "XXL";

const SIZES: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];

const SIZE_GUIDE: Record<
  Size,
  { chest: string; waist: string; length: string }
> = {
  XS: { chest: '34"', waist: '28"', length: '26"' },
  S: { chest: '36"', waist: '30"', length: '27"' },
  M: { chest: '38"', waist: '32"', length: '28"' },
  L: { chest: '40"', waist: '34"', length: '29"' },
  XL: { chest: '42"', waist: '36"', length: '30"' },
  XXL: { chest: '44"', waist: '38"', length: '31"' },
};

// ═══════════════════════════════════════════════════════════════════════════════
// PRODUCT DETAIL MODAL COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  isDarkMode,
  onNavigate,
  hasPrev = false,
  hasNext = false,
  onViewCart,
}) => {
  const { addToCart, wishlist, toggleWishlist, cart } = useCartStore();
  const { addToast } = useToast();

  // Local State
  const [selectedSize, setSelectedSize] = useState<Size | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState<ImageView>("main");
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  const isInWishlist = product ? wishlist.includes(product.id) : false;
  const isInCart = product
    ? cart.some((item) => item.id === product.id)
    : false;

  // Reset state when product changes
  useEffect(() => {
    if (product) {
      setSelectedSize(null);
      setQuantity(1);
      setActiveImage("main");
      setJustAdded(false);
      setIsZoomed(false);
    }
  }, [product?.id]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onNavigate?.("prev");
      if (e.key === "ArrowRight" && hasNext) onNavigate?.("next");
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, hasPrev, hasNext, onNavigate, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleAddToCart = useCallback(() => {
    if (!product || !selectedSize) return;

    setIsAdding(true);

    // Simulate a brief delay for visual feedback
    setTimeout(() => {
      addToCart(product);
      setIsAdding(false);
      setJustAdded(true);

      addToast({
        type: "cart",
        title: "Added to Bag",
        message: `${product.name} (${selectedSize}) has been added to your bag.`,
        duration: 4000,
        action: onViewCart
          ? {
              label: "View Bag",
              onClick: onViewCart,
            }
          : undefined,
      });

      setTimeout(() => setJustAdded(false), 2500);
    }, 600);
  }, [product, selectedSize, addToCart, addToast, onViewCart]);

  const handleWishlistToggle = useCallback(() => {
    if (!product) return;
    const wasInWishlist = wishlist.includes(product.id);
    toggleWishlist(product.id);

    addToast({
      type: "wishlist",
      title: wasInWishlist ? "Removed from Wishlist" : "Added to Wishlist",
      message: wasInWishlist
        ? `${product.name} has been removed.`
        : `${product.name} saved to your wishlist.`,
      duration: 3000,
    });
  }, [product, wishlist, toggleWishlist, addToast]);

  const getImageUrl = () => {
    if (!product) return "";
    switch (activeImage) {
      case "detail":
        return product.detailImage;
      case "patina":
        return product.patinaImage;
      default:
        return product.image;
    }
  };

  if (!product) return null;

  return (
    <div
      className={`
        fixed inset-0 z-[200] transition-all duration-700 ease-out
        ${
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }
      `}
    >
      {/* Backdrop */}
      <div
        className={`
          absolute inset-0 transition-all duration-700
          ${isDarkMode ? "bg-stone-950/98" : "bg-white/98"}
          backdrop-blur-3xl
        `}
        onClick={onClose}
      />

      {/* Content Container */}
      <div
        className={`
          relative h-full w-full overflow-y-auto
          transition-all duration-700 delay-100
          ${isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 px-6 md:px-12 py-6 flex items-center justify-between">
          {/* Navigation Arrows */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate?.("prev")}
              disabled={!hasPrev}
              className={`
                w-12 h-12 rounded-xl flex items-center justify-center
                transition-all duration-300 backdrop-blur-md
                ${
                  hasPrev
                    ? isDarkMode
                      ? "bg-white/5 border border-white/10 hover:bg-white/10 opacity-100"
                      : "bg-black/5 border border-black/10 hover:bg-black/10 opacity-100"
                    : "border border-current/10 opacity-30 cursor-not-allowed"
                }
              `}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => onNavigate?.("next")}
              disabled={!hasNext}
              className={`
                w-12 h-12 rounded-xl flex items-center justify-center
                transition-all duration-300 backdrop-blur-md
                ${
                  hasNext
                    ? isDarkMode
                      ? "bg-white/5 border border-white/10 hover:bg-white/10 opacity-100"
                      : "bg-black/5 border border-black/10 hover:bg-black/10 opacity-100"
                    : "border border-current/10 opacity-30 cursor-not-allowed"
                }
              `}
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleWishlistToggle}
              className={`
                w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 backdrop-blur-md
                ${
                  isInWishlist
                    ? isDarkMode
                      ? "bg-stone-100 text-stone-900"
                      : "bg-stone-900 text-stone-100"
                    : isDarkMode
                    ? "bg-white/5 border border-white/10 hover:bg-white/10"
                    : "bg-black/5 border border-black/10 hover:bg-black/10"
                }
              `}
            >
              <Heart size={18} fill={isInWishlist ? "currentColor" : "none"} />
            </button>
            <button
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 backdrop-blur-md ${
                isDarkMode
                  ? "bg-white/5 border border-white/10 hover:bg-white/10"
                  : "bg-black/5 border border-black/10 hover:bg-black/10"
              }`}
            >
              <Share2 size={18} />
            </button>
            <button
              onClick={onClose}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 backdrop-blur-md ${
                isDarkMode
                  ? "bg-white/5 border border-white/10 hover:bg-white/10"
                  : "bg-black/5 border border-black/10 hover:bg-black/10"
              }`}
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Main Content */}
        <div className="min-h-screen grid lg:grid-cols-2 gap-0">
          {/* Left: Image Gallery */}
          <div className="relative h-screen lg:sticky lg:top-0 flex flex-col">
            {/* Main Image */}
            <div
              className={`
                flex-1 relative overflow-hidden
                ${isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"}
              `}
              onClick={() => setIsZoomed(!isZoomed)}
            >
              <OptimizedImage
                src={getImageUrl()}
                alt={product.name}
                className={`
                  w-full h-full object-cover transition-all duration-1000 ease-out
                  ${isZoomed ? "scale-[1.8]" : "scale-100"}
                `}
              />

              {/* Cinematic Vignette */}
              <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.1)_100%)]" />

              {/* Zoom Indicator */}
              <div
                className={`absolute bottom-8 right-8 flex items-center gap-2 px-4 py-2 rounded-xl backdrop-blur-md ${
                  isDarkMode ? "bg-white/10" : "bg-black/10"
                } opacity-60 hover:opacity-100 transition-opacity`}
              >
                <Maximize2 size={16} />
                <span className="text-[9px] uppercase tracking-wider">
                  {isZoomed ? "Zoom Out" : "Zoom In"}
                </span>
              </div>
            </div>

            {/* Image Thumbnails */}
            <div className="absolute bottom-8 left-8 flex gap-3">
              {(["main", "detail", "patina"] as ImageView[]).map(
                (view, idx) => (
                  <button
                    key={view}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImage(view);
                    }}
                    className={`
                    w-20 h-24 rounded-xl overflow-hidden transition-all duration-500 relative group
                    ${
                      activeImage === view
                        ? "ring-2 ring-current/40 scale-105 shadow-lg"
                        : "opacity-60 hover:opacity-90 hover:scale-105"
                    }
                  `}
                  >
                    <OptimizedImage
                      src={
                        view === "main"
                          ? product.image
                          : view === "detail"
                          ? product.detailImage
                          : product.patinaImage
                      }
                      alt={`${product.name} ${view}`}
                      className="w-full h-full object-cover"
                    />
                    {/* View Label */}
                    <div
                      className={`absolute inset-x-0 bottom-0 py-1.5 text-center text-[7px] uppercase tracking-wider ${
                        isDarkMode ? "bg-black/60" : "bg-white/80"
                      } backdrop-blur-sm`}
                    >
                      {view === "main"
                        ? "Current"
                        : view === "detail"
                        ? "Detail"
                        : "Patina"}
                    </div>
                  </button>
                )
              )}
            </div>

            {/* Image View Labels */}
            <div className="absolute top-24 left-8">
              <span
                className={`
                inline-flex items-center gap-2 px-4 py-2 text-[9px] uppercase tracking-[0.15em] rounded-xl backdrop-blur-md
                ${isDarkMode ? "bg-white/10" : "bg-black/10"}
              `}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current opacity-50" />
                {activeImage === "main" && "Current Season"}
                {activeImage === "detail" && "Construction Detail"}
                {activeImage === "patina" && "After 5 Years"}
              </span>
            </div>
          </div>

          {/* Right: Product Details */}
          <div className="flex flex-col justify-center px-8 md:px-16 lg:px-24 py-32">
            {/* Breadcrumb */}
            <div className="flex items-center gap-3 mb-10">
              <span
                className={`text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 rounded-lg ${
                  isDarkMode ? "bg-white/5" : "bg-black/5"
                }`}
              >
                {product.category}
              </span>
              <span className="w-1 h-1 rounded-full bg-current opacity-20" />
              <span
                className={`text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 rounded-lg ${
                  isDarkMode ? "bg-white/5" : "bg-black/5"
                }`}
              >
                Chapter {product.chapter}
              </span>
              <span className="w-1 h-1 rounded-full bg-current opacity-20" />
              <span className="text-[10px] uppercase tracking-[0.2em] opacity-40">
                {product.culturalTimestamp}
              </span>
            </div>

            {/* Title & Price */}
            <div className="mb-12">
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl xl:text-7xl italic font-light tracking-tight mb-5 leading-[0.95]">
                {product.name}
              </h1>
              <p className="font-serif text-lg md:text-xl lg:text-2xl italic opacity-50 mb-8 max-w-xl leading-relaxed">
                "{product.poeticHeading}"
              </p>
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-3xl md:text-4xl">
                  ${product.price}
                </span>
                <span className="text-[10px] uppercase tracking-[0.15em] opacity-40">
                  USD
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="mb-14">
              <p className="text-base md:text-lg lg:text-xl leading-relaxed opacity-55 font-light">
                {product.description}
              </p>
            </div>

            {/* Size Selection */}
            <div className="mb-12">
              <div className="flex items-center justify-between mb-5">
                <span className="text-[10px] uppercase tracking-[0.25em] opacity-60">
                  Select Size
                </span>
                <button
                  onClick={() => setShowSizeGuide(!showSizeGuide)}
                  className={`flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] px-4 py-2 rounded-xl transition-all duration-300 ${
                    isDarkMode ? "hover:bg-white/5" : "hover:bg-black/5"
                  } opacity-50 hover:opacity-100`}
                >
                  <Ruler size={14} />
                  Size Guide
                </button>
              </div>

              {/* Size Guide Dropdown */}
              {showSizeGuide && (
                <div
                  className={`
                  mb-6 p-6 rounded-xl border
                  ${
                    isDarkMode
                      ? "bg-stone-800/50 border-stone-700/50"
                      : "bg-stone-100/80 border-stone-200"
                  }
                `}
                >
                  <div className="grid grid-cols-4 gap-4 text-[10px] uppercase tracking-wider">
                    <div className="opacity-40">Size</div>
                    <div className="opacity-40">Chest</div>
                    <div className="opacity-40">Waist</div>
                    <div className="opacity-40">Length</div>
                    {SIZES.map((size) => (
                      <React.Fragment key={size}>
                        <div className="font-medium">{size}</div>
                        <div className="opacity-60">
                          {SIZE_GUIDE[size].chest}
                        </div>
                        <div className="opacity-60">
                          {SIZE_GUIDE[size].waist}
                        </div>
                        <div className="opacity-60">
                          {SIZE_GUIDE[size].length}
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Buttons */}
              <div className="flex flex-wrap gap-3">
                {SIZES.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`
                      w-16 h-16 rounded-2xl text-sm font-medium transition-all duration-300
                      ${
                        selectedSize === size
                          ? isDarkMode
                            ? "bg-stone-100 text-stone-900 shadow-lg scale-105"
                            : "bg-stone-900 text-stone-100 shadow-lg scale-105"
                          : isDarkMode
                          ? "border border-stone-700 hover:border-stone-500 hover:bg-white/5"
                          : "border border-stone-200 hover:border-stone-400 hover:bg-black/5"
                      }
                    `}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {!selectedSize && (
                <p className="mt-4 text-[10px] uppercase tracking-[0.15em] text-amber-500/80 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Please select a size
                </p>
              )}
            </div>

            {/* Quantity */}
            <div className="mb-12">
              <span className="block text-[10px] uppercase tracking-[0.25em] opacity-60 mb-5">
                Quantity
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 ${
                    isDarkMode
                      ? "border border-stone-700 hover:bg-white/5"
                      : "border border-stone-200 hover:bg-black/5"
                  }`}
                >
                  <Minus size={16} />
                </button>
                <span className="w-20 text-center font-mono text-2xl">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(10, quantity + 1))}
                  className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 ${
                    isDarkMode
                      ? "border border-stone-700 hover:bg-white/5"
                      : "border border-stone-200 hover:bg-black/5"
                  }`}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <div className="mb-14 space-y-4">
              <button
                onClick={handleAddToCart}
                disabled={!selectedSize || isAdding || justAdded}
                className={`
                  w-full py-6 px-8 rounded-2xl flex items-center justify-center gap-3 
                  text-[11px] uppercase tracking-[0.15em] font-medium
                  transition-all duration-500 shadow-lg hover:shadow-xl
                  ${
                    !selectedSize
                      ? "opacity-40 cursor-not-allowed border border-current/20"
                      : justAdded
                      ? "bg-green-500 text-white"
                      : isInCart
                      ? isDarkMode
                        ? "bg-stone-700 text-stone-300"
                        : "bg-stone-200 text-stone-600"
                      : isDarkMode
                      ? "bg-stone-100 text-stone-900 hover:bg-white"
                      : "bg-stone-900 text-stone-100 hover:bg-stone-800"
                  }
                `}
              >
                {isAdding ? (
                  <>
                    <div className="w-5 h-5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                    <span>Adding...</span>
                  </>
                ) : justAdded ? (
                  <>
                    <Check size={18} />
                    <span>Added to Collection</span>
                  </>
                ) : isInCart ? (
                  <>
                    <ShoppingBag size={18} />
                    <span>Already in Collection</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={18} />
                    <span>Add to Collection — ${product.price * quantity}</span>
                  </>
                )}
              </button>

              {/* View Cart Button - Shows when item is in cart */}
              {(justAdded || isInCart) && onViewCart && (
                <button
                  onClick={() => {
                    onClose();
                    setTimeout(() => onViewCart(), 300);
                  }}
                  className={`
                    w-full py-4 px-8 rounded-xl flex items-center justify-center gap-3 
                    text-[11px] uppercase tracking-[0.2em] font-medium
                    border transition-all duration-300 group
                    ${
                      isDarkMode
                        ? "border-stone-700 hover:bg-stone-800"
                        : "border-stone-200 hover:bg-stone-100"
                    }
                  `}
                >
                  <span>View Collection</span>
                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </button>
              )}
            </div>

            {/* Product Details Accordion */}
            <div className="space-y-6 border-t border-current/10 pt-10">
              {/* Composition */}
              <div className="flex items-start gap-4">
                <Sparkles
                  size={18}
                  className="opacity-40 flex-shrink-0 mt-0.5"
                />
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.3em] opacity-40 mb-1">
                    Composition
                  </span>
                  <span className="text-sm opacity-70">
                    {product.composition}
                  </span>
                </div>
              </div>

              {/* Origin */}
              <div className="flex items-start gap-4">
                <MapPin size={18} className="opacity-40 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.3em] opacity-40 mb-1">
                    Origin
                  </span>
                  <span className="text-sm opacity-70">{product.origin}</span>
                </div>
              </div>

              {/* Fit */}
              <div className="flex items-start gap-4">
                <Ruler size={18} className="opacity-40 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.3em] opacity-40 mb-1">
                    Fit
                  </span>
                  <span className="text-sm opacity-70">{product.fit}</span>
                </div>
              </div>

              {/* Cultural Timestamp */}
              <div className="mt-8 pt-6 border-t border-current/10">
                <span className="block text-[10px] uppercase tracking-[0.3em] opacity-40 mb-2">
                  Cultural Timestamp
                </span>
                <span className="font-serif text-lg italic opacity-60">
                  {product.culturalTimestamp}
                </span>
              </div>

              {/* Imperfection */}
              <div>
                <span className="block text-[10px] uppercase tracking-[0.3em] opacity-40 mb-2">
                  Intentional Imperfection
                </span>
                <span className="font-serif text-lg italic opacity-60">
                  {product.imperfectionIndex}
                </span>
              </div>
            </div>

            {/* Care & Shipping */}
            <div className="mt-12 pt-8 border-t border-current/10 grid grid-cols-2 gap-8">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.3em] opacity-40 mb-3">
                  Care Instructions
                </span>
                <ul className="text-[11px] leading-relaxed opacity-50 space-y-1">
                  <li>• Dry clean only</li>
                  <li>• Store on wooden hanger</li>
                  <li>• Keep away from direct sunlight</li>
                </ul>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.3em] opacity-40 mb-3">
                  Shipping
                </span>
                <ul className="text-[11px] leading-relaxed opacity-50 space-y-1">
                  <li>• Free worldwide delivery</li>
                  <li>• 5-7 business days</li>
                  <li>• Carbon neutral shipping</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;
