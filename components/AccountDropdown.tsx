import React, { useState, useRef, useEffect } from "react";
import {
  User,
  Heart,
  ShoppingBag,
  Clock,
  Settings,
  LogOut,
  ChevronRight,
  Package,
  CreditCard,
  MapPin,
  Bell,
  HelpCircle,
  Gift,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

interface AccountDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onOpenWishlist?: () => void;
  onOpenCart?: () => void;
  wishlistCount?: number;
  cartCount?: number;
  anchorRef?: React.RefObject<HTMLElement>;
}

interface MenuItem {
  icon: React.ReactNode;
  label: string;
  description?: string;
  onClick?: () => void;
  badge?: number;
  href?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// ACCOUNT DROPDOWN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export const AccountDropdown: React.FC<AccountDropdownProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  onOpenWishlist,
  onOpenCart,
  wishlistCount = 0,
  cartCount = 0,
  anchorRef,
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, right: 0 });

  // Position dropdown relative to anchor
  useEffect(() => {
    if (isOpen && anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
    }
  }, [isOpen, anchorRef]);

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  const quickActions: MenuItem[] = [
    {
      icon: <Heart size={18} />,
      label: "Wishlist",
      description: "Saved items",
      onClick: onOpenWishlist,
      badge: wishlistCount,
    },
    {
      icon: <ShoppingBag size={18} />,
      label: "Cart",
      description: "Your collection",
      onClick: onOpenCart,
      badge: cartCount,
    },
    {
      icon: <Package size={18} />,
      label: "Orders",
      description: "Track & manage",
    },
    {
      icon: <Clock size={18} />,
      label: "Recently Viewed",
      description: "Your history",
    },
  ];

  const accountSettings: MenuItem[] = [
    {
      icon: <User size={18} />,
      label: "Profile",
    },
    {
      icon: <MapPin size={18} />,
      label: "Addresses",
    },
    {
      icon: <CreditCard size={18} />,
      label: "Payment Methods",
    },
    {
      icon: <Bell size={18} />,
      label: "Notifications",
    },
    {
      icon: <Settings size={18} />,
      label: "Preferences",
    },
  ];

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[199]" onClick={onClose} />

      <div
        ref={dropdownRef}
        className={`
          fixed z-[200] w-72 top-20 right-4 md:right-8
          rounded-2xl overflow-hidden
          border shadow-xl
          ${
            isDarkMode
              ? "bg-stone-900 border-stone-700/50 shadow-black/50"
              : "bg-white border-stone-200 shadow-stone-200/50"
          }
        `}
      >
        {/* Header - User Info */}
        <div
          className={`p-4 border-b ${
            isDarkMode ? "border-stone-800" : "border-stone-100"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`
              w-10 h-10 rounded-xl flex items-center justify-center
              ${isDarkMode ? "bg-stone-800" : "bg-stone-100"}
            `}
            >
              <User size={18} className="opacity-50" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">Welcome</p>
              <p className="text-[10px] opacity-50">
                Sign in for full experience
              </p>
            </div>
          </div>

          {/* Sign In Button */}
          <button
            className={`
              w-full mt-3 py-2.5 rounded-xl
              text-[10px] uppercase tracking-wider font-medium
              transition-all duration-200
              ${
                isDarkMode
                  ? "bg-stone-100 text-stone-900 hover:bg-white"
                  : "bg-stone-900 text-stone-100 hover:bg-stone-800"
              }
          `}
          >
            Sign In / Create Account
          </button>
        </div>

        {/* Quick Actions */}
        <div
          className={`p-3 border-b ${
            isDarkMode ? "border-stone-800" : "border-stone-100"
          }`}
        >
          <p className="px-3 py-2 text-[9px] uppercase tracking-[0.3em] opacity-30">
            Quick Access
          </p>
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map((item) => (
              <button
                key={item.label}
                onClick={() => {
                  item.onClick?.();
                  onClose();
                }}
                className={`
                relative flex flex-col items-center gap-2 p-4 rounded-xl
                transition-all duration-300 group
                ${isDarkMode ? "hover:bg-stone-800" : "hover:bg-stone-100"}
              `}
              >
                <div className="opacity-40 group-hover:opacity-100 transition-opacity">
                  {item.icon}
                </div>
                <span className="text-[10px] uppercase tracking-[0.1em]">
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`
                  absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center
                  text-[9px] font-medium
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
            ))}
          </div>
        </div>

        {/* Account Settings */}
        <div className="p-3">
          <p className="px-3 py-2 text-[9px] uppercase tracking-[0.3em] opacity-30">
            Account
          </p>
          <div className="space-y-1">
            {accountSettings.map((item) => (
              <button
                key={item.label}
                onClick={() => {
                  item.onClick?.();
                  onClose();
                }}
                className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg
                transition-all duration-300 group
                ${isDarkMode ? "hover:bg-stone-800" : "hover:bg-stone-100"}
              `}
              >
                <div className="opacity-40 group-hover:opacity-100 transition-opacity">
                  {item.icon}
                </div>
                <span className="flex-1 text-left text-sm">{item.label}</span>
                <ChevronRight
                  size={14}
                  className="opacity-20 group-hover:opacity-40 transition-opacity"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div
          className={`p-3 border-t ${
            isDarkMode ? "border-stone-800" : "border-stone-100"
          }`}
        >
          <div className="flex gap-2">
            <button
              className={`
              flex-1 flex items-center justify-center gap-2 py-2 rounded-lg
              text-[10px] uppercase tracking-wider opacity-50 hover:opacity-100
              transition-all duration-200
              ${isDarkMode ? "hover:bg-stone-800" : "hover:bg-stone-100"}
            `}
            >
              <HelpCircle size={14} />
              Help
            </button>
            <button
              className={`
              flex-1 flex items-center justify-center gap-2 py-2 rounded-lg
              text-[10px] uppercase tracking-wider opacity-50 hover:opacity-100
              transition-all duration-200
              ${isDarkMode ? "hover:bg-stone-800" : "hover:bg-stone-100"}
            `}
            >
              <Gift size={14} />
              Rewards
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AccountDropdown;
