import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  memo,
} from "react";
import { Product } from "./types";
import { fetchProducts } from "./lib/api";
import { CustomCursor } from "./components/CustomCursor";
import { ProductCard } from "./components/ProductCard";
import { CartOverlay } from "./components/Tray";
import { useCartStore } from "./store/useCart";
import { Loader } from "./components/Loader";
import { ChapterIndex } from "./components/ChapterIndex";
import { Universe } from "./components/Universe";
import { ToastProvider } from "./components/Toast";
import { WishlistDrawer } from "./components/WishlistDrawer";
import { AccountDropdown } from "./components/AccountDropdown";
import { MobileNav } from "./components/MobileNav";
import { RecentlyViewed } from "./components/RecentlyViewed";
import {
  Search,
  Sun,
  Moon,
  X,
  ShoppingBag,
  Wind,
  Heart,
  ArrowRight,
  Quote,
  Instagram,
  Sparkles,
  Star,
  Mail,
  Play,
  Pause,
  Compass,
  Menu,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// OPTIMIZED REUSABLE COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center" | "right";
}

const SectionHeader = memo<SectionHeaderProps>(
  ({ eyebrow, title, subtitle, align = "center" }) => (
    <div
      className={`mb-16 md:mb-24 flex flex-col ${
        align === "center"
          ? "items-center text-center"
          : align === "right"
          ? "items-end text-right"
          : "items-start text-left"
      }`}
    >
      {eyebrow && (
        <div className="flex items-center gap-6 mb-8">
          <div className="h-px w-12 bg-current opacity-15" />
          <span className="text-[10px] uppercase tracking-[0.4em] opacity-40 font-light">
            {eyebrow}
          </span>
          <div className="h-px w-12 bg-current opacity-15" />
        </div>
      )}
      <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl italic tracking-tight font-light">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-6 text-sm md:text-base opacity-40 max-w-xl font-light leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  )
);

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard = memo<FeatureCardProps>(({ icon, title, description }) => (
  <div className="group p-8 md:p-10 border border-current/5 hover:border-current/15 transition-all duration-700 hover:bg-current/[0.02]">
    <div className="mb-6 opacity-40 group-hover:opacity-70 transition-opacity duration-500">
      {icon}
    </div>
    <h3 className="font-serif text-xl md:text-2xl italic mb-4 font-light">
      {title}
    </h3>
    <p className="text-sm opacity-40 leading-relaxed font-light">
      {description}
    </p>
  </div>
));

interface TestimonialCardProps {
  quote: string;
  author: string;
  location: string;
  image?: string;
}

const TestimonialCard = memo<TestimonialCardProps>(
  ({ quote, author, location, image }) => (
    <div className="group relative p-8 md:p-12 bg-current/[0.02] hover:bg-current/[0.04] transition-all duration-700">
      <Quote
        size={32}
        className="absolute top-6 right-6 opacity-10 group-hover:opacity-20 transition-opacity"
      />
      <p className="font-serif text-lg md:text-xl italic leading-relaxed mb-8 opacity-70 font-light">
        "{quote}"
      </p>
      <div className="flex items-center gap-4">
        {image && (
          <div className="w-12 h-12 rounded-full overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-500">
            <img
              src={image}
              alt={author}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div>
          <p className="font-medium text-sm">{author}</p>
          <p className="text-[10px] uppercase tracking-widest opacity-40">
            {location}
          </p>
        </div>
      </div>
    </div>
  )
);

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isManifestoOpen, setManifestoOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [silenceMode, setSilenceMode] = useState(false);

  // New Features State
  const [activeMaterial, setActiveMaterial] = useState<string>("All");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isUniverseOpen, setIsUniverseOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Static Data for new sections
  const testimonials = useMemo(
    () => [
      {
        quote:
          "Aether understands that true luxury is restraint. Each piece feels like it was made for no one else.",
        author: "Margaux Chen",
        location: "Paris, France",
        image:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
      },
      {
        quote:
          "The Void Coat has become my second skin. Three years later, it only grows more beautiful.",
        author: "Henrik Larsson",
        location: "Stockholm, Sweden",
        image:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
      },
      {
        quote:
          "I stopped buying clothes. Now I only acquire artifacts. Aether changed my relationship with fashion.",
        author: "Yuki Tanaka",
        location: "Tokyo, Japan",
        image:
          "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
      },
    ],
    []
  );

  const lookbookImages = useMemo(
    () => [
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=500&fit=crop",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=500&fit=crop",
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=500&fit=crop",
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=500&fit=crop",
      "https://images.unsplash.com/photo-1558171813-4c088753af8f?w=400&h=500&fit=crop",
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=400&h=500&fit=crop",
    ],
    []
  );

  const {
    memory,
    cart,
    wishlist,
    emotionalState,
    setEmotionalState,
    quietMode,
    toggleQuietMode,
  } = useCartStore();

  // Scroll Velocity Tracker for Emotional State UI
  const lastScrollY = useRef(0);
  const lastScrollTime = useRef(0);

  useEffect(() => {
    async function loadData() {
      const data = await fetchProducts();
      setProducts(data);
    }
    loadData();

    // Init Theme based on time, but allow toggle
    const hour = new Date().getHours();
    setIsDarkMode(hour <= 6 || hour >= 18);

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const currentTime = Date.now();

      // Calculate Velocity
      const deltaY = Math.abs(currentScrollY - lastScrollY.current);
      const deltaTime = currentTime - lastScrollTime.current;
      const velocity = deltaY / deltaTime;

      if (velocity > 2.5) {
        setEmotionalState("rushed");
      } else if (velocity < 0.5) {
        setEmotionalState("calm");
      }

      lastScrollY.current = currentScrollY;
      lastScrollTime.current = currentTime;

      setScrollY(currentScrollY);

      const totalScroll = document.documentElement.scrollTop;
      const windowHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      const scroll = Math.min(Math.max(totalScroll / windowHeight, 0), 1);
      setScrollProgress(scroll);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [setEmotionalState]);

  const handleLoadingComplete = useCallback(() => {
    setIsLoading(false);
  }, []);

  // Filter Products by Material (Tactile Filtering)
  const filteredProducts = useMemo(() => {
    let result = products;

    // Anti-Search Discovery: Only search if query > 2 chars, simulates "finding"
    if (searchQuery.length > 2) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.poeticHeading.toLowerCase().includes(q)
      );
    } else if (activeMaterial !== "All") {
      result = result.filter((p) => p.materialFilter === activeMaterial);
    }

    // Reverse Recommendations: Sort by least clicked/viewed (simulated by ID reverse for now)
    // In a real app, this would use the 'memory' interaction counts
    return [...result].reverse();
  }, [products, activeMaterial, searchQuery]);

  // Extract Material Tags
  const materials = useMemo(() => {
    const mats = Array.from(new Set(products.map((p) => p.materialFilter)));
    return ["All", ...mats];
  }, [products]);

  // Dynamic Theme Styles
  const theme = isDarkMode
    ? "bg-[#0c0a09] text-[#a8a29e] selection:bg-[#a8a29e] selection:text-[#0c0a09]"
    : "bg-[#fafaf9] text-[#1c1917] selection:bg-[#1c1917] selection:text-[#fafaf9]";

  // Time-Limited Silence Mode
  useEffect(() => {
    if (silenceMode) {
      const timer = setTimeout(() => setSilenceMode(false), 10000);
      return () => clearTimeout(timer);
    }
  }, [silenceMode]);

  return (
    <ToastProvider>
      <style>{`
        @keyframes drift { 0% { transform: translate(0, 0) scale(1); } 50% { transform: translate(-5%, -5%) scale(1.05); } 100% { transform: translate(0, 0) scale(1); } }
        @keyframes drift-reverse { 0% { transform: translate(0, 0) scale(1); } 50% { transform: translate(5%, 5%) scale(1.1); } 100% { transform: translate(0, 0) scale(1); } }
        @keyframes breathe { 0%, 100% { opacity: var(--orb-opacity-min); } 50% { opacity: var(--orb-opacity-max); } }
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
        @keyframes reveal { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        @keyframes pulse-glow { 0%, 100% { opacity: 0.4; } 50% { opacity: 0.8; } }
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes fade-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scale-in { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes subtle-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.02); } }
        
        .animate-orb-primary { animation: drift 30s infinite ease-in-out, breathe 12s infinite ease-in-out; }
        .animate-orb-secondary { animation: drift-reverse 45s infinite ease-in-out, breathe 18s infinite ease-in-out reverse; }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-reveal { animation: reveal 1.2s cubic-bezier(0.77, 0, 0.175, 1) forwards; }
        .animate-shimmer { animation: shimmer 3s ease-in-out infinite; }
        .animate-marquee { animation: marquee 20s linear infinite; }
        .animate-fade-up { animation: fade-up 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-scale-in { animation: scale-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-subtle-pulse { animation: subtle-pulse 4s ease-in-out infinite; }
        
        /* Premium Scrollbar */
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: currentColor; opacity: 0.1; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { opacity: 0.2; }
        
        /* Hide scrollbar utility */
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        
        /* Emotional State Blur */
        .rushed-state { filter: blur(4px) grayscale(100%); transition: filter 0.5s ease; }
        .calm-state { filter: blur(0px) grayscale(0%); transition: filter 1s ease; }
        
        /* Glass morphism utility */
        .glass { background: rgba(255,255,255,0.05); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
        .glass-strong { background: rgba(255,255,255,0.08); backdrop-filter: blur(40px); -webkit-backdrop-filter: blur(40px); }
        
        /* Text gradient */
        .text-gradient { background: linear-gradient(135deg, currentColor 0%, rgba(168,162,158,0.6) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        
        /* Premium Typography */
        .display-text { font-family: 'Cormorant Garamond', Georgia, serif; font-weight: 300; }
        .body-text { font-family: 'Inter', system-ui, sans-serif; font-weight: 400; }
        .mono-text { font-family: 'JetBrains Mono', Menlo, monospace; font-weight: 400; }
        
        /* Refined focus states */
        button:focus-visible, a:focus-visible { outline: 1px solid currentColor; outline-offset: 4px; }
      `}</style>

      {isLoading && <Loader onComplete={handleLoadingComplete} />}

      <div
        className={`
        min-h-screen w-full transition-colors duration-[1.5s] ease-in-out font-sans cursor-none overflow-x-hidden relative
        ${theme}
        ${isLoading ? "overflow-hidden h-screen" : ""}
        ${silenceMode ? "cursor-none" : ""}
      `}
      >
        <CustomCursor />

        {/* Ambient Atmosphere Layer */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            }}
          />
          <div
            className={`absolute -top-[20%] -left-[10%] w-[80vw] h-[80vw] rounded-full filter blur-[120px] animate-orb-primary transition-colors duration-[3s] ${
              !isDarkMode
                ? "bg-[#e5e5e5] mix-blend-multiply"
                : "bg-[#1c1917] mix-blend-screen"
            }`}
            style={
              {
                "--orb-opacity-min": !isDarkMode ? 0.3 : 0.15,
                "--orb-opacity-max": !isDarkMode ? 0.5 : 0.4,
              } as React.CSSProperties
            }
          />
          <div
            className={`absolute top-[40%] -right-[20%] w-[90vw] h-[90vw] rounded-full filter blur-[150px] animate-orb-secondary transition-colors duration-[3s] ${
              !isDarkMode
                ? "bg-[#d6d3d1] mix-blend-multiply"
                : "bg-[#292524] mix-blend-screen"
            }`}
            style={
              {
                "--orb-opacity-min": !isDarkMode ? 0.2 : 0.1,
                "--orb-opacity-max": !isDarkMode ? 0.35 : 0.3,
              } as React.CSSProperties
            }
          />
        </div>

        {/* Global Navigation Header - Fades out in Silence Mode */}
        <header
          className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
            silenceMode ? "opacity-0 pointer-events-none" : "opacity-100"
          } ${scrollY > 100 ? "py-2 md:py-3" : "py-4 md:py-5"}`}
        >
          <div
            className={`mx-3 md:mx-6 lg:mx-10 px-4 md:px-6 py-3 md:py-3.5 rounded-2xl transition-all duration-500 ${
              scrollY > 100
                ? isDarkMode
                  ? "bg-stone-900/95 backdrop-blur-xl border border-stone-800/50 shadow-lg shadow-black/30"
                  : "bg-white/95 backdrop-blur-xl border border-stone-200/80 shadow-lg shadow-stone-200/50"
                : isDarkMode
                ? "bg-stone-900/60 backdrop-blur-md"
                : "bg-white/60 backdrop-blur-md"
            }`}
          >
            <div className="flex justify-between items-center relative">
              {/* Left: Material Filters (Desktop) */}
              <nav
                className="hidden lg:flex items-center gap-1"
                data-cursor="pointer"
              >
                {materials.slice(0, 5).map((mat) => (
                  <button
                    key={mat}
                    onClick={() => {
                      setActiveMaterial(mat);
                      window.scrollTo({
                        top: window.innerHeight,
                        behavior: "smooth",
                      });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] uppercase tracking-[0.15em] font-medium transition-all duration-300 ${
                      activeMaterial === mat
                        ? isDarkMode
                          ? "bg-stone-100 text-stone-900"
                          : "bg-stone-900 text-stone-100"
                        : "opacity-60 hover:opacity-100 hover:bg-current/5"
                    }`}
                  >
                    {mat}
                  </button>
                ))}
              </nav>

              {/* Center: Branding */}
              <div
                className="absolute left-1/2 -translate-x-1/2 cursor-pointer group"
                onClick={() => {
                  setActiveMaterial("All");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                data-cursor="pointer"
              >
                <span className="text-xl md:text-2xl font-serif italic tracking-tight font-light hover:opacity-70 transition-all duration-500 group-hover:tracking-wide">
                  Aether
                </span>
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-px bg-current opacity-40 group-hover:w-full transition-all duration-500" />
              </div>

              {/* Right: Actions */}
              <div className="flex items-center gap-1" data-cursor="pointer">
                {/* Universe Button - Featured */}
                <button
                  onClick={() => setIsUniverseOpen(true)}
                  className={`hidden sm:flex items-center gap-2.5 px-4 py-2.5 rounded-xl transition-all duration-300 group/shop ${
                    isDarkMode
                      ? "bg-stone-800/80 hover:bg-stone-700 border border-stone-700/50 hover:border-stone-600"
                      : "bg-stone-100 hover:bg-stone-200 border border-stone-200 hover:border-stone-300"
                  }`}
                  title="Explore Universe"
                >
                  <Compass size={14} strokeWidth={1.5} className="opacity-70 group-hover/shop:rotate-45 transition-transform duration-500" />
                  <span className="text-[10px] uppercase tracking-[0.12em] font-medium">
                    Shop
                  </span>
                </button>

                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-current/10 transition-all duration-300 opacity-60 hover:opacity-100"
                >
                  <Search size={16} strokeWidth={1.5} />
                </button>

                <button
                  onClick={() => setIsWishlistOpen(true)}
                  className="hidden sm:flex w-9 h-9 items-center justify-center rounded-xl hover:bg-current/10 transition-all duration-300 opacity-60 hover:opacity-100 relative"
                >
                  <Heart size={16} strokeWidth={1.5} />
                  {wishlist.length > 0 && (
                    <span
                      className={`absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 flex items-center justify-center rounded-full text-[8px] font-bold ${
                        isDarkMode
                          ? "bg-stone-100 text-stone-900"
                          : "bg-stone-900 text-stone-100"
                      }`}
                    >
                      {wishlist.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="hidden sm:flex w-9 h-9 items-center justify-center rounded-xl hover:bg-current/10 transition-all duration-300 opacity-60 hover:opacity-100"
                >
                  {isDarkMode ? (
                    <Sun size={16} strokeWidth={1.5} />
                  ) : (
                    <Moon size={16} strokeWidth={1.5} />
                  )}
                </button>

                {/* Mobile Hamburger Menu */}
                <button
                  onClick={() => setIsMobileNavOpen(true)}
                  className="sm:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-current/10 transition-all duration-300 opacity-70"
                >
                  <Menu size={18} strokeWidth={1.5} />
                </button>

                {/* Cart Button */}
                <button
                  onClick={() => setManifestoOpen(true)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl transition-all duration-300 group/cart ${
                    cart.length > 0
                      ? isDarkMode
                        ? "bg-stone-100 text-stone-900 hover:bg-white hover:shadow-lg hover:shadow-white/10"
                        : "bg-stone-900 text-stone-100 hover:bg-stone-800 hover:shadow-lg hover:shadow-stone-900/20"
                      : isDarkMode
                      ? "bg-stone-800/80 hover:bg-stone-700 border border-stone-700/50 hover:border-stone-600"
                      : "bg-stone-100 hover:bg-stone-200 border border-stone-200 hover:border-stone-300"
                  }`}
                >
                  <ShoppingBag size={14} strokeWidth={1.5} className="group-hover/cart:scale-110 transition-transform duration-300" />
                  <span className="text-[10px] uppercase tracking-[0.12em] font-medium">
                    {cart.length > 0 ? cart.length : "Bag"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <CartOverlay
          isOpen={isManifestoOpen}
          onClose={() => setManifestoOpen(false)}
          isDarkMode={isDarkMode}
        />

        {/* Wishlist Drawer */}
        <WishlistDrawer
          isOpen={isWishlistOpen}
          onClose={() => setIsWishlistOpen(false)}
          isDarkMode={isDarkMode}
          products={products}
          onOpenProduct={(product) => {
            setSelectedProduct(product);
            setIsUniverseOpen(true);
          }}
          onOpenCart={() => {
            setIsWishlistOpen(false);
            setManifestoOpen(true);
          }}
        />

        {/* Account Dropdown */}
        <AccountDropdown
          isOpen={isAccountOpen}
          onClose={() => setIsAccountOpen(false)}
          isDarkMode={isDarkMode}
          onOpenWishlist={() => {
            setIsAccountOpen(false);
            setIsWishlistOpen(true);
          }}
          onOpenCart={() => {
            setIsAccountOpen(false);
            setManifestoOpen(true);
          }}
          wishlistCount={wishlist.length}
          cartCount={cart.length}
        />

        {/* Mobile Navigation */}
        <MobileNav
          isOpen={isMobileNavOpen}
          onClose={() => setIsMobileNavOpen(false)}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode(!isDarkMode)}
          onOpenUniverse={() => {
            setIsMobileNavOpen(false);
            setIsUniverseOpen(true);
          }}
          onOpenManifesto={() => {
            setIsMobileNavOpen(false);
            setManifestoOpen(true);
          }}
          onOpenWishlist={() => {
            setIsMobileNavOpen(false);
            setIsWishlistOpen(true);
          }}
          onOpenCart={() => {
            setIsMobileNavOpen(false);
            setManifestoOpen(true);
          }}
        />

        {/* Universe - All Products Page */}
        {isUniverseOpen && (
          <Universe
            products={products}
            isDarkMode={isDarkMode}
            onClose={() => setIsUniverseOpen(false)}
            onOpenCart={() => setManifestoOpen(true)}
          />
        )}

        {/* Search Overlay with Editorial Intro */}
        <div
          className={`fixed inset-0 z-[60] bg-current transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col items-center justify-center overflow-hidden ${
            isSearchOpen ? "translate-y-0" : "-translate-y-full"
          }`}
          style={{
            color: isDarkMode ? "#0c0a09" : "#fafaf9",
            backgroundColor: isDarkMode ? "#fafaf9" : "#0c0a09",
          }}
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 1px)`,
              backgroundSize: '48px 48px'
            }} />
          </div>

          <button
            onClick={() => setIsSearchOpen(false)}
            className="absolute top-8 right-8 w-14 h-14 flex items-center justify-center rounded-2xl bg-current/5 hover:bg-current/10 hover:rotate-90 transition-all duration-500 group shadow-lg"
            data-cursor="pointer"
          >
            <X size={24} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
          </button>

          <div className="w-full max-w-4xl px-8 relative z-10">
            {/* Search Header */}
            <div className="flex items-center gap-5 mb-10">
              <div className="w-10 h-px bg-current opacity-20" />
              <span className="text-[9px] uppercase tracking-[0.4em] opacity-40 font-light">
                Search Collection
              </span>
              <div className="w-10 h-px bg-current opacity-20" />
            </div>

            {/* Search Input */}
            <div className="relative">
              <input
                autoFocus={isSearchOpen}
                type="text"
                placeholder="What are you seeking?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-b-2 border-current/15 focus:border-current/35 text-4xl md:text-6xl lg:text-7xl font-serif italic py-8 focus:outline-none placeholder-current/15 transition-colors duration-300 font-light tracking-tight"
                data-cursor="pointer"
              />
              <Search
                size={24}
                className="absolute right-0 top-1/2 -translate-y-1/2 opacity-20"
              />
            </div>

            {/* Search Hints */}
            {searchQuery.length === 0 && (
              <div className="mt-14 flex flex-wrap gap-4 items-center">
                <span className="text-[9px] uppercase tracking-[0.3em] opacity-25 mr-2 font-light">
                  Try:
                </span>
                {["Cashmere", "Silk", "Linen", "Wool"].map((term, idx) => (
                  <button
                    key={term}
                    onClick={() => setSearchQuery(term)}
                    className="px-5 py-2.5 rounded-xl border border-current/10 hover:border-current/30 hover:bg-current/5 text-sm transition-all duration-300 font-light hover:scale-105"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}

            {searchQuery.length > 0 && searchQuery.length < 3 && (
              <p className="mt-10 text-sm opacity-35 flex items-center gap-4 font-light">
                <span className="inline-block w-2 h-2 rounded-full bg-current animate-pulse" />
                Keep typing to discover...
              </p>
            )}

            {/* Search Results */}
            {searchQuery.length >= 3 && (
              <div className="mt-14">
                <div className="flex items-center justify-between mb-8">
                  <span className="text-[9px] uppercase tracking-[0.3em] opacity-35 font-light flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {filteredProducts.length}{" "}
                    {filteredProducts.length === 1 ? "result" : "results"}
                  </span>
                  <button
                    onClick={() => setSearchQuery("")}
                    className="text-[9px] uppercase tracking-[0.25em] opacity-35 hover:opacity-100 transition-opacity font-light flex items-center gap-2 group"
                  >
                    <span>Clear</span>
                    <X size={10} className="group-hover:rotate-90 transition-transform duration-300" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-h-[45vh] overflow-y-auto pr-4 scrollbar-hide">
                  {filteredProducts.map((p, i) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        setActiveMaterial("All");
                        setIsSearchOpen(false);
                      }}
                      className="flex gap-5 items-center cursor-pointer group p-5 -mx-4 hover:bg-current/5 rounded-2xl transition-all duration-300 animate-fade-up border border-transparent hover:border-current/5"
                      data-cursor="pointer"
                      style={{ animationDelay: `${i * 50}ms` }}
                    >
                      <div className="relative w-20 h-26 overflow-hidden rounded-xl shadow-lg">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-500"
                        />
                      </div>
                      <div className="flex-1">
                        <p className="font-serif text-lg md:text-xl italic group-hover:opacity-80 transition-opacity font-light leading-tight">
                          {p.name}
                        </p>
                        <p className="text-[9px] uppercase tracking-[0.25em] opacity-35 mt-2 font-light">
                          {p.materialFilter}
                        </p>
                      </div>
                      <span className="font-mono text-sm opacity-40 font-light">
                        ${p.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Account / Wishlist Overlay */}
        {isAccountOpen && (
          <div
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-md flex items-center justify-center animate-in fade-in duration-300"
            onClick={() => setIsAccountOpen(false)}
          >
            <div
              className={`relative max-w-lg w-full mx-4 p-10 md:p-12 animate-in slide-in-from-bottom-8 duration-500 ${
                isDarkMode
                  ? "bg-stone-900 text-stone-100"
                  : "bg-white text-stone-900"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full hover:bg-current/10 transition-colors duration-300"
                onClick={() => setIsAccountOpen(false)}
                data-cursor="pointer"
              >
                <X size={18} />
              </button>

              {/* Header */}
              <div className="flex items-center gap-3 mb-8">
                <Heart size={20} className="opacity-40" />
                <h2 className="font-serif text-3xl md:text-4xl italic">
                  Wishlist
                </h2>
              </div>

              {/* Content */}
              {wishlist.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full border border-current/10 flex items-center justify-center">
                    <Heart size={24} className="opacity-20" />
                  </div>
                  <p className="font-serif italic text-xl mb-2 opacity-60">
                    No desires recorded
                  </p>
                  <p className="text-[11px] uppercase tracking-widest opacity-30">
                    Save items to your wishlist
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm opacity-60 mb-6">
                    <span className="font-medium">{wishlist.length}</span>{" "}
                    {wishlist.length === 1 ? "item" : "items"} saved
                  </p>
                  <button
                    onClick={() => setIsAccountOpen(false)}
                    className="w-full py-4 border border-current/20 text-[10px] uppercase tracking-[0.2em] hover:bg-current hover:text-white transition-all duration-300"
                  >
                    View Wishlist
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Side Navigation */}
        {!isLoading && !silenceMode && (
          <ChapterIndex
            products={filteredProducts}
            currentScrollProgress={scrollProgress}
          />
        )}

        {/* Hero Section */}
        {activeMaterial === "All" && !searchQuery && (
          <section
            className={`relative w-full min-h-screen flex flex-col justify-between overflow-hidden z-10 transition-opacity duration-1000 ${
              silenceMode ? "opacity-0" : "opacity-100"
            }`}
          >
            {/* Parallax Background with enhanced gradient */}
            <div
              className="absolute inset-0 z-0 pointer-events-none"
              style={{ transform: `translate3d(0, ${scrollY * 0.25}px, 0)` }}
            >
              {/* Multi-layer gradient overlay */}
              <div
                className={`absolute inset-0 z-10 transition-colors duration-[2s] ${
                  isDarkMode
                    ? "bg-gradient-to-b from-stone-900/60 via-stone-900/30 to-stone-900"
                    : "bg-gradient-to-b from-[#fafaf9]/20 via-[#fafaf9]/10 to-[#fafaf9]"
                }`}
              />
              {/* Radial accent overlay */}
              <div
                className={`absolute inset-0 z-10 ${
                  isDarkMode
                    ? "bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(168,162,158,0.15),transparent)]"
                    : "bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(28,25,23,0.08),transparent)]"
                }`}
              />
              <img
                src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=2070&auto=format&fit=crop"
                alt="Atmosphere"
                className="w-full h-[140%] object-cover opacity-60 grayscale-[0.7] scale-105"
                style={{
                  transform: `scale(${1.05 + scrollY * 0.0003})`,
                  filter: `grayscale(${0.7 - scrollY * 0.0005}) brightness(${
                    isDarkMode ? 0.7 : 1.1
                  })`,
                }}
              />
            </div>

            {/* Decorative side elements */}
            <div className="absolute top-1/2 -translate-y-1/2 left-6 md:left-12 z-10 hidden lg:flex flex-col gap-6 items-center mix-blend-difference text-white">
              <div className="w-px h-20 bg-current opacity-20" />
              <span className="text-[9px] uppercase tracking-[0.4em] opacity-30 font-light [writing-mode:vertical-rl] rotate-180">
                Winter 2025
              </span>
              <div className="w-px h-20 bg-current opacity-20" />
            </div>

            {/* Hero Content */}
            <div className="flex-1 flex flex-col justify-center pt-24 md:pt-28 lg:pt-32 pb-32 md:pb-40 lg:pb-48 px-8 md:px-16 lg:px-24">
              <div
                className="relative z-10 mix-blend-difference text-white max-w-[1800px]"
                data-cursor="pointer"
              >
                {/* Eyebrow with animated line */}
                <div className="flex items-center gap-4 md:gap-6 mb-10 md:mb-12 overflow-hidden">
                  <span
                    className="block w-12 md:w-24 h-px bg-current opacity-40 origin-left"
                    style={{
                      transform: `scaleX(${Math.max(1 - scrollY * 0.002, 0)})`,
                    }}
                  />
                  <span
                    className="text-[10px] md:text-[11px] uppercase tracking-[0.4em] opacity-60 font-light flex items-center gap-3"
                    style={{
                      transform: `translateY(${Math.min(
                        scrollY * 0.08,
                        15
                      )}px)`,
                      opacity: Math.max(1 - scrollY * 0.0025, 0),
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                    Winter Collection 2025
                  </span>
                </div>

                {/* Main Title - Split with stagger effect */}
                <h1 className="relative mb-8 md:mb-12">
                  <div className="overflow-hidden">
                    <span
                      className="block text-[15vw] md:text-[13vw] lg:text-[11vw] xl:text-[10vw] leading-[0.85] font-serif italic tracking-[-0.02em] font-light"
                      style={{
                        transform: `translateY(${scrollY * 0.12}px)`,
                        opacity: Math.max(1 - scrollY * 0.0018, 0),
                      }}
                    >
                      Silence
                    </span>
                  </div>
                  <div className="overflow-hidden">
                    <span
                      className="block text-[15vw] md:text-[13vw] lg:text-[11vw] xl:text-[10vw] leading-[0.85] font-serif italic tracking-[-0.02em] font-light opacity-50"
                      style={{
                        transform: `translateY(${scrollY * 0.18}px)`,
                        opacity: Math.max(0.5 - scrollY * 0.002, 0),
                      }}
                    >
                      as Form
                    </span>
                  </div>
                  {/* Decorative underline */}
                  <div
                    className="absolute -bottom-4 left-0 h-[2px] bg-current opacity-20"
                    style={{
                      width: `${Math.max(30 - scrollY * 0.05, 0)}%`,
                      opacity: Math.max(0.2 - scrollY * 0.0005, 0),
                    }}
                  />
                </h1>

                {/* Subtitle - Enhanced */}
                <p
                  className="text-base md:text-lg lg:text-xl font-light opacity-50 max-w-xl leading-[1.8] tracking-wide"
                  style={{
                    transform: `translateY(${scrollY * 0.06}px)`,
                    opacity: Math.max(0.5 - scrollY * 0.001, 0),
                  }}
                >
                  A meditation on restraint. Garments that speak through
                  absence, designed for those who understand silence.
                </p>

                {/* CTA Group */}
                <div
                  className="mt-12 md:mt-16 flex flex-col sm:flex-row items-start gap-4 sm:gap-6"
                  style={{
                    transform: `translateY(${scrollY * 0.04}px)`,
                    opacity: Math.max(0.7 - scrollY * 0.001, 0),
                  }}
                >
                  {/* Primary CTA */}
                  <button
                    onClick={() => setIsUniverseOpen(true)}
                    className="group relative flex items-center gap-3 px-8 py-4 bg-white/10 backdrop-blur-md border border-white/25 hover:bg-white/20 hover:border-white/40 transition-all duration-500 overflow-hidden"
                  >
                    <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                    <span className="relative text-[10px] md:text-[11px] uppercase tracking-[0.2em] font-light">
                      Explore Universe
                    </span>
                    <Compass
                      size={15}
                      className="relative group-hover:rotate-90 transition-transform duration-700"
                    />
                  </button>

                  {/* Secondary CTA */}
                  <button
                    onClick={() =>
                      window.scrollTo({
                        top: window.innerHeight,
                        behavior: "smooth",
                      })
                    }
                    className="group flex items-center gap-3 px-2 py-4 opacity-60 hover:opacity-100 transition-all duration-500"
                  >
                    <span className="text-[10px] md:text-[11px] uppercase tracking-[0.2em] font-light">
                      View Collection
                    </span>
                    <ArrowRight
                      size={14}
                      className="group-hover:translate-x-2 transition-transform duration-300"
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Enhanced Scroll Indicator */}
            <div
              className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center mix-blend-difference text-white"
              style={{ opacity: Math.max(1 - scrollY * 0.006, 0) }}
            >
              <div className="relative mb-4">
                <div className="w-7 h-11 rounded-full border border-current/40 flex items-start justify-center pt-2.5 backdrop-blur-sm bg-white/5">
                  <div className="w-1 h-2.5 rounded-full bg-current animate-bounce" />
                </div>
                <div className="absolute -inset-1 rounded-full bg-current/5 animate-pulse" />
              </div>
              <span className="text-[8px] uppercase tracking-[0.5em] opacity-40 font-light">
                Scroll
              </span>
            </div>

            {/* Bottom gradient fade */}
            <div
              className={`absolute bottom-0 left-0 right-0 h-48 pointer-events-none z-5 ${
                isDarkMode
                  ? "bg-gradient-to-t from-[#0c0a09] to-transparent"
                  : "bg-gradient-to-t from-[#fafaf9] to-transparent"
              }`}
            />
          </section>
        )}

        {(activeMaterial !== "All" || searchQuery) && (
          <div className="h-32 md:h-40 lg:h-48"></div>
        )}

        {/* Narrative Stream - Refined Grid Showcase */}
        <main className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-20 xl:px-24 pb-48 md:pb-64 relative z-10">
          {/* Section Header */}
          {!silenceMode && (
            <div className="mb-28 md:mb-44 flex flex-col items-center text-center">
              {/* Decorative Element */}
              <div className="relative mb-14">
                <div className="flex items-center gap-10">
                  <div className="h-px w-14 md:w-28 bg-gradient-to-r from-transparent to-current opacity-15"></div>
                  <div className="relative">
                    <span className="text-[10px] md:text-[11px] uppercase tracking-[0.4em] opacity-35 font-light">
                      {activeMaterial !== "All" || searchQuery
                        ? "Curated Selection"
                        : "The Collection"}
                    </span>
                  </div>
                  <div className="h-px w-14 md:w-28 bg-gradient-to-l from-transparent to-current opacity-15"></div>
                </div>
                {/* Floating accent */}
                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-current opacity-25" />
              </div>

              {/* Dynamic Title */}
              {(activeMaterial !== "All" || searchQuery) && (
                <div className="relative">
                  <h2 className="font-serif text-5xl md:text-6xl lg:text-7xl italic tracking-tight font-light">
                    {searchQuery ? (
                      <span className="opacity-60">"{searchQuery}"</span>
                    ) : (
                      activeMaterial
                    )}
                  </h2>
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-1/4 h-px bg-current opacity-10" />
                </div>
              )}

              {/* Piece Count */}
              <div className="mt-10 flex items-center gap-5">
                <span className="w-10 h-px bg-current opacity-10" />
                <p className="text-[11px] md:text-xs opacity-35 font-light tracking-wider">
                  <span className="font-medium opacity-60">
                    {filteredProducts.length}
                  </span>{" "}
                  {filteredProducts.length === 1 ? "piece" : "pieces"}{" "}
                  {activeMaterial !== "All"
                    ? `crafted in ${activeMaterial}`
                    : "in this chapter"}
                </p>
                <span className="w-10 h-px bg-current opacity-10" />
              </div>
            </div>
          )}

          {/* Product Grid - Symmetrical Layout */}
          <div
            className={`
            grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2
            gap-x-6 md:gap-x-10 lg:gap-x-16 xl:gap-x-20
            gap-y-20 md:gap-y-28 lg:gap-y-36
            items-start
            transition-all duration-1000 ease-out
            ${
              emotionalState === "rushed"
                ? "opacity-60 blur-[2px]"
                : "opacity-100 blur-0"
            }
          `}
          >
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product, index) => {
                // Create visual rhythm: alternate offset pattern for rows
                const row = Math.floor(index / 2);
                const isRightColumn = index % 2 === 1;
                const shouldOffset = isRightColumn && row % 2 === 0;

                return (
                  <div
                    key={product.id}
                    className={`
                    w-full transition-all duration-700 ease-out
                    ${shouldOffset ? "md:translate-y-16 lg:translate-y-24" : ""}
                  `}
                    style={{
                      animationDelay: `${index * 100}ms`,
                    }}
                  >
                    <ProductCard
                      product={product}
                      index={index}
                      align={isRightColumn ? "right" : "left"}
                    />
                  </div>
                );
              })
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center py-32 text-center">
                <div className="w-px h-16 bg-current opacity-20 mb-8"></div>
                <p className="font-serif italic text-3xl mb-2">
                  Nothing here yet
                </p>
                <p className="text-sm opacity-40 mb-6">
                  No artifacts match your criteria
                </p>
                <button
                  onClick={() => {
                    setActiveMaterial("All");
                    setSearchQuery("");
                  }}
                  className="px-6 py-3 border border-current/20 text-[10px] uppercase tracking-[0.2em] hover:bg-current hover:text-white transition-all duration-300"
                  data-cursor="pointer"
                >
                  View All
                </button>
              </div>
            )}
          </div>
        </main>

        {/* ═══════════════════════════════════════════════════════════════════════════
            FEATURED COLLECTION SECTION
            ═══════════════════════════════════════════════════════════════════════════ */}
        {activeMaterial === "All" && !searchQuery && !silenceMode && (
          <section className="relative py-32 md:py-48 overflow-hidden">
            {/* Background Gradient */}
            <div
              className={`absolute inset-0 ${
                isDarkMode
                  ? "bg-gradient-to-b from-transparent via-stone-900/50 to-transparent"
                  : "bg-gradient-to-b from-transparent via-stone-100/50 to-transparent"
              }`}
            />

            <div className="relative max-w-[1600px] mx-auto px-8 md:px-16 lg:px-24">
              <SectionHeader
                eyebrow="Curated Selection"
                title="Editor's Picks"
                subtitle="Handpicked artifacts that define the essence of this season's narrative."
              />

              {/* Featured Grid - 3 Column Masonry Style */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                {/* Large Featured Item */}
                {products[0] && (
                  <div className="md:col-span-2 md:row-span-2 group relative overflow-hidden aspect-[4/5] md:aspect-auto">
                    <img
                      src={products[0].image}
                      alt={products[0].name}
                      className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105"
                    />
                    <div
                      className={`absolute inset-0 ${
                        isDarkMode
                          ? "bg-gradient-to-t from-stone-900/90 via-stone-900/20 to-transparent"
                          : "bg-gradient-to-t from-white/90 via-white/20 to-transparent"
                      }`}
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
                      <span className="inline-block px-4 py-2 bg-current/10 backdrop-blur-sm text-[9px] uppercase tracking-[0.3em] mb-4">
                        Featured
                      </span>
                      <h3 className="font-serif text-3xl md:text-4xl lg:text-5xl italic font-light mb-3">
                        {products[0].name}
                      </h3>
                      <p className="text-sm opacity-60 font-light mb-6 max-w-md">
                        {products[0].poeticHeading}
                      </p>
                      <button className="group/btn flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] hover:gap-5 transition-all duration-300">
                        <span>Explore</span>
                        <ArrowRight
                          size={14}
                          className="opacity-60 group-hover/btn:opacity-100"
                        />
                      </button>
                    </div>
                  </div>
                )}

                {/* Smaller Featured Items */}
                {products.slice(1, 3).map((product, idx) => (
                  <div
                    key={product.id}
                    className="group relative overflow-hidden aspect-[4/5]"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-105"
                    />
                    <div
                      className={`absolute inset-0 ${
                        isDarkMode
                          ? "bg-gradient-to-t from-stone-900/80 via-transparent to-transparent"
                          : "bg-gradient-to-t from-white/80 via-transparent to-transparent"
                      }`}
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                      <h3 className="font-serif text-xl md:text-2xl italic font-light mb-2">
                        {product.name}
                      </h3>
                      <span className="font-mono text-sm opacity-50">
                        ${product.price}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════════
            BRAND PHILOSOPHY SECTION
            ═══════════════════════════════════════════════════════════════════════════ */}
        {activeMaterial === "All" && !searchQuery && !silenceMode && (
          <section className="relative py-32 md:py-48">
            <div className="max-w-[1600px] mx-auto px-8 md:px-16 lg:px-24">
              {/* Large Statement */}
              <div className="mb-24 md:mb-32">
                <div className="flex items-center gap-6 mb-12">
                  <Sparkles size={18} className="opacity-30" />
                  <span className="text-[10px] uppercase tracking-[0.4em] opacity-40 font-light">
                    Our Philosophy
                  </span>
                </div>
                <h2 className="font-serif text-4xl md:text-6xl lg:text-7xl xl:text-8xl italic font-light leading-[1.1] max-w-5xl">
                  We don't follow seasons.{" "}
                  <span className="opacity-40">
                    We follow the slow rhythm of materials finding their form.
                  </span>
                </h2>
              </div>

              {/* Philosophy Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                <FeatureCard
                  icon={<Star size={28} strokeWidth={1} />}
                  title="Intentional Imperfection"
                  description="Every irregularity is a signature. We celebrate the hand of the maker, the character of natural materials, the beauty of asymmetry."
                />
                <FeatureCard
                  icon={<Heart size={28} strokeWidth={1} />}
                  title="Emotional Durability"
                  description="We design for decades, not seasons. Each piece is meant to age with you, developing a patina that tells your story."
                />
                <FeatureCard
                  icon={<Wind size={28} strokeWidth={1} />}
                  title="Quiet Presence"
                  description="True elegance never demands attention. Our garments speak in whispers, creating a calm space in a noisy world."
                />
              </div>

              {/* Video/Image Block */}
              <div className="mt-24 md:mt-32 relative aspect-[21/9] overflow-hidden group">
                <img
                  src="https://images.unsplash.com/photo-1558171813-4c088753af8f?w=1920&h=800&fit=crop"
                  alt="Atelier"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-[2s]"
                />
                <div
                  className={`absolute inset-0 ${
                    isDarkMode ? "bg-stone-900/40" : "bg-white/30"
                  } group-hover:bg-transparent transition-colors duration-700`}
                />

                {/* Play Button Overlay */}
                <button
                  onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 md:w-24 md:h-24 rounded-full border-2 border-current flex items-center justify-center hover:scale-110 hover:bg-current hover:text-white transition-all duration-500"
                >
                  {isVideoPlaying ? (
                    <Pause size={24} />
                  ) : (
                    <Play size={24} className="ml-1" />
                  )}
                </button>

                {/* Caption */}
                <div className="absolute bottom-8 left-8 right-8 flex items-end justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.3em] opacity-50">
                      Behind the Seams
                    </span>
                    <h3 className="font-serif text-2xl md:text-3xl italic font-light mt-2">
                      The Atelier Experience
                    </h3>
                  </div>
                  <span className="hidden md:block text-[10px] uppercase tracking-widest opacity-40">
                    02:34
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════════
            TESTIMONIALS SECTION
            ═══════════════════════════════════════════════════════════════════════════ */}
        {activeMaterial === "All" && !searchQuery && !silenceMode && (
          <section
            className={`relative py-32 md:py-48 ${
              isDarkMode ? "bg-stone-900/30" : "bg-stone-50/50"
            }`}
          >
            <div className="max-w-[1600px] mx-auto px-8 md:px-16 lg:px-24">
              <SectionHeader
                eyebrow="Voices"
                title="What They Say"
                subtitle="Words from those who have chosen to live with our artifacts."
              />

              {/* Testimonials Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                {testimonials.map((testimonial, idx) => (
                  <TestimonialCard
                    key={idx}
                    quote={testimonial.quote}
                    author={testimonial.author}
                    location={testimonial.location}
                    image={testimonial.image}
                  />
                ))}
              </div>

              {/* Trust Indicators */}
              <div className="mt-20 md:mt-28 flex flex-wrap items-center justify-center gap-12 md:gap-20 opacity-30">
                <div className="text-center">
                  <span className="block font-serif text-3xl md:text-4xl italic font-light">
                    12K+
                  </span>
                  <span className="text-[9px] uppercase tracking-widest">
                    Happy Owners
                  </span>
                </div>
                <div className="hidden md:block w-px h-12 bg-current opacity-20" />
                <div className="text-center">
                  <span className="block font-serif text-3xl md:text-4xl italic font-light">
                    47
                  </span>
                  <span className="text-[9px] uppercase tracking-widest">
                    Countries
                  </span>
                </div>
                <div className="hidden md:block w-px h-12 bg-current opacity-20" />
                <div className="text-center">
                  <span className="block font-serif text-3xl md:text-4xl italic font-light">
                    4.9
                  </span>
                  <span className="text-[9px] uppercase tracking-widest">
                    Average Rating
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════════
            LOOKBOOK / INSTAGRAM SECTION
            ═══════════════════════════════════════════════════════════════════════════ */}
        {activeMaterial === "All" && !searchQuery && !silenceMode && (
          <section className="relative py-32 md:py-48 overflow-hidden">
            <div className="max-w-[1600px] mx-auto px-8 md:px-16 lg:px-24 mb-16">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <Instagram size={18} className="opacity-40" />
                    <span className="text-[10px] uppercase tracking-[0.4em] opacity-40 font-light">
                      @aether.official
                    </span>
                  </div>
                  <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl italic font-light tracking-tight">
                    The Lookbook
                  </h2>
                </div>
                <button className="group flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] opacity-60 hover:opacity-100 transition-opacity">
                  <span>Follow Us</span>
                  <ArrowRight
                    size={14}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </button>
              </div>
            </div>

            {/* Horizontal Scrolling Gallery */}
            <div className="relative">
              <div
                className="flex gap-4 md:gap-6 overflow-x-auto pb-8 px-8 md:px-16 lg:px-24 scrollbar-hide"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {lookbookImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="flex-shrink-0 w-72 md:w-80 lg:w-96 aspect-[4/5] overflow-hidden group cursor-pointer"
                  >
                    <img
                      src={img}
                      alt={`Lookbook ${idx + 1}`}
                      className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>

              {/* Gradient Fade Edges */}
              <div
                className={`absolute left-0 top-0 bottom-8 w-24 pointer-events-none ${
                  isDarkMode
                    ? "bg-gradient-to-r from-[#0c0a09] to-transparent"
                    : "bg-gradient-to-r from-[#fafaf9] to-transparent"
                }`}
              />
              <div
                className={`absolute right-0 top-0 bottom-8 w-24 pointer-events-none ${
                  isDarkMode
                    ? "bg-gradient-to-l from-[#0c0a09] to-transparent"
                    : "bg-gradient-to-l from-[#fafaf9] to-transparent"
                }`}
              />
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════════
            RECENTLY VIEWED SECTION
            ═══════════════════════════════════════════════════════════════════════════ */}
        {memory.length > 0 && !silenceMode && (
          <RecentlyViewed
            products={products}
            isDarkMode={isDarkMode}
            onOpenProduct={(product) => {
              setSelectedProduct(product);
              setIsUniverseOpen(true);
            }}
          />
        )}

        {/* ═══════════════════════════════════════════════════════════════════════════
            NEWSLETTER SECTION
            ═══════════════════════════════════════════════════════════════════════════ */}
        {activeMaterial === "All" && !searchQuery && !silenceMode && (
          <section
            className={`relative py-32 md:py-48 overflow-hidden ${
              isDarkMode ? "bg-stone-900" : "bg-stone-100"
            }`}
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-[0.03]">
              <div className="absolute inset-0" style={{
                backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 1px)`,
                backgroundSize: '40px 40px'
              }} />
            </div>
            
            <div className="relative max-w-3xl mx-auto px-8 md:px-16 text-center">
              {/* Icon */}
              <div className="mb-10 relative">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${
                  isDarkMode ? "bg-stone-800" : "bg-white shadow-lg shadow-stone-200/50"
                }`}>
                  <Mail
                    size={28}
                    className="opacity-40"
                    strokeWidth={1}
                  />
                </div>
                <div className="absolute -inset-4 rounded-3xl bg-current/5 animate-pulse" />
              </div>

              {/* Heading */}
              <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl italic font-light mb-6">
                Join the Quiet
              </h2>
              <p className="text-sm md:text-base opacity-50 font-light leading-relaxed mb-12 max-w-lg mx-auto">
                Receive rare transmissions about new artifacts,
                behind-the-scenes glimpses, and invitations to private events.
                No noise, only signal.
              </p>

              {/* Newsletter Form */}
              {!newsletterSubmitted ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newsletterEmail) {
                      setNewsletterSubmitted(true);
                    }
                  }}
                  className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto"
                >
                  <input
                    type="email"
                    placeholder="Your email address"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className={`flex-1 px-6 py-4 rounded-xl bg-transparent border text-center sm:text-left ${
                      isDarkMode
                        ? "border-stone-700 focus:border-stone-500 bg-stone-800/30"
                        : "border-stone-300 focus:border-stone-500 bg-white/50"
                    } focus:outline-none focus:ring-2 focus:ring-current/10 transition-all font-light placeholder:opacity-40`}
                    required
                  />
                  <button
                    type="submit"
                    className={`px-8 py-4 rounded-xl ${
                      isDarkMode
                        ? "bg-stone-100 text-stone-900 hover:bg-white shadow-lg shadow-white/10"
                        : "bg-stone-900 text-stone-100 hover:bg-stone-800 shadow-lg shadow-stone-900/20"
                    } text-[10px] uppercase tracking-[0.2em] transition-all duration-300 hover:scale-[1.02]`}
                  >
                    Subscribe
                  </button>
                </form>
              ) : (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full border-2 border-current flex items-center justify-center opacity-40">
                    <Heart size={24} />
                  </div>
                  <p className="font-serif text-2xl italic font-light mb-2">
                    Welcome to the quiet.
                  </p>
                  <p className="text-sm opacity-50">
                    Your first transmission will arrive soon.
                  </p>
                </div>
              )}

              {/* Privacy Note */}
              <p className="mt-8 text-[10px] uppercase tracking-widest opacity-25 font-light">
                We respect your silence. Unsubscribe anytime.
              </p>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer
          className={`w-full relative z-10 transition-opacity duration-1000 ${
            silenceMode ? "opacity-0" : "opacity-100"
          }`}
          data-cursor="pointer"
        >
          {/* Pre-Footer Trust Badges */}
          <div
            className={`py-16 border-t border-b border-current/5 ${
              isDarkMode ? "bg-stone-900/30" : "bg-stone-50/50"
            }`}
          >
            <div className="max-w-[1600px] mx-auto px-8 md:px-16 lg:px-24">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
                {[
                  {
                    label: "Complimentary Shipping",
                    desc: "On orders over $500",
                    icon: "🚚",
                  },
                  {
                    label: "Lifetime Care",
                    desc: "Free repairs & maintenance",
                    icon: "✨",
                  },
                  { label: "90-Day Returns", desc: "No questions asked", icon: "↩️" },
                  { label: "Secure Checkout", desc: "256-bit SSL encryption", icon: "🔒" },
                ].map((badge) => (
                  <div key={badge.label} className="text-center group">
                    <div className="text-xl mb-3 opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300">
                      {badge.icon}
                    </div>
                    <p className="text-sm font-medium mb-1 group-hover:opacity-100 transition-opacity">{badge.label}</p>
                    <p className="text-[10px] uppercase tracking-widest opacity-40">
                      {badge.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Footer Content */}
          <div
            className={`py-24 md:py-32 ${
              isDarkMode ? "bg-stone-900/50" : "bg-stone-50"
            }`}
          >
            <div className="max-w-[1600px] mx-auto px-8 md:px-16 lg:px-24">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8 mb-20">
                {/* Brand Column */}
                <div className="lg:col-span-2">
                  <span className="font-serif italic text-3xl font-light">
                    Aether
                  </span>
                  <p className="mt-6 text-sm opacity-50 leading-relaxed font-light max-w-sm">
                    Garments that speak through absence. Designed for those who
                    understand that true luxury is restraint.
                  </p>

                  {/* App Badges / Quick Actions */}
                  <div className="mt-8 flex flex-col gap-4">
                    <div className="flex gap-3">
                      <button
                        onClick={() => setIsUniverseOpen(true)}
                        className={`flex-1 py-3 rounded-lg text-[10px] uppercase tracking-widest transition-all duration-300 ${
                          isDarkMode
                            ? "bg-stone-800 hover:bg-stone-700"
                            : "bg-stone-200 hover:bg-stone-300"
                        }`}
                      >
                        Shop Now
                      </button>
                      <button
                        onClick={() => setIsWishlistOpen(true)}
                        className={`flex-1 py-3 rounded-lg text-[10px] uppercase tracking-widest transition-all duration-300 ${
                          isDarkMode
                            ? "bg-stone-800 hover:bg-stone-700"
                            : "bg-stone-200 hover:bg-stone-300"
                        }`}
                      >
                        Wishlist
                      </button>
                    </div>
                  </div>

                  {/* Social Links */}
                  <div className="flex gap-4 mt-8">
                    <button className="w-10 h-10 rounded-full border border-current/20 hover:border-current/50 hover:bg-current/5 flex items-center justify-center transition-all duration-300 group">
                      <Instagram
                        size={16}
                        className="opacity-60 group-hover:opacity-100 transition-opacity"
                      />
                    </button>
                    <button className="w-10 h-10 rounded-full border border-current/20 hover:border-current/50 hover:bg-current/5 flex items-center justify-center transition-all duration-300 group">
                      <Mail
                        size={16}
                        className="opacity-60 group-hover:opacity-100 transition-opacity"
                      />
                    </button>
                    <button className="w-10 h-10 rounded-full border border-current/20 hover:border-current/50 hover:bg-current/5 flex items-center justify-center transition-all duration-300 group">
                      <Sparkles
                        size={16}
                        className="opacity-60 group-hover:opacity-100 transition-opacity"
                      />
                    </button>
                  </div>
                </div>

                {/* Shop Column */}
                <div>
                  <h4 className="text-[10px] uppercase tracking-[0.3em] opacity-40 mb-6 font-light">
                    Shop
                  </h4>
                  <ul className="space-y-4">
                    {[
                      "New Arrivals",
                      "All Products",
                      "Outerwear",
                      "Knitwear",
                      "Trousers",
                      "Accessories",
                      "Gift Cards",
                    ].map((item) => (
                      <li key={item}>
                        <button
                          onClick={() =>
                            item === "All Products" && setIsUniverseOpen(true)
                          }
                          className="text-sm opacity-60 hover:opacity-100 transition-opacity duration-300 font-light"
                        >
                          {item}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* About Column */}
                <div>
                  <h4 className="text-[10px] uppercase tracking-[0.3em] opacity-40 mb-6 font-light">
                    About
                  </h4>
                  <ul className="space-y-4">
                    {[
                      "Our Story",
                      "Ateliers",
                      "Sustainability",
                      "Press",
                      "Careers",
                    ].map((item) => (
                      <li key={item}>
                        <button className="text-sm opacity-60 hover:opacity-100 transition-opacity duration-300 font-light">
                          {item}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Help Column */}
                <div>
                  <h4 className="text-[10px] uppercase tracking-[0.3em] opacity-40 mb-6 font-light">
                    Help
                  </h4>
                  <ul className="space-y-4">
                    {[
                      "Shipping",
                      "Returns",
                      "Size Guide",
                      "Care Instructions",
                      "Contact",
                    ].map((item) => (
                      <li key={item}>
                        <button className="text-sm opacity-60 hover:opacity-100 transition-opacity duration-300 font-light">
                          {item}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Divider */}
              <div className="flex items-center justify-center gap-8 mb-12">
                <div className="h-px flex-1 bg-current opacity-5" />
                <div className="w-1.5 h-1.5 rounded-full bg-current opacity-15" />
                <div className="h-px flex-1 bg-current opacity-5" />
              </div>

              {/* Bottom Row */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
                <p className="text-[10px] uppercase tracking-widest opacity-25 font-light">
                  © 2025 Aether. All rights reserved.
                </p>
                <div className="flex flex-wrap justify-center gap-8">
                  {["Privacy Policy", "Terms of Service", "Cookies"].map(
                    (item) => (
                      <button
                        key={item}
                        className="text-[10px] uppercase tracking-widest opacity-25 hover:opacity-60 transition-opacity duration-300 font-light"
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* End of Chapter Section */}
          <div className="py-20 md:py-28 text-center">
            <p className="font-serif italic text-2xl md:text-3xl lg:text-4xl mb-4 opacity-20 font-light tracking-tight">
              End of Chapter
            </p>
            <p className="text-[9px] uppercase tracking-[0.5em] opacity-15 font-light">
              Vol. 004 — Winter 2025
            </p>
          </div>
        </footer>
      </div>
    </ToastProvider>
  );
}
