import React, { useEffect, useRef } from "react";
import { Product } from "../types";
import { useCartStore } from "../store/useCart";
import {
  X,
  Home,
  Archive,
  Book,
  Heart,
  ShoppingBag,
  User,
  Settings,
  Mail,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onOpenUniverse: () => void;
  onOpenManifesto: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onScrollToSection?: (section: string) => void;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MOBILE NAV COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export const MobileNav: React.FC<MobileNavProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  onToggleTheme,
  onOpenUniverse,
  onOpenManifesto,
  onOpenWishlist,
  onOpenCart,
  onScrollToSection,
}) => {
  const { cart, wishlist, quietMode, toggleQuietMode } = useCartStore();
  const navRef = useRef<HTMLDivElement>(null);

  // Lock body scroll when open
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

  // Close on escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const menuItems = [
    {
      label: "Home",
      icon: Home,
      action: () => {
        onScrollToSection?.("home");
        onClose();
      },
    },
    {
      label: "Universe",
      icon: Archive,
      action: () => {
        onOpenUniverse();
        onClose();
      },
    },
    {
      label: "Manifesto",
      icon: Book,
      action: () => {
        onOpenManifesto();
        onClose();
      },
    },
    {
      label: "Wishlist",
      icon: Heart,
      badge: wishlist.length || undefined,
      action: () => {
        onOpenWishlist();
        onClose();
      },
    },
    {
      label: "Cart",
      icon: ShoppingBag,
      badge: cart.length || undefined,
      action: () => {
        onOpenCart();
        onClose();
      },
    },
    {
      label: "Account",
      icon: User,
      action: () => onClose(),
    },
  ];

  const footerLinks = [
    { label: "Featured", section: "featured" },
    { label: "Philosophy", section: "philosophy" },
    { label: "Testimonials", section: "testimonials" },
    { label: "Newsletter", section: "newsletter" },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className={`
          fixed inset-0 z-[9998] transition-all duration-300
          ${isDarkMode ? "bg-black/70" : "bg-black/50"}
          backdrop-blur-sm
          ${
            isOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }
        `}
        onClick={onClose}
      />

      {/* Slide-in Panel */}
      <div
        ref={navRef}
        className={`
          fixed inset-y-0 left-0 z-[9999] w-[85%] max-w-xs
          ${isDarkMode ? "bg-stone-900" : "bg-white"}
          shadow-2xl transition-transform duration-300 ease-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-current/10">
            <span className="font-serif text-xl italic">Aether</span>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl flex items-center justify-center
                       hover:bg-current/10 transition-colors duration-200"
            >
              <X size={18} />
            </button>
          </div>

          {/* Main Menu */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {menuItems.map((item) => (
                <li key={item.label}>
                  <button
                    onClick={item.action}
                    className={`
                      w-full flex items-center gap-3 px-3 py-3 rounded-xl
                      transition-all duration-200
                      ${
                        isDarkMode
                          ? "hover:bg-stone-800 active:bg-stone-700"
                          : "hover:bg-stone-100 active:bg-stone-200"
                      }
                    `}
                  >
                    <div
                      className={`
                        w-9 h-9 rounded-xl flex items-center justify-center
                        ${isDarkMode ? "bg-stone-800" : "bg-stone-100"}
                      `}
                    >
                      <item.icon size={16} />
                    </div>
                    <span className="font-medium text-sm flex-1 text-left">
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        className={`
                          min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center
                          text-[10px] font-bold
                          ${
                            isDarkMode
                              ? "bg-stone-100 text-stone-900"
                              : "bg-stone-900 text-stone-100"
                          }
                        `}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>

            {/* Divider */}
            <div className="my-6 px-8">
              <div className="h-px bg-current/10" />
            </div>

            {/* Quick Links */}
            <div className="px-8">
              <p className="text-[9px] uppercase tracking-[0.3em] opacity-40 mb-3">
                Explore
              </p>
              <div className="flex flex-wrap gap-2">
                {footerLinks.map((link) => (
                  <button
                    key={link.section}
                    onClick={() => {
                      onScrollToSection?.(link.section);
                      onClose();
                    }}
                    className={`
                      px-4 py-2 rounded-full text-xs
                      transition-colors duration-300
                      ${
                        isDarkMode
                          ? "bg-stone-800/50 hover:bg-stone-700/50"
                          : "bg-stone-100/50 hover:bg-stone-200/50"
                      }
                    `}
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>
          </nav>

          {/* Footer with Settings */}
          <div
            className={`
              p-4 border-t border-current/10
              ${isDarkMode ? "bg-stone-800/30" : "bg-stone-50"}
            `}
          >
            <div className="flex items-center gap-2">
              {/* Theme Toggle */}
              <button
                onClick={onToggleTheme}
                className={`
                  flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
                  transition-colors duration-200
                  ${
                    isDarkMode
                      ? "bg-stone-700 hover:bg-stone-600"
                      : "bg-stone-200 hover:bg-stone-300"
                  }
                `}
              >
                {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
                <span className="text-xs font-medium">
                  {isDarkMode ? "Light" : "Dark"}
                </span>
              </button>

              {/* Quiet Mode Toggle */}
              <button
                onClick={toggleQuietMode}
                className={`
                  flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
                  transition-colors duration-200
                  ${
                    isDarkMode
                      ? "bg-stone-700 hover:bg-stone-600"
                      : "bg-stone-200 hover:bg-stone-300"
                  }
                `}
              >
                {quietMode ? <VolumeX size={14} /> : <Volume2 size={14} />}
                <span className="text-xs font-medium">
                  {quietMode ? "Quiet" : "Sound"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MobileNav;
