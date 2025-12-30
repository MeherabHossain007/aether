import React, { useState, useEffect, useMemo } from "react";
import { useCartStore } from "../store/useCart";
import { handleCheckout } from "../lib/stripe";
import {
  ArrowRight,
  MapPin,
  Hammer,
  Package,
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  CreditCard,
  Truck,
  Shield,
  ChevronDown,
  ChevronUp,
  Gift,
  Heart,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { OptimizedImage } from "./OptimizedImage";

interface CartOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
}

export const CartOverlay: React.FC<CartOverlayProps> = ({
  isOpen,
  onClose,
  isDarkMode = false,
}) => {
  const { cart, removeFromCart, total, quietMode, wishlist } = useCartStore();
  const [checkoutPhase, setCheckoutPhase] = useState<
    "list" | "origin" | "craft" | "arrival" | "payment"
  >("list");
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [showPromo, setShowPromo] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => setCheckoutPhase("list"), 500);
    }
  }, [isOpen]);

  // Prevent body scroll when cart is open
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

  const startNarrativeCheckout = () => {
    setCheckoutPhase("origin");
  };

  const advanceNarrative = () => {
    if (checkoutPhase === "origin") setCheckoutPhase("craft");
    else if (checkoutPhase === "craft") setCheckoutPhase("arrival");
    else if (checkoutPhase === "arrival") setCheckoutPhase("payment");
    else if (checkoutPhase === "payment") {
      setIsProcessing(true);
      setTimeout(() => {
        handleCheckout(cart);
        setIsProcessing(false);
      }, 1500);
    }
  };

  const applyPromoCode = () => {
    if (promoCode.toLowerCase() === "aether10") {
      setPromoApplied(true);
    }
  };

  const subtotal = total();
  const discount = promoApplied ? subtotal * 0.1 : 0;
  const shipping = subtotal > 500 ? 0 : 25;
  const finalTotal = subtotal - discount + shipping;

  // Free shipping progress
  const freeShippingThreshold = 500;
  const freeShippingProgress = Math.min(
    (subtotal / freeShippingThreshold) * 100,
    100
  );
  const remainingForFreeShipping = Math.max(
    freeShippingThreshold - subtotal,
    0
  );

  // Calculate total items and unique origins
  const cartStats = useMemo(() => {
    const uniqueOrigins = [...new Set(cart.map((item) => item.origin))];
    const uniqueCategories = [...new Set(cart.map((item) => item.category))];
    return {
      totalItems: cart.length,
      uniqueOrigins,
      uniqueCategories,
      originCount: uniqueOrigins.length,
      categoryCount: uniqueCategories.length,
    };
  }, [cart]);

  // Narrative checkout phases
  if (checkoutPhase !== "list") {
    return (
      <div
        className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-all duration-700 ${
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        } ${
          isDarkMode
            ? "bg-[#0c0a09] text-[#fafaf9]"
            : "bg-[#fafaf9] text-[#1c1917]"
        }`}
      >
        {/* Close Button */}
        <button
          onClick={() => setCheckoutPhase("list")}
          className={`absolute top-6 right-6 w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 ${
            isDarkMode
              ? "bg-stone-800 hover:bg-stone-700"
              : "bg-stone-100 hover:bg-stone-200"
          }`}
        >
          <X size={16} />
        </button>

        <div className="max-w-lg w-full px-8 text-center space-y-8">
          {checkoutPhase === "origin" && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
              <div
                className={`w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center ${
                  isDarkMode ? "bg-stone-800" : "bg-stone-100"
                }`}
              >
                <MapPin size={28} strokeWidth={1} className="opacity-50" />
              </div>
              <h2 className="font-serif text-3xl md:text-4xl italic mb-4">
                The Origin
              </h2>
              <p className="text-sm opacity-60 leading-relaxed max-w-sm mx-auto">
                Your pieces are being gathered from {cartStats.originCount}{" "}
                distinct locations around the world.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {cartStats.uniqueOrigins.map((origin) => (
                  <span
                    key={origin}
                    className={`px-3 py-1.5 text-[9px] uppercase tracking-wider rounded-lg ${
                      isDarkMode ? "bg-stone-800" : "bg-stone-100"
                    } opacity-60`}
                  >
                    {origin}
                  </span>
                ))}
              </div>
            </div>
          )}
          {checkoutPhase === "craft" && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
              <div
                className={`w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center ${
                  isDarkMode ? "bg-stone-800" : "bg-stone-100"
                }`}
              >
                <Hammer size={28} strokeWidth={1} className="opacity-50" />
              </div>
              <h2 className="font-serif text-3xl md:text-4xl italic mb-4">
                The Craft
              </h2>
              <p className="text-sm opacity-60 leading-relaxed max-w-sm mx-auto">
                Each piece carries the signature of its maker. The slight
                irregularities are proof of human touch.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {[...new Set(cart.map((item) => item.imperfectionIndex))].map(
                  (imp) => (
                    <span
                      key={imp}
                      className={`px-3 py-1.5 text-[9px] uppercase tracking-wider rounded-lg ${
                        isDarkMode ? "bg-stone-800" : "bg-stone-100"
                      } opacity-60`}
                    >
                      {imp}
                    </span>
                  )
                )}
              </div>
            </div>
          )}
          {checkoutPhase === "arrival" && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
              <div
                className={`w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center ${
                  isDarkMode ? "bg-stone-800" : "bg-stone-100"
                }`}
              >
                <Package size={28} strokeWidth={1} className="opacity-50" />
              </div>
              <h2 className="font-serif text-3xl md:text-4xl italic mb-4">
                The Arrival
              </h2>
              <p className="text-sm opacity-60 leading-relaxed max-w-sm mx-auto">
                Carefully packaged and delivered to you within 5-7 days.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-4 max-w-xs mx-auto">
                <div
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl ${
                    isDarkMode ? "bg-stone-800" : "bg-stone-100"
                  }`}
                >
                  <Truck size={18} className="opacity-50" />
                  <span className="text-[8px] uppercase tracking-wider opacity-50">
                    Carbon Neutral
                  </span>
                </div>
                <div
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl ${
                    isDarkMode ? "bg-stone-800" : "bg-stone-100"
                  }`}
                >
                  <Gift size={18} className="opacity-50" />
                  <span className="text-[8px] uppercase tracking-wider opacity-50">
                    Gift Ready
                  </span>
                </div>
                <div
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl ${
                    isDarkMode ? "bg-stone-800" : "bg-stone-100"
                  }`}
                >
                  <Shield size={18} className="opacity-50" />
                  <span className="text-[8px] uppercase tracking-wider opacity-50">
                    Insured
                  </span>
                </div>
              </div>
            </div>
          )}
          {checkoutPhase === "payment" && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
              <div
                className={`w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center ${
                  isDarkMode ? "bg-stone-800" : "bg-stone-100"
                }`}
              >
                <CreditCard size={28} strokeWidth={1} className="opacity-50" />
              </div>
              <h2 className="font-serif text-3xl md:text-4xl italic mb-4">
                Complete Order
              </h2>

              {/* Order Summary */}
              <div
                className={`text-left p-5 rounded-xl mb-6 ${
                  isDarkMode ? "bg-stone-800/60" : "bg-stone-100"
                }`}
              >
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between opacity-60">
                    <span>Subtotal ({cart.length} items)</span>
                    <span className="font-mono">
                      ${subtotal.toLocaleString()}
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between text-emerald-500">
                      <span>Discount (10%)</span>
                      <span className="font-mono">
                        -${discount.toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between opacity-60">
                    <span>Shipping</span>
                    <span className="font-mono">
                      {shipping === 0 ? "Free" : `$${shipping}`}
                    </span>
                  </div>
                  <div
                    className={`h-px my-3 ${
                      isDarkMode ? "bg-stone-700" : "bg-stone-200"
                    }`}
                  />
                  <div className="flex justify-between items-center pt-1">
                    <span className="font-medium">Total</span>
                    <span className="font-serif text-2xl italic">
                      ${finalTotal.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] opacity-40">
                You'll be redirected to our secure payment partner.
              </p>
            </div>
          )}

          <button
            onClick={advanceNarrative}
            disabled={isProcessing}
            className={`
              mt-8 group flex items-center gap-3 mx-auto px-8 py-4 rounded-xl
              text-[10px] uppercase tracking-[0.2em] transition-all duration-300
              ${
                isDarkMode
                  ? "bg-stone-100 text-stone-900 hover:bg-white"
                  : "bg-stone-900 text-stone-100 hover:bg-stone-800"
              }
              ${isProcessing ? "opacity-50 cursor-not-allowed" : ""}
            `}
          >
            {isProcessing ? (
              <>
                <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <span>
                  {checkoutPhase === "payment" ? "Pay Now" : "Continue"}
                </span>
                <ArrowRight
                  size={14}
                  className="group-hover:translate-x-1 transition-transform duration-300"
                />
              </>
            )}
          </button>
        </div>

        {/* Progress Steps */}
        <div className="absolute bottom-10 left-0 w-full flex justify-center gap-3">
          {["origin", "craft", "arrival", "payment"].map((step, i) => (
            <div
              key={step}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                ["origin", "craft", "arrival", "payment"].indexOf(
                  checkoutPhase
                ) >= i
                  ? `w-8 ${isDarkMode ? "bg-white" : "bg-stone-900"}`
                  : `w-1.5 ${isDarkMode ? "bg-white/20" : "bg-stone-900/20"}`
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  // Standard List Mode - Enhanced with better layout
  return (
    <div
      className={`
        fixed inset-0 z-[100] transition-all duration-[1s] ease-[cubic-bezier(0.22,1,0.36,1)]
        ${
          isOpen
            ? `${
                isDarkMode ? "bg-[#0c0a09]/98" : "bg-[#fafaf9]/98"
              } backdrop-blur-2xl pointer-events-auto`
            : "bg-transparent pointer-events-none delay-500"
        }
      `}
    >
      {/* Decorative Background Pattern */}
      {isOpen && (
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 1px)`,
              backgroundSize: "48px 48px",
            }}
          />
        </div>
      )}

      {/* Close Button */}
      <button
        onClick={onClose}
        className={`
          absolute top-6 right-6 z-50 w-12 h-12 rounded-2xl flex items-center justify-center
          transition-all duration-500 group/close
          ${isOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}
          ${
            isDarkMode
              ? "bg-stone-800 hover:bg-stone-700 shadow-lg shadow-stone-900/30"
              : "bg-stone-100 hover:bg-stone-200 shadow-lg shadow-stone-200/50"
          }
        `}
      >
        <X
          size={18}
          className="group-hover/close:rotate-90 transition-transform duration-300"
        />
      </button>

      <div
        className={`
          h-full w-full max-w-6xl mx-auto flex flex-col lg:flex-row px-6 md:px-10 py-6
          transition-all duration-[1.2s] delay-100
          ${isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}
          ${isDarkMode ? "text-stone-200" : "text-stone-900"}
        `}
      >
        {/* Left Column - Cart Items */}
        <div className="flex-1 flex flex-col lg:pr-10 pt-12 lg:pt-16">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg relative overflow-hidden ${
                    isDarkMode
                      ? "bg-stone-800 shadow-stone-900/50"
                      : "bg-stone-100 shadow-stone-200/50"
                  }`}
                >
                  <ShoppingBag
                    size={22}
                    strokeWidth={1.5}
                    className="opacity-70 relative z-10"
                  />
                  {cart.length > 0 && (
                    <div
                      className={`absolute inset-0 ${
                        isDarkMode
                          ? "bg-gradient-to-br from-stone-700/50 to-transparent"
                          : "bg-gradient-to-br from-stone-200/50 to-transparent"
                      }`}
                    />
                  )}
                </div>
                <div>
                  <h2 className="font-serif text-2xl md:text-3xl italic font-light tracking-tight">
                    Shopping Bag
                  </h2>
                  <p className="text-[10px] uppercase tracking-[0.25em] opacity-40 mt-1 flex items-center gap-2">
                    {cart.length === 0 ? (
                      "No items yet"
                    ) : (
                      <>
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            cart.length > 0
                              ? "bg-emerald-500"
                              : "bg-current opacity-40"
                          }`}
                        />
                        {cartStats.totalItems}{" "}
                        {cartStats.totalItems === 1 ? "piece" : "pieces"}{" "}
                        selected
                      </>
                    )}
                  </p>
                </div>
              </div>
              {cart.length > 0 && (
                <div className="hidden md:flex flex-col items-end">
                  <span className="text-[10px] uppercase tracking-wider opacity-40 mb-0.5">
                    Subtotal
                  </span>
                  <span className="font-serif text-2xl italic">
                    ${subtotal.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto scrollbar-hide">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <div
                  className={`w-28 h-28 rounded-3xl flex items-center justify-center mb-8 relative ${
                    isDarkMode
                      ? "bg-stone-800/40"
                      : "bg-gradient-to-br from-stone-100 to-stone-50 shadow-inner"
                  }`}
                >
                  <ShoppingBag
                    size={40}
                    strokeWidth={1}
                    className="opacity-20"
                  />
                  <div
                    className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
                      isDarkMode ? "bg-stone-700" : "bg-white"
                    }`}
                  >
                    <Heart size={16} strokeWidth={1.5} className="opacity-50" />
                  </div>
                  <div className="absolute inset-0 rounded-3xl border border-current/5" />
                </div>
                <span className="font-serif italic text-2xl md:text-3xl mb-3 font-light opacity-70">
                  Your bag awaits
                </span>
                <span className="text-[11px] opacity-40 mb-10 max-w-sm leading-relaxed px-4">
                  Start your journey with our carefully curated collection of
                  timeless pieces designed for those who appreciate silence.
                </span>
                <button
                  onClick={onClose}
                  className={`
                    px-8 py-4 text-[10px] uppercase tracking-[0.15em] rounded-xl
                    transition-all duration-300 group flex items-center gap-3 shadow-lg
                    ${
                      isDarkMode
                        ? "bg-stone-100 text-stone-900 hover:bg-white shadow-white/10 hover:shadow-xl"
                        : "bg-stone-900 text-stone-100 hover:bg-stone-800 shadow-stone-900/20 hover:shadow-xl"
                    }
                  `}
                >
                  <span>Continue Shopping</span>
                  <ArrowRight
                    size={14}
                    className="group-hover:translate-x-2 transition-transform duration-300"
                  />
                </button>
              </div>
            ) : (
              <div className="space-y-5 pb-6">
                {cart.map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className={`
                      group relative flex gap-5 p-5 rounded-2xl transition-all duration-500
                      border
                      ${
                        isDarkMode
                          ? "bg-stone-800/30 hover:bg-stone-800/50 border-stone-700/40 hover:border-stone-600"
                          : "bg-white/80 hover:bg-white border-stone-200/80 hover:border-stone-300 hover:shadow-xl hover:shadow-stone-200/40"
                      }
                    `}
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    {/* Item Number Badge */}
                    <div
                      className={`absolute -top-2 -left-2 w-6 h-6 rounded-lg flex items-center justify-center text-[9px] font-mono z-10 ${
                        isDarkMode
                          ? "bg-stone-700 text-stone-300"
                          : "bg-stone-900 text-stone-100"
                      }`}
                    >
                      {idx + 1}
                    </div>

                    {/* Product Image */}
                    <div className="w-24 h-32 md:w-28 md:h-36 rounded-xl overflow-hidden flex-shrink-0 relative group/image shadow-lg">
                      <OptimizedImage
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/image:scale-110"
                      />
                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover/image:opacity-100 transition-opacity duration-300" />
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                      <div>
                        <div className="flex justify-between items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-serif text-lg md:text-xl italic font-light truncate leading-tight mb-1">
                              {item.name}
                            </h3>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                  isDarkMode
                                    ? "bg-stone-700/50"
                                    : "bg-stone-100"
                                }`}
                              >
                                {item.category}
                              </span>
                              <span className="text-[9px] opacity-40 flex items-center gap-1">
                                <MapPin size={9} />
                                {item.origin}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className={`
                              p-2 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 flex-shrink-0
                              ${
                                isDarkMode
                                  ? "hover:bg-red-500/20 text-red-400"
                                  : "hover:bg-red-50 text-red-500"
                              }
                            `}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        {item.selectedSize && (
                          <div className="mt-2 flex items-center gap-2">
                            <span
                              className={`text-[10px] uppercase tracking-wider px-2 py-1 rounded-lg ${
                                isDarkMode ? "bg-stone-700/30" : "bg-stone-50"
                              }`}
                            >
                              Size {item.selectedSize}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Bottom Row */}
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-current/5">
                        {/* Quantity */}
                        <div
                          className={`inline-flex items-center rounded-xl overflow-hidden ${
                            isDarkMode ? "bg-stone-700/30" : "bg-stone-100"
                          }`}
                        >
                          <button
                            className={`w-8 h-8 flex items-center justify-center transition-all duration-200 ${
                              isDarkMode
                                ? "hover:bg-stone-600"
                                : "hover:bg-stone-200"
                            }`}
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-8 text-center text-sm font-mono">
                            1
                          </span>
                          <button
                            className={`w-8 h-8 flex items-center justify-center transition-all duration-200 ${
                              isDarkMode
                                ? "hover:bg-stone-600"
                                : "hover:bg-stone-200"
                            }`}
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <span className="font-serif text-lg md:text-xl italic">
                            ${item.price.toLocaleString()}
                          </span>
                          <span className="block text-[8px] uppercase tracking-wider opacity-30 mt-0.5">
                            USD
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Order Summary (visible when cart has items) */}
        {cart.length > 0 && (
          <div
            className={`
              lg:w-[400px] lg:flex-shrink-0 lg:border-l lg:pl-10 pt-6 lg:pt-16
              ${
                isDarkMode ? "lg:border-stone-800/50" : "lg:border-stone-200/80"
              }
            `}
          >
            <div className="lg:sticky lg:top-16 space-y-6">
              {/* Summary Header */}
              <div className="hidden lg:block">
                <h3 className="font-serif text-2xl italic font-light mb-1">
                  Order Summary
                </h3>
                <p className="text-[10px] uppercase tracking-wider opacity-40">
                  Review your selections
                </p>
              </div>

              {/* Free Shipping Progress */}
              {remainingForFreeShipping > 0 ? (
                <div
                  className={`p-5 rounded-2xl border ${
                    isDarkMode
                      ? "bg-stone-800/30 border-stone-700/50"
                      : "bg-gradient-to-br from-stone-50 to-white border-stone-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] uppercase tracking-wider opacity-70 flex items-center gap-2">
                      <Truck size={14} className="opacity-60" />
                      Free Shipping Progress
                    </span>
                    <span className="text-[11px] font-mono font-medium">
                      ${remainingForFreeShipping.toLocaleString()} to go
                    </span>
                  </div>
                  <div
                    className={`h-2 rounded-full overflow-hidden ${
                      isDarkMode ? "bg-stone-700" : "bg-stone-200"
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden ${
                        isDarkMode
                          ? "bg-gradient-to-r from-stone-500 to-stone-400"
                          : "bg-gradient-to-r from-stone-500 to-stone-700"
                      }`}
                      style={{ width: `${freeShippingProgress}%` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                    </div>
                  </div>
                  <p className="text-[10px] opacity-40 mt-2 text-center">
                    Add ${remainingForFreeShipping.toLocaleString()} more for
                    complimentary shipping
                  </p>
                </div>
              ) : (
                <div
                  className={`flex items-center gap-3 p-4 rounded-2xl border ${
                    isDarkMode
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                      : "bg-emerald-50 border-emerald-200 text-emerald-600"
                  }`}
                >
                  <CheckCircle2 size={18} />
                  <div>
                    <span className="text-[11px] uppercase tracking-wider font-medium block">
                      Free shipping unlocked
                    </span>
                    <span className="text-[10px] opacity-60">
                      Enjoy complimentary delivery
                    </span>
                  </div>
                </div>
              )}

              {/* Promo Code */}
              <div
                className={`rounded-xl overflow-hidden ${
                  isDarkMode ? "bg-stone-800/40" : "bg-stone-100"
                }`}
              >
                <button
                  onClick={() => setShowPromo(!showPromo)}
                  className="w-full flex items-center justify-between px-4 py-3 text-[10px] uppercase tracking-wider opacity-70 hover:opacity-100 transition-opacity"
                >
                  <span className="flex items-center gap-2">
                    <Gift size={14} />
                    {promoApplied ? "Promo Applied" : "Add promo code"}
                  </span>
                  {promoApplied ? (
                    <CheckCircle2 size={14} className="text-emerald-500" />
                  ) : showPromo ? (
                    <ChevronUp size={14} />
                  ) : (
                    <ChevronDown size={14} />
                  )}
                </button>

                {showPromo && !promoApplied && (
                  <div className="flex gap-2 px-4 pb-4">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Enter code"
                      className={`
                        flex-1 px-3 py-2 text-sm rounded-lg outline-none transition-colors
                        ${
                          isDarkMode
                            ? "bg-stone-700/60 border border-stone-600 focus:border-stone-500 placeholder:text-stone-500"
                            : "bg-white border border-stone-200 focus:border-stone-400 placeholder:text-stone-400"
                        }
                      `}
                    />
                    <button
                      onClick={applyPromoCode}
                      disabled={!promoCode}
                      className={`
                        px-4 py-2 text-[10px] uppercase tracking-wider rounded-lg transition-all
                        ${
                          isDarkMode
                            ? "bg-stone-600 hover:bg-stone-500 disabled:opacity-30"
                            : "bg-stone-800 text-white hover:bg-stone-700 disabled:opacity-30"
                        }
                      `}
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>

              {/* Order Totals */}
              <div
                className={`p-5 rounded-2xl space-y-4 ${
                  isDarkMode ? "bg-stone-800/30" : "bg-stone-50"
                }`}
              >
                <div className="flex justify-between text-sm">
                  <span className="opacity-60">Subtotal</span>
                  <span className="font-mono">
                    ${subtotal.toLocaleString()}
                  </span>
                </div>

                {promoApplied && (
                  <div className="flex justify-between text-sm text-emerald-500">
                    <span className="flex items-center gap-1.5">
                      <Sparkles size={12} />
                      Discount (10%)
                    </span>
                    <span className="font-mono">
                      -${discount.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="opacity-60">Shipping</span>
                  <span
                    className={`font-mono ${
                      shipping === 0 ? "text-emerald-500" : ""
                    }`}
                  >
                    {shipping === 0 ? "Complimentary" : `$${shipping}`}
                  </span>
                </div>

                <div
                  className={`h-px ${
                    isDarkMode ? "bg-stone-700" : "bg-stone-200"
                  }`}
                />

                <div className="flex justify-between items-baseline pt-2">
                  <span className="text-sm uppercase tracking-wider opacity-60">
                    Total
                  </span>
                  <div className="text-right">
                    <span className="font-serif text-3xl italic">
                      ${finalTotal.toLocaleString()}
                    </span>
                    <span className="block text-[9px] uppercase tracking-wider opacity-40 mt-0.5">
                      USD
                    </span>
                  </div>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={startNarrativeCheckout}
                className={`
                  w-full py-5 rounded-2xl flex items-center justify-center gap-3
                  text-[11px] uppercase tracking-[0.2em] font-medium
                  transition-all duration-500 group relative overflow-hidden shadow-xl
                  ${
                    isDarkMode
                      ? "bg-stone-100 text-stone-900 hover:bg-white shadow-white/20 hover:shadow-white/30"
                      : "bg-stone-900 text-stone-100 hover:bg-stone-800 shadow-stone-900/30 hover:shadow-stone-900/40"
                  }
                `}
              >
                <span
                  className={`absolute inset-0 ${
                    isDarkMode
                      ? "bg-gradient-to-r from-white/0 via-white/20 to-white/0"
                      : "bg-gradient-to-r from-stone-800/0 via-stone-700/20 to-stone-800/0"
                  } translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700`}
                />
                <span className="relative">Proceed to Checkout</span>
                <ArrowRight
                  size={16}
                  className="relative group-hover:translate-x-2 transition-transform duration-500"
                />
              </button>

              {/* Trust Badges */}
              <div
                className={`flex items-center justify-center gap-8 pt-4 pb-2 ${
                  isDarkMode ? "opacity-40" : "opacity-50"
                }`}
              >
                <div className="flex flex-col items-center gap-2 group cursor-default">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
                      isDarkMode ? "bg-stone-800/50" : "bg-stone-100"
                    }`}
                  >
                    <Shield size={16} strokeWidth={1.5} />
                  </div>
                  <span className="text-[8px] uppercase tracking-wider">
                    Secure
                  </span>
                </div>
                <div className="flex flex-col items-center gap-2 group cursor-default">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
                      isDarkMode ? "bg-stone-800/50" : "bg-stone-100"
                    }`}
                  >
                    <Truck size={16} strokeWidth={1.5} />
                  </div>
                  <span className="text-[8px] uppercase tracking-wider">
                    Free Returns
                  </span>
                </div>
                <div className="flex flex-col items-center gap-2 group cursor-default">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
                      isDarkMode ? "bg-stone-800/50" : "bg-stone-100"
                    }`}
                  >
                    <Clock size={16} strokeWidth={1.5} />
                  </div>
                  <span className="text-[8px] uppercase tracking-wider">
                    5-7 Days
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
