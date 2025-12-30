import React, { useMemo } from "react";
import { Product } from "../types";
import { useCartStore } from "../store/useCart";
import { OptimizedImage } from "./OptimizedImage";
import { useToast } from "./Toast";
import {
  X,
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Sparkles,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  products: Product[];
  onOpenProduct?: (product: Product) => void;
  onOpenCart?: () => void;
}

// ═══════════════════════════════════════════════════════════════════════════════
// WISHLIST DRAWER COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  products,
  onOpenProduct,
  onOpenCart,
}) => {
  const { wishlist, toggleWishlist, addToCart, cart } = useCartStore();
  const { addToast } = useToast();

  // Get wishlist products
  const wishlistProducts = useMemo(() => {
    return products.filter((p) => wishlist.includes(p.id));
  }, [products, wishlist]);

  // Check if product is in cart
  const isInCart = (productId: string) =>
    cart.some((item) => item.id === productId);

  // Handle add to cart
  const handleAddToCart = (product: Product) => {
    if (!isInCart(product.id)) {
      addToCart(product);
      addToast({
        type: "cart",
        title: "Moved to Bag",
        message: `${product.name} has been added to your bag.`,
        duration: 4000,
      });
    }
  };

  // Handle add all to cart
  const handleAddAllToCart = () => {
    let addedCount = 0;
    wishlistProducts.forEach((product) => {
      if (!isInCart(product.id)) {
        addToCart(product);
        addedCount++;
      }
    });
    if (addedCount > 0) {
      addToast({
        type: "cart",
        title: "Added to Bag",
        message: `${addedCount} item${
          addedCount > 1 ? "s" : ""
        } moved to your bag.`,
        duration: 4000,
        action: onOpenCart
          ? {
              label: "View Bag",
              onClick: onOpenCart,
            }
          : undefined,
      });
    }
  };

  // Handle remove from wishlist
  const handleRemoveFromWishlist = (product: Product) => {
    toggleWishlist(product.id);
    addToast({
      type: "info",
      title: "Removed",
      message: `${product.name} removed from wishlist.`,
      duration: 3000,
    });
  };

  // Calculate total value
  const totalValue = wishlistProducts.reduce((sum, p) => sum + p.price, 0);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`
          fixed inset-0 z-[150] transition-all duration-300
          ${
            isOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }
          ${isDarkMode ? "bg-black/70" : "bg-black/50"}
          backdrop-blur-sm
        `}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`
          fixed top-0 right-0 bottom-0 z-[151] w-[90%] max-w-sm
          flex flex-col
          transition-transform duration-300 ease-out
          ${isOpen ? "translate-x-0" : "translate-x-full"}
          ${
            isDarkMode
              ? "bg-stone-900 text-stone-300"
              : "bg-white text-stone-800"
          }
          shadow-2xl
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-current/10">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isDarkMode ? "bg-pink-900/30" : "bg-pink-100"
              }`}
            >
              <Heart size={16} className="text-pink-500" fill="currentColor" />
            </div>
            <div>
              <h2 className="font-medium text-base">Wishlist</h2>
              <p className="text-[10px] uppercase tracking-wider opacity-50">
                {wishlistProducts.length}{" "}
                {wishlistProducts.length === 1 ? "item" : "items"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full border border-current/20 flex items-center justify-center hover:bg-current/5 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {wishlistProducts.length === 0 ? (
            // Empty State
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
              <div className="w-20 h-20 rounded-full border border-current/10 flex items-center justify-center mb-6">
                <Heart size={32} className="opacity-20" />
              </div>
              <h3 className="font-serif text-2xl italic font-light mb-3">
                Your wishlist is empty
              </h3>
              <p className="text-sm opacity-40 mb-8 max-w-xs">
                Save items you love by clicking the heart icon on any product.
              </p>
              <button
                onClick={onClose}
                className={`
                  px-6 py-3 rounded-lg text-[11px] uppercase tracking-[0.15em]
                  transition-all duration-300
                  ${
                    isDarkMode
                      ? "bg-stone-100 text-stone-900 hover:bg-white"
                      : "bg-stone-900 text-stone-100 hover:bg-stone-800"
                  }
                `}
              >
                Explore Collection
              </button>
            </div>
          ) : (
            // Wishlist Items
            <div className="p-4 space-y-4">
              {wishlistProducts.map((product) => {
                const inCart = isInCart(product.id);

                return (
                  <div
                    key={product.id}
                    className={`
                      group relative flex gap-4 p-4 rounded-xl
                      transition-all duration-300
                      ${
                        isDarkMode
                          ? "bg-stone-900/50 hover:bg-stone-800/50"
                          : "bg-stone-100/50 hover:bg-stone-200/50"
                      }
                    `}
                  >
                    {/* Image */}
                    <div
                      className="w-24 h-32 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer"
                      onClick={() => onOpenProduct?.(product)}
                    >
                      <OptimizedImage
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 flex flex-col min-w-0">
                      <div
                        className="cursor-pointer"
                        onClick={() => onOpenProduct?.(product)}
                      >
                        <h3 className="font-serif text-lg italic font-light truncate">
                          {product.name}
                        </h3>
                        <p className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-2">
                          {product.materialFilter} • {product.category}
                        </p>
                        <p className="font-mono text-sm opacity-70">
                          ${product.price}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 mt-auto pt-3">
                        <button
                          onClick={() => handleAddToCart(product)}
                          disabled={inCart}
                          className={`
                            flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-2
                            text-[10px] uppercase tracking-[0.1em]
                            transition-all duration-300
                            ${
                              inCart
                                ? "bg-green-500/20 text-green-600 dark:text-green-400"
                                : isDarkMode
                                ? "bg-stone-100 text-stone-900 hover:bg-white"
                                : "bg-stone-900 text-stone-100 hover:bg-stone-800"
                            }
                          `}
                        >
                          <ShoppingBag size={12} />
                          {inCart ? "In Cart" : "Add to Cart"}
                        </button>
                        <button
                          onClick={() => handleRemoveFromWishlist(product)}
                          className="w-10 h-10 rounded-lg border border-current/20 flex items-center justify-center hover:bg-current/5 hover:border-red-500/50 hover:text-red-500 transition-all duration-300"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {wishlistProducts.length > 0 && (
          <div className="p-6 border-t border-current/10 space-y-4">
            {/* Total Value */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.2em] opacity-40">
                Total Value
              </span>
              <span className="font-serif text-xl italic">
                ${totalValue.toLocaleString()}
              </span>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleAddAllToCart}
                className={`
                  flex-1 py-4 rounded-xl flex items-center justify-center gap-2
                  text-[11px] uppercase tracking-[0.15em] font-medium
                  transition-all duration-300
                  ${
                    isDarkMode
                      ? "bg-stone-100 text-stone-900 hover:bg-white"
                      : "bg-stone-900 text-stone-100 hover:bg-stone-800"
                  }
                `}
              >
                <Sparkles size={16} />
                Add All to Cart
              </button>
              {onOpenCart && cart.length > 0 && (
                <button
                  onClick={() => {
                    onClose();
                    setTimeout(() => onOpenCart(), 300);
                  }}
                  className="px-4 py-4 rounded-xl border border-current/20 flex items-center justify-center hover:bg-current/5 transition-colors"
                >
                  <ArrowRight size={18} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default WishlistDrawer;
