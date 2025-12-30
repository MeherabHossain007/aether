import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  memo,
} from "react";
import { Product } from "../types";
import { OptimizedImage } from "./OptimizedImage";
import { useCartStore } from "../store/useCart";
import { ProductDetailModal } from "./ProductDetailModal";
import { useToast } from "./Toast";
import {
  Grid3X3,
  BookOpen,
  Clock,
  Sparkles,
  Waves,
  Mountain,
  Cloud,
  Flame,
  Snowflake,
  Heart,
  Eye,
  Filter,
  X,
  ChevronRight,
  ArrowUpRight,
  Compass,
  Palette,
  Wind,
  Droplets,
  Feather,
  Layers,
  Circle,
  Square,
  Triangle,
  Moon,
  Sun,
  Zap,
  Anchor,
  Leaf,
  ShoppingBag,
  Plus,
  MapPin,
  Check,
  ArrowRight,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES & INTERFACES
// ═══════════════════════════════════════════════════════════════════════════════

type ViewMode = "gallery" | "editorial" | "timeline";
type MoodFilter =
  | "all"
  | "serene"
  | "bold"
  | "melancholic"
  | "ethereal"
  | "grounded";
type TextureFilter =
  | "all"
  | "soft"
  | "structured"
  | "fluid"
  | "rough"
  | "smooth";
type MovementFilter = "all" | "flowing" | "static" | "sculptural" | "minimal";
type SeasonFilter = "all" | "eternal" | "winter" | "autumn" | "transitional";
type SilhouetteFilter =
  | "all"
  | "oversized"
  | "fitted"
  | "architectural"
  | "organic";

interface FilterState {
  mood: MoodFilter;
  texture: TextureFilter;
  movement: MovementFilter;
  season: SeasonFilter;
  silhouette: SilhouetteFilter;
}

interface AttentionData {
  productId: string;
  viewCount: number;
  totalDwellTime: number;
  lastViewed: number;
  hoverCount: number;
}

interface UniverseProps {
  products: Product[];
  isDarkMode: boolean;
  onClose: () => void;
  onOpenCart?: () => void;
}

// ═══════════════════════════════════════════════════════════════════════════════
// FILTER CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const MOOD_CONFIG: Record<
  MoodFilter,
  { label: string; icon: React.ReactNode; description: string }
> = {
  all: {
    label: "All Moods",
    icon: <Sparkles size={16} />,
    description: "The complete emotional spectrum",
  },
  serene: {
    label: "Serene",
    icon: <Cloud size={16} />,
    description: "Pieces that whisper calm",
  },
  bold: {
    label: "Bold",
    icon: <Flame size={16} />,
    description: "Statement pieces that command",
  },
  melancholic: {
    label: "Melancholic",
    icon: <Moon size={16} />,
    description: "Beauty in quiet sadness",
  },
  ethereal: {
    label: "Ethereal",
    icon: <Wind size={16} />,
    description: "Floating between worlds",
  },
  grounded: {
    label: "Grounded",
    icon: <Mountain size={16} />,
    description: "Rooted in earth",
  },
};

const TEXTURE_CONFIG: Record<
  TextureFilter,
  { label: string; icon: React.ReactNode }
> = {
  all: { label: "All Textures", icon: <Layers size={16} /> },
  soft: { label: "Soft", icon: <Feather size={16} /> },
  structured: { label: "Structured", icon: <Square size={16} /> },
  fluid: { label: "Fluid", icon: <Waves size={16} /> },
  rough: { label: "Rough", icon: <Mountain size={16} /> },
  smooth: { label: "Smooth", icon: <Circle size={16} /> },
};

const MOVEMENT_CONFIG: Record<
  MovementFilter,
  { label: string; icon: React.ReactNode }
> = {
  all: { label: "All Movement", icon: <Compass size={16} /> },
  flowing: { label: "Flowing", icon: <Wind size={16} /> },
  static: { label: "Static", icon: <Anchor size={16} /> },
  sculptural: { label: "Sculptural", icon: <Triangle size={16} /> },
  minimal: { label: "Minimal", icon: <Circle size={16} /> },
};

const SEASON_CONFIG: Record<
  SeasonFilter,
  { label: string; icon: React.ReactNode }
> = {
  all: { label: "All Seasons", icon: <Sun size={16} /> },
  eternal: { label: "Eternal", icon: <Sparkles size={16} /> },
  winter: { label: "Winter", icon: <Snowflake size={16} /> },
  autumn: { label: "Autumn", icon: <Leaf size={16} /> },
  transitional: { label: "Transitional", icon: <Droplets size={16} /> },
};

const SILHOUETTE_CONFIG: Record<
  SilhouetteFilter,
  { label: string; icon: React.ReactNode }
> = {
  all: { label: "All Silhouettes", icon: <Layers size={16} /> },
  oversized: { label: "Oversized", icon: <Square size={16} /> },
  fitted: { label: "Fitted", icon: <Circle size={16} /> },
  architectural: { label: "Architectural", icon: <Triangle size={16} /> },
  organic: { label: "Organic", icon: <Waves size={16} /> },
};

// ═══════════════════════════════════════════════════════════════════════════════
// PRODUCT MAPPING FUNCTIONS (Map existing product data to filter categories)
// ═══════════════════════════════════════════════════════════════════════════════

const getProductMood = (product: Product): MoodFilter => {
  const name = product.name.toLowerCase();
  const desc = product.description.toLowerCase();
  const poetic = product.poeticHeading.toLowerCase();

  if (
    name.includes("void") ||
    poetic.includes("shadow") ||
    poetic.includes("absence")
  )
    return "melancholic";
  if (
    name.includes("nebula") ||
    poetic.includes("whisper") ||
    poetic.includes("silence")
  )
    return "ethereal";
  if (
    name.includes("carbon") ||
    poetic.includes("survive") ||
    desc.includes("extreme")
  )
    return "bold";
  if (
    name.includes("strata") ||
    poetic.includes("earth") ||
    poetic.includes("ground")
  )
    return "grounded";
  if (
    name.includes("silk") ||
    poetic.includes("calm") ||
    desc.includes("paper")
  )
    return "serene";
  return "serene";
};

const getProductTexture = (product: Product): TextureFilter => {
  const material = product.materialFilter.toLowerCase();
  const comp = product.composition.toLowerCase();

  if (material === "soft" || comp.includes("mohair") || comp.includes("silk"))
    return "soft";
  if (
    material === "structured" ||
    comp.includes("canvas") ||
    comp.includes("cotton")
  )
    return "structured";
  if (
    material === "technical" ||
    comp.includes("dyneema") ||
    comp.includes("nylon")
  )
    return "smooth";
  if (material === "leather" || comp.includes("horsehide")) return "rough";
  if (material === "silk" || comp.includes("linen")) return "fluid";
  return "structured";
};

const getProductMovement = (product: Product): MovementFilter => {
  const fit = product.fit.toLowerCase();
  const desc = product.description.toLowerCase();

  if (
    fit.includes("flowing") ||
    fit.includes("relaxed") ||
    fit.includes("bias")
  )
    return "flowing";
  if (fit.includes("structured") || fit.includes("architectural"))
    return "sculptural";
  if (fit.includes("boxy") || fit.includes("cropped")) return "static";
  if (desc.includes("minimal") || desc.includes("simple")) return "minimal";
  return "static";
};

const getProductSeason = (product: Product): SeasonFilter => {
  const timestamp = product.culturalTimestamp.toLowerCase();

  if (timestamp.includes("winter") || timestamp.includes("solstice"))
    return "winter";
  if (timestamp.includes("autumn") || timestamp.includes("decay"))
    return "autumn";
  if (
    timestamp.includes("fog") ||
    timestamp.includes("monsoon") ||
    timestamp.includes("transitional")
  )
    return "transitional";
  return "eternal";
};

const getProductSilhouette = (product: Product): SilhouetteFilter => {
  const fit = product.fit.toLowerCase();
  const category = product.category.toLowerCase();

  if (fit.includes("oversized") || fit.includes("wide")) return "oversized";
  if (fit.includes("true to size") || fit.includes("mold")) return "fitted";
  if (fit.includes("structured") || fit.includes("boxy"))
    return "architectural";
  if (
    fit.includes("flowing") ||
    fit.includes("bias") ||
    fit.includes("relaxed")
  )
    return "organic";
  return "organic";
};

// ═══════════════════════════════════════════════════════════════════════════════
// FILTER PILL COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

interface FilterPillProps {
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
  isDarkMode: boolean;
}

const FilterPill = memo<FilterPillProps>(
  ({ label, icon, isActive, onClick, isDarkMode }) => (
    <button
      onClick={onClick}
      className={`
      flex items-center gap-2 px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.15em]
      transition-all duration-500 whitespace-nowrap
      ${
        isActive
          ? isDarkMode
            ? "bg-stone-100 text-stone-900"
            : "bg-stone-900 text-stone-100"
          : isDarkMode
          ? "bg-stone-800/50 text-stone-400 hover:bg-stone-700/50 hover:text-stone-200"
          : "bg-stone-100/80 text-stone-500 hover:bg-stone-200/80 hover:text-stone-800"
      }
    `}
    >
      <span
        className={`transition-opacity duration-300 ${
          isActive ? "opacity-100" : "opacity-60"
        }`}
      >
        {icon}
      </span>
      <span>{label}</span>
    </button>
  )
);

// ═══════════════════════════════════════════════════════════════════════════════
// VIEW MODE BUTTON COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

interface ViewModeButtonProps {
  mode: ViewMode;
  currentMode: ViewMode;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  isDarkMode: boolean;
}

const ViewModeButton = memo<ViewModeButtonProps>(
  ({ mode, currentMode, icon, label, onClick, isDarkMode }) => (
    <button
      onClick={onClick}
      className={`
      group flex flex-col items-center gap-2 px-6 py-4 transition-all duration-500
      ${currentMode === mode ? "opacity-100" : "opacity-40 hover:opacity-70"}
    `}
    >
      <div
        className={`
      w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500
      ${
        currentMode === mode
          ? isDarkMode
            ? "bg-stone-100 text-stone-900"
            : "bg-stone-900 text-stone-100"
          : "border border-current"
      }
    `}
      >
        {icon}
      </div>
      <span className="text-[9px] uppercase tracking-[0.2em]">{label}</span>
      {currentMode === mode && (
        <span className="w-1 h-1 rounded-full bg-current animate-pulse" />
      )}
    </button>
  )
);

// ═══════════════════════════════════════════════════════════════════════════════
// GALLERY VIEW COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

interface GalleryViewProps {
  products: Product[];
  isDarkMode: boolean;
  attentionData: Map<string, AttentionData>;
  onProductHover: (productId: string) => void;
  onProductView: (productId: string) => void;
  resurfacedIds: string[];
  onOpenDetail: (product: Product) => void;
}

const GalleryView = memo<GalleryViewProps>(
  ({
    products,
    isDarkMode,
    attentionData,
    onProductHover,
    onProductView,
    resurfacedIds,
    onOpenDetail,
  }) => {
    const { wishlist, toggleWishlist, addToCart, cart } = useCartStore();
    const { addToast } = useToast();
    const [addingId, setAddingId] = useState<string | null>(null);
    const [justAddedId, setJustAddedId] = useState<string | null>(null);

    const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
      e.stopPropagation();
      setAddingId(product.id);

      setTimeout(() => {
        addToCart(product);
        setAddingId(null);
        setJustAddedId(product.id);

        addToast({
          type: "cart",
          title: "Added to Bag",
          message: `${product.name} has been added to your bag.`,
          duration: 4000,
        });

        setTimeout(() => setJustAddedId(null), 2000);
      }, 500);
    };

    const handleWishlistToggle = (e: React.MouseEvent, product: Product) => {
      e.stopPropagation();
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
    };

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
        {products.map((product, index) => {
          const attention = attentionData.get(product.id);
          const isResurfaced = resurfacedIds.includes(product.id);
          const isInWishlist = wishlist.includes(product.id);
          const isInCart = cart.some((item) => item.id === product.id);
          const isAdding = addingId === product.id;
          const justAdded = justAddedId === product.id;

          return (
            <div
              key={product.id}
              className={`
              group relative overflow-hidden cursor-pointer
              transition-all duration-700 ease-out
              ${
                isResurfaced
                  ? "ring-2 ring-amber-400/30 ring-offset-4 ring-offset-transparent"
                  : ""
              }
            `}
              onMouseEnter={() => onProductHover(product.id)}
              onClick={() => onOpenDetail(product)}
              style={{ animationDelay: `${index * 80}ms` }}
            >
              {/* Image Container with Cinematic Aspect */}
              <div
                className={`relative aspect-[3/4] overflow-hidden rounded-2xl ${
                  isDarkMode ? "bg-stone-800/30" : "bg-stone-100"
                }`}
              >
                {/* Main Image */}
                <OptimizedImage
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-all duration-[1.5s] ease-out group-hover:scale-[1.08]"
                />

                {/* Secondary Image on Hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                  <OptimizedImage
                    src={product.detailImage}
                    alt={`${product.name} detail`}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Permanent subtle gradient */}
                <div
                  className={`
                absolute inset-0 pointer-events-none transition-opacity duration-500
                ${
                  isDarkMode
                    ? "bg-gradient-to-t from-stone-900/80 via-stone-900/20 to-transparent"
                    : "bg-gradient-to-t from-stone-50/90 via-stone-50/20 to-transparent"
                }
              `}
                />

                {/* Cinematic Vignette */}
                <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.15)_100%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

                {/* Hover Gradient Overlay */}
                <div
                  className={`
              absolute inset-0 transition-all duration-700 ease-out
              ${
                isDarkMode
                  ? "bg-gradient-to-t from-stone-950/95 via-stone-900/60 to-transparent"
                  : "bg-gradient-to-t from-white/98 via-white/70 to-transparent"
              }
              opacity-0 group-hover:opacity-100
            `}
                />

                {/* Top Row: Badges */}
                <div className="absolute top-4 left-4 right-4 z-20 flex items-start justify-between">
                  {/* Left Badges */}
                  <div className="flex flex-col gap-2">
                    {/* Resurfaced Badge */}
                    {isResurfaced && (
                      <span
                        className={`
                      inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[8px] uppercase tracking-[0.15em] backdrop-blur-md shadow-lg
                      ${
                        isDarkMode
                          ? "bg-amber-400/95 text-stone-900"
                          : "bg-amber-500/95 text-white"
                      }
                    `}
                      >
                        <Eye size={10} />
                        Remembered
                      </span>
                    )}

                    {/* In Cart Badge */}
                    {isInCart && !isResurfaced && (
                      <span
                        className={`
                      inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[8px] uppercase tracking-[0.15em] backdrop-blur-md shadow-lg
                      ${
                        isDarkMode
                          ? "bg-stone-100/95 text-stone-900"
                          : "bg-stone-900/95 text-white"
                      }
                    `}
                      >
                        <Check size={10} />
                        In Collection
                      </span>
                    )}

                    {/* Chapter Badge - Always visible */}
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[8px] uppercase tracking-[0.15em] bg-black/20 backdrop-blur-md text-white/90">
                      Ch. {product.chapter}
                    </span>
                  </div>

                  {/* Wishlist Button */}
                  <button
                    onClick={(e) => handleWishlistToggle(e, product)}
                    className={`
                  w-10 h-10 rounded-xl flex items-center justify-center shadow-lg
                  transition-all duration-300 backdrop-blur-md
                  ${
                    isInWishlist
                      ? isDarkMode
                        ? "bg-stone-100/95 text-stone-900"
                        : "bg-stone-900/95 text-stone-100"
                      : "bg-black/20 text-white opacity-0 group-hover:opacity-100 hover:bg-black/40"
                  }
                `}
                  >
                    <Heart
                      size={16}
                      fill={isInWishlist ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                {/* Bottom Content */}
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  {/* Always visible: Name and Price */}
                  <div className="transform transition-all duration-500 ease-out group-hover:-translate-y-16">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[9px] uppercase tracking-[0.2em] opacity-50">
                        {product.origin}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-current opacity-30" />
                      <span className="text-[9px] uppercase tracking-[0.2em] opacity-50">
                        {product.materialFilter}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl md:text-2xl italic font-light mb-2 leading-tight">
                      {product.name}
                    </h3>
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-lg opacity-80">
                        ${product.price}
                      </span>
                      <span className="text-[9px] uppercase tracking-widest opacity-40">
                        USD
                      </span>
                    </div>
                  </div>

                  {/* Hover: Extended Details & Actions */}
                  <div className="absolute bottom-5 left-5 right-5 opacity-0 group-hover:opacity-100 translate-y-6 group-hover:translate-y-0 transition-all duration-500 ease-out delay-75">
                    {/* Poetic Heading */}
                    <p className="text-[11px] italic opacity-60 mb-4 line-clamp-2 leading-relaxed">
                      "{product.poeticHeading}"
                    </p>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => handleQuickAdd(e, product)}
                        disabled={isAdding || justAdded || isInCart}
                        className={`
                        flex-1 py-3.5 rounded-xl flex items-center justify-center gap-2
                        text-[10px] uppercase tracking-[0.12em] font-medium
                        transition-all duration-300 shadow-lg
                        ${
                          justAdded || isInCart
                            ? "bg-emerald-500 text-white"
                            : isDarkMode
                            ? "bg-stone-100/95 text-stone-900 hover:bg-white"
                            : "bg-stone-900/95 text-stone-100 hover:bg-stone-800"
                        }
                      `}
                      >
                        {isAdding ? (
                          <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                        ) : justAdded || isInCart ? (
                          <>
                            <Check size={14} />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag size={14} />
                            <span>Add to Bag</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDetail(product);
                        }}
                        className={`
                        w-12 h-12 rounded-xl flex items-center justify-center
                        transition-all duration-300 shadow-lg backdrop-blur-md
                        ${
                          isDarkMode
                            ? "bg-white/10 hover:bg-white/20 text-white"
                            : "bg-black/10 hover:bg-black/20 text-stone-900"
                        }
                      `}
                      >
                        <ArrowUpRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Attention Indicator - Pulse Effect */}
                {attention && attention.viewCount > 2 && (
                  <div className="absolute bottom-28 right-5 opacity-0 group-hover:opacity-80 transition-opacity duration-500">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/20 backdrop-blur-sm">
                      <span className="text-[8px] uppercase tracking-wider text-white/80">
                        Viewed
                      </span>
                      {[...Array(Math.min(attention.viewCount, 5))].map(
                        (_, i) => (
                          <div
                            key={i}
                            className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"
                            style={{ animationDelay: `${i * 150}ms` }}
                          />
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
              {/* End Image Container */}
            </div>
          );
        })}
      </div>
    );
  }
);

// ═══════════════════════════════════════════════════════════════════════════════
// EDITORIAL VIEW COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

interface EditorialViewProps {
  products: Product[];
  isDarkMode: boolean;
  attentionData: Map<string, AttentionData>;
  onProductHover: (productId: string) => void;
  onProductView: (productId: string) => void;
  onOpenDetail: (product: Product) => void;
}

const EditorialView = memo<EditorialViewProps>(
  ({
    products,
    isDarkMode,
    attentionData,
    onProductHover,
    onProductView,
    onOpenDetail,
  }) => {
    const { wishlist, toggleWishlist, addToCart, cart } = useCartStore();
    const { addToast } = useToast();
    const [addingId, setAddingId] = useState<string | null>(null);
    const [justAddedId, setJustAddedId] = useState<string | null>(null);

    const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
      e.stopPropagation();
      setAddingId(product.id);

      setTimeout(() => {
        addToCart(product);
        setAddingId(null);
        setJustAddedId(product.id);

        addToast({
          type: "cart",
          title: "Added to Bag",
          message: `${product.name} has been added to your bag.`,
          duration: 4000,
        });

        setTimeout(() => setJustAddedId(null), 2000);
      }, 500);
    };

    const handleWishlistToggle = (e: React.MouseEvent, product: Product) => {
      e.stopPropagation();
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
    };

    // Group products by chapter for narrative flow
    const chapters = useMemo(() => {
      const grouped = new Map<string, Product[]>();
      products.forEach((product) => {
        const chapter = product.chapter;
        if (!grouped.has(chapter)) {
          grouped.set(chapter, []);
        }
        grouped.get(chapter)!.push(product);
      });
      return Array.from(grouped.entries()).sort((a, b) =>
        a[0].localeCompare(b[0])
      );
    }, [products]);

    return (
      <div className="space-y-40 md:space-y-56 lg:space-y-72">
        {chapters.map(([chapter, chapterProducts], chapterIndex) => (
          <div key={chapter} className="relative">
            {/* Chapter Header - Magazine Style */}
            <div className="mb-20 md:mb-32 relative">
              {/* Large Chapter Number */}
              <div className="absolute -left-4 md:-left-8 top-0 font-serif text-[120px] md:text-[200px] lg:text-[280px] italic font-light opacity-[0.03] leading-none select-none pointer-events-none">
                {chapter}
              </div>

              <div className="relative">
                <div className="flex items-center gap-6 mb-10">
                  <span className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-current/10 text-[10px] uppercase tracking-[0.25em] opacity-50">
                    <span className="w-2 h-2 rounded-full bg-current opacity-40" />
                    Chapter {chapter}
                  </span>
                  <div className="flex-1 h-px bg-gradient-to-r from-current/10 to-transparent" />
                </div>
                <h2 className="font-serif text-5xl md:text-7xl lg:text-[100px] xl:text-[120px] italic font-light tracking-tight leading-[0.9]">
                  {chapterProducts[0]?.chapterTitle || "Untitled"}
                </h2>
                <p className="mt-8 text-lg md:text-xl lg:text-2xl opacity-40 font-light max-w-3xl leading-relaxed">
                  "{chapterProducts[0]?.poeticHeading}"
                </p>

                {/* Editorial Stats */}
                <div className="mt-10 flex items-center gap-8">
                  <div className="flex flex-col">
                    <span className="text-3xl md:text-4xl font-serif italic">
                      {chapterProducts.length}
                    </span>
                    <span className="text-[9px] uppercase tracking-[0.2em] opacity-40 mt-1">
                      Pieces
                    </span>
                  </div>
                  <div className="w-px h-10 bg-current opacity-10" />
                  <div className="flex flex-col">
                    <span className="text-3xl md:text-4xl font-serif italic">
                      {
                        [...new Set(chapterProducts.map((p) => p.origin))]
                          .length
                      }
                    </span>
                    <span className="text-[9px] uppercase tracking-[0.2em] opacity-40 mt-1">
                      Origins
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Editorial Layout - Asymmetric Masonry */}
            <div className="grid grid-cols-12 gap-6 md:gap-10 lg:gap-14">
              {chapterProducts.map((product, productIndex) => {
                const isLarge = productIndex === 0;
                const isMedium = productIndex === 1 || productIndex === 2;
                const isInWishlist = wishlist.includes(product.id);
                const isInCart = cart.some((item) => item.id === product.id);
                const isAdding = addingId === product.id;
                const justAdded = justAddedId === product.id;

                // Dynamic grid positioning for magazine feel
                const getGridClasses = () => {
                  if (isLarge) return "col-span-12 lg:col-span-8";
                  if (productIndex === 1)
                    return "col-span-12 sm:col-span-6 lg:col-span-4 lg:col-start-9 lg:-mt-32";
                  if (productIndex === 2)
                    return "col-span-12 sm:col-span-6 lg:col-span-5";
                  if (productIndex === 3)
                    return "col-span-12 sm:col-span-6 lg:col-span-4 lg:col-start-7";
                  return "col-span-12 sm:col-span-6 lg:col-span-4";
                };

                return (
                  <div
                    key={product.id}
                    className={`group relative cursor-pointer ${getGridClasses()}`}
                    onMouseEnter={() => onProductHover(product.id)}
                    onClick={() => onOpenDetail(product)}
                  >
                    <div
                      className={`relative overflow-hidden rounded-2xl lg:rounded-3xl ${
                        isLarge
                          ? "aspect-[16/10] lg:aspect-[21/12]"
                          : isMedium
                          ? "aspect-[4/5]"
                          : "aspect-[3/4]"
                      }`}
                    >
                      {/* Main Image */}
                      <OptimizedImage
                        src={isLarge ? product.detailImage : product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-all duration-[2s] ease-out group-hover:scale-[1.06]"
                      />

                      {/* Hover Image */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                        <OptimizedImage
                          src={
                            isLarge ? product.patinaImage : product.detailImage
                          }
                          alt={`${product.name} detail`}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Cinematic Overlay */}
                      <div
                        className={`
                        absolute inset-0 transition-all duration-700 ease-out
                        ${
                          isDarkMode
                            ? "bg-gradient-to-t from-stone-950/95 via-stone-900/30 to-transparent"
                            : "bg-gradient-to-t from-white/95 via-white/30 to-transparent"
                        }
                        opacity-0 group-hover:opacity-100
                      `}
                      />

                      {/* Top Actions */}
                      <div className="absolute top-5 left-5 right-5 z-20 flex items-start justify-between">
                        {/* Origin Badge */}
                        <span className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-[9px] uppercase tracking-[0.15em] bg-black/20 backdrop-blur-md text-white/90 opacity-0 group-hover:opacity-100 transition-all duration-500">
                          <MapPin size={10} />
                          {product.origin}
                        </span>

                        {/* Wishlist */}
                        <button
                          onClick={(e) => handleWishlistToggle(e, product)}
                          className={`
                          w-11 h-11 rounded-xl flex items-center justify-center shadow-lg
                          transition-all duration-300 backdrop-blur-md
                          ${
                            isInWishlist
                              ? isDarkMode
                                ? "bg-stone-100/95 text-stone-900"
                                : "bg-stone-900/95 text-stone-100"
                              : "bg-black/20 text-white opacity-0 group-hover:opacity-100 hover:bg-black/40"
                          }
                        `}
                        >
                          <Heart
                            size={16}
                            fill={isInWishlist ? "currentColor" : "none"}
                          />
                        </button>
                      </div>

                      {/* Content */}
                      <div
                        className={`
                        absolute bottom-0 left-0 right-0 p-6 md:p-8 lg:p-10
                        transform translate-y-4 group-hover:translate-y-0
                        transition-all duration-700 ease-out opacity-0 group-hover:opacity-100
                      `}
                      >
                        {/* Product Info */}
                        <div className="mb-5">
                          <h3
                            className={`font-serif italic font-light leading-tight ${
                              isLarge
                                ? "text-3xl md:text-4xl lg:text-5xl"
                                : "text-xl md:text-2xl"
                            }`}
                          >
                            {product.name}
                          </h3>
                          <p className="mt-2 text-[11px] italic opacity-60 line-clamp-2">
                            "{product.poeticHeading}"
                          </p>
                        </div>

                        <div className="flex items-end justify-between">
                          <div className="flex items-baseline gap-2">
                            <span className="font-mono text-xl md:text-2xl">
                              ${product.price}
                            </span>
                            <span className="text-[9px] uppercase tracking-widest opacity-40">
                              USD
                            </span>
                          </div>
                          <span className="text-[9px] uppercase tracking-[0.15em] opacity-50 px-3 py-1.5 rounded-lg bg-current/5">
                            {product.composition.split(" ")[0]}
                          </span>
                        </div>

                        {/* Quick Add Button */}
                        <button
                          onClick={(e) => handleQuickAdd(e, product)}
                          disabled={isAdding || justAdded || isInCart}
                          className={`
                            mt-5 w-full py-4 rounded-xl flex items-center justify-center gap-2
                            text-[10px] uppercase tracking-[0.12em] font-medium
                            transition-all duration-300 shadow-lg
                            ${
                              justAdded || isInCart
                                ? "bg-emerald-500 text-white"
                                : isDarkMode
                                ? "bg-stone-100/95 text-stone-900 hover:bg-white"
                                : "bg-stone-900/95 text-stone-100 hover:bg-stone-800"
                            }
                          `}
                        >
                          {isAdding ? (
                            <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                          ) : justAdded || isInCart ? (
                            <>
                              <Check size={14} />
                              <span>Added to Collection</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag size={14} />
                              <span>Add to Collection</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Description below image - Editorial Style */}
                    <div className="mt-8 md:mt-10 max-w-2xl">
                      <p className="text-sm md:text-base lg:text-lg leading-relaxed opacity-50 font-light">
                        {product.description}
                      </p>
                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <span className="text-[9px] uppercase tracking-[0.15em] px-4 py-2 rounded-full border border-current/10 hover:border-current/20 transition-colors">
                          {product.materialFilter}
                        </span>
                        <span className="text-[9px] uppercase tracking-[0.15em] px-4 py-2 rounded-full border border-current/10 hover:border-current/20 transition-colors">
                          {product.fit}
                        </span>
                        <span className="text-[9px] uppercase tracking-[0.15em] opacity-40">
                          {product.culturalTimestamp}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }
);

// ═══════════════════════════════════════════════════════════════════════════════
// TIMELINE VIEW COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

interface TimelineViewProps {
  products: Product[];
  isDarkMode: boolean;
  attentionData: Map<string, AttentionData>;
  onProductHover: (productId: string) => void;
  onProductView: (productId: string) => void;
  onOpenDetail: (product: Product) => void;
}

const TimelineView = memo<TimelineViewProps>(
  ({
    products,
    isDarkMode,
    attentionData,
    onProductHover,
    onProductView,
    onOpenDetail,
  }) => {
    const { wishlist, toggleWishlist, addToCart, cart } = useCartStore();
    const { addToast } = useToast();
    const [addingId, setAddingId] = useState<string | null>(null);
    const [justAddedId, setJustAddedId] = useState<string | null>(null);

    const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
      e.stopPropagation();
      setAddingId(product.id);

      setTimeout(() => {
        addToCart(product);
        setAddingId(null);
        setJustAddedId(product.id);

        addToast({
          type: "cart",
          title: "Added to Bag",
          message: `${product.name} has been added to your bag.`,
          duration: 4000,
        });

        setTimeout(() => setJustAddedId(null), 2000);
      }, 500);
    };

    const handleWishlistToggle = (e: React.MouseEvent, product: Product) => {
      e.stopPropagation();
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
    };

    // Group by cultural timestamp / season
    const timeline = useMemo(() => {
      const seasons = [
        "Winter Solstice 2024",
        "Early Morning Fog",
        "Drought Season",
        "Urban Monsoon",
        "Post-Fire Renewal",
        "Industrial Decay",
        "Midnight",
        "Future Ruins",
      ];
      return seasons
        .map((season) => ({
          moment: season,
          products: products.filter((p) => p.culturalTimestamp === season),
        }))
        .filter((t) => t.products.length > 0);
    }, [products]);

    return (
      <div className="relative">
        {/* Timeline Line - Gradient */}
        <div
          className={`absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b ${
            isDarkMode
              ? "from-stone-700 via-stone-800 to-stone-700"
              : "from-stone-200 via-stone-300 to-stone-200"
          }`}
        />

        <div className="space-y-32 md:space-y-48 lg:space-y-56">
          {timeline.map((moment, momentIndex) => (
            <div key={moment.moment} className="relative">
              {/* Timeline Node - Enhanced */}
              <div
                className={`
                absolute left-8 md:left-1/2 -translate-x-1/2 z-10
                w-5 h-5 rounded-full border-2 
                ${
                  isDarkMode
                    ? "border-stone-500 bg-stone-900"
                    : "border-stone-400 bg-stone-50"
                }
                shadow-lg
              `}
              >
                <div className="absolute inset-1.5 rounded-full bg-current opacity-50 animate-pulse" />
              </div>

              {/* Moment Label - Enhanced */}
              <div
                className={`
                ml-20 md:ml-0 md:absolute md:left-1/2 md:-translate-x-1/2 md:-top-14
                mb-10 md:mb-0
              `}
              >
                <span
                  className={`
                  inline-flex items-center gap-3 px-5 py-3 text-[10px] uppercase tracking-[0.25em] font-light rounded-xl backdrop-blur-md
                  ${
                    isDarkMode
                      ? "bg-stone-800/80 border border-stone-700/50"
                      : "bg-stone-100/80 border border-stone-200/50"
                  }
                `}
                >
                  <span className="w-2 h-2 rounded-full bg-current opacity-40" />
                  {moment.moment}
                  <span className="text-[8px] opacity-40">
                    ({moment.products.length})
                  </span>
                </span>
              </div>

              {/* Products Grid - Enhanced */}
              <div
                className={`
                ml-20 md:ml-0 
                grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 lg:gap-20
              ${momentIndex % 2 === 0 ? "md:pr-[52%]" : "md:pl-[52%]"}
            `}
              >
                {moment.products.map((product) => {
                  const isInWishlist = wishlist.includes(product.id);
                  const isInCart = cart.some((item) => item.id === product.id);
                  const isAdding = addingId === product.id;
                  const justAdded = justAddedId === product.id;

                  return (
                    <div
                      key={product.id}
                      className="group cursor-pointer"
                      onMouseEnter={() => onProductHover(product.id)}
                      onClick={() => onOpenDetail(product)}
                    >
                      {/* Image Container - Enhanced */}
                      <div className="relative aspect-[4/5] overflow-hidden mb-8 rounded-2xl lg:rounded-3xl">
                        <OptimizedImage
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover transition-all duration-[2s] ease-out group-hover:scale-[1.08] group-hover:grayscale-0 grayscale"
                        />

                        {/* Hover Image */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                          <OptimizedImage
                            src={product.detailImage}
                            alt={`${product.name} detail`}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Gradient Overlay */}
                        <div
                          className={`absolute inset-0 transition-opacity duration-700 opacity-0 group-hover:opacity-100 ${
                            isDarkMode
                              ? "bg-gradient-to-t from-stone-950/80 via-transparent to-transparent"
                              : "bg-gradient-to-t from-white/80 via-transparent to-transparent"
                          }`}
                        />

                        {/* Wishlist */}
                        <button
                          onClick={(e) => handleWishlistToggle(e, product)}
                          className={`
                            absolute top-5 right-5 z-20 w-11 h-11 rounded-xl flex items-center justify-center
                            transition-all duration-300 opacity-0 group-hover:opacity-100 backdrop-blur-md shadow-lg
                            ${
                              isInWishlist
                                ? isDarkMode
                                  ? "bg-stone-100/95 text-stone-900"
                                  : "bg-stone-900/95 text-stone-100"
                                : "bg-black/20 text-white hover:bg-black/40"
                            }
                          `}
                        >
                          <Heart
                            size={16}
                            fill={isInWishlist ? "currentColor" : "none"}
                          />
                        </button>

                        {/* Chapter Badge */}
                        <div className="absolute top-5 left-5 z-20">
                          <span className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-[9px] uppercase tracking-[0.15em] bg-black/20 backdrop-blur-md text-white/90">
                            Ch. {product.chapter}
                          </span>
                        </div>
                      </div>

                      {/* Product Info - Enhanced */}
                      <div className="flex items-start justify-between gap-6">
                        <div className="flex-1">
                          <h3 className="font-serif text-2xl md:text-3xl lg:text-4xl italic font-light mb-3 group-hover:opacity-60 transition-opacity leading-tight">
                            {product.name}
                          </h3>
                          <p className="text-sm md:text-base opacity-40 font-light italic line-clamp-2">
                            "{product.poeticHeading}"
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className="font-mono text-xl md:text-2xl opacity-70">
                            ${product.price}
                          </span>
                          <span className="block text-[8px] uppercase tracking-widest opacity-30 mt-1">
                            USD
                          </span>
                        </div>
                      </div>

                      {/* Meta Tags */}
                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <span
                          className="text-[9px] uppercase tracking-[0.15em] px-3 py-1.5 rounded-lg opacity-50"
                          style={{
                            backgroundColor: isDarkMode
                              ? "rgba(255,255,255,0.05)"
                              : "rgba(0,0,0,0.03)",
                          }}
                        >
                          {product.origin}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-current opacity-20" />
                        <span className="text-[9px] uppercase tracking-[0.15em] opacity-40">
                          {product.materialFilter}
                        </span>
                      </div>

                      {/* Quick Add Button - Enhanced */}
                      <button
                        onClick={(e) => handleQuickAdd(e, product)}
                        disabled={isAdding || justAdded || isInCart}
                        className={`
                          mt-6 py-4 px-8 rounded-xl flex items-center gap-3
                          text-[10px] uppercase tracking-[0.12em] font-medium
                          transition-all duration-300 shadow-lg
                          ${
                            justAdded || isInCart
                              ? "bg-emerald-500 text-white"
                              : isDarkMode
                              ? "bg-stone-100/95 text-stone-900 hover:bg-white hover:shadow-xl"
                              : "bg-stone-900/95 text-stone-100 hover:bg-stone-800 hover:shadow-xl"
                          }
                        `}
                      >
                        {isAdding ? (
                          <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                        ) : justAdded || isInCart ? (
                          <>
                            <Check size={14} />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag size={14} />
                            <span>Add to Collection</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
);

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN UNIVERSE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export const Universe: React.FC<UniverseProps> = ({
  products,
  isDarkMode,
  onClose,
  onOpenCart,
}) => {
  // View State
  const [viewMode, setViewMode] = useState<ViewMode>("gallery");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    mood: "all",
    texture: "all",
    movement: "all",
    season: "all",
    silhouette: "all",
  });

  // Product Detail Modal State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Attention Tracking State
  const [attentionData, setAttentionData] = useState<
    Map<string, AttentionData>
  >(new Map());
  const [resurfacedIds, setResurfacedIds] = useState<string[]>([]);
  const hoverTimeRef = useRef<number>(0);
  const currentHoverRef = useRef<string | null>(null);

  // Memory from store
  const { memory, cart } = useCartStore();

  // Load saved attention data from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("aether-attention-data");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setAttentionData(new Map(Object.entries(parsed)));
      } catch (e) {
        console.error("Failed to load attention data");
      }
    }
  }, []);

  // Save attention data to localStorage
  useEffect(() => {
    const obj = Object.fromEntries(attentionData);
    localStorage.setItem("aether-attention-data", JSON.stringify(obj));
  }, [attentionData]);

  // Calculate resurfaced products (based on attention + memory)
  useEffect(() => {
    const now = Date.now();
    const resurfaced: string[] = [];

    attentionData.forEach((data, productId) => {
      // Resurface if: high dwell time OR multiple views OR in memory
      const isInMemory = memory.some((m) => m.id === productId);
      const hasHighAttention =
        data.totalDwellTime > 5000 || data.viewCount >= 3;
      const isRecent = now - data.lastViewed < 24 * 60 * 60 * 1000; // 24 hours

      if ((hasHighAttention || isInMemory) && isRecent) {
        resurfaced.push(productId);
      }
    });

    setResurfacedIds(resurfaced);
  }, [attentionData, memory]);

  // Handle product hover (track attention)
  const handleProductHover = useCallback((productId: string) => {
    currentHoverRef.current = productId;
    hoverTimeRef.current = Date.now();

    setAttentionData((prev) => {
      const existing = prev.get(productId) || {
        productId,
        viewCount: 0,
        totalDwellTime: 0,
        lastViewed: Date.now(),
        hoverCount: 0,
      };

      const updated = new Map(prev);
      updated.set(productId, {
        ...existing,
        hoverCount: existing.hoverCount + 1,
        lastViewed: Date.now(),
      });

      return updated;
    });
  }, []);

  // Handle product view (on click)
  const handleProductView = useCallback((productId: string) => {
    const dwellTime =
      currentHoverRef.current === productId
        ? Date.now() - hoverTimeRef.current
        : 0;

    setAttentionData((prev) => {
      const existing = prev.get(productId) || {
        productId,
        viewCount: 0,
        totalDwellTime: 0,
        lastViewed: Date.now(),
        hoverCount: 0,
      };

      const updated = new Map(prev);
      updated.set(productId, {
        ...existing,
        viewCount: existing.viewCount + 1,
        totalDwellTime: existing.totalDwellTime + dwellTime,
        lastViewed: Date.now(),
      });

      return updated;
    });
  }, []);

  // Filter products based on current filter state
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (filters.mood !== "all" && getProductMood(product) !== filters.mood)
        return false;
      if (
        filters.texture !== "all" &&
        getProductTexture(product) !== filters.texture
      )
        return false;
      if (
        filters.movement !== "all" &&
        getProductMovement(product) !== filters.movement
      )
        return false;
      if (
        filters.season !== "all" &&
        getProductSeason(product) !== filters.season
      )
        return false;
      if (
        filters.silhouette !== "all" &&
        getProductSilhouette(product) !== filters.silhouette
      )
        return false;
      return true;
    });
  }, [products, filters]);

  // Sort with resurfaced items first
  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      const aResurfaced = resurfacedIds.includes(a.id) ? 1 : 0;
      const bResurfaced = resurfacedIds.includes(b.id) ? 1 : 0;
      return bResurfaced - aResurfaced;
    });
  }, [filteredProducts, resurfacedIds]);

  // Active filter count
  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== "all"
  ).length;

  // Open product detail modal
  const handleOpenDetail = useCallback(
    (product: Product) => {
      setSelectedProduct(product);
      setIsDetailOpen(true);
      handleProductView(product.id);
    },
    [handleProductView]
  );

  // Close product detail modal
  const handleCloseDetail = useCallback(() => {
    setIsDetailOpen(false);
    setTimeout(() => setSelectedProduct(null), 300);
  }, []);

  // Navigate between products in detail view
  const handleNavigateDetail = useCallback(
    (direction: "prev" | "next") => {
      if (!selectedProduct) return;

      const currentIndex = sortedProducts.findIndex(
        (p) => p.id === selectedProduct.id
      );
      const newIndex =
        direction === "prev" ? currentIndex - 1 : currentIndex + 1;

      if (newIndex >= 0 && newIndex < sortedProducts.length) {
        setSelectedProduct(sortedProducts[newIndex]);
        handleProductView(sortedProducts[newIndex].id);
      }
    },
    [selectedProduct, sortedProducts, handleProductView]
  );

  // Check if navigation is possible
  const currentProductIndex = selectedProduct
    ? sortedProducts.findIndex((p) => p.id === selectedProduct.id)
    : -1;
  const hasPrevProduct = currentProductIndex > 0;
  const hasNextProduct = currentProductIndex < sortedProducts.length - 1;

  // Update a single filter
  const updateFilter = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  // Reset all filters
  const resetFilters = useCallback(() => {
    setFilters({
      mood: "all",
      texture: "all",
      movement: "all",
      season: "all",
      silhouette: "all",
    });
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[100] overflow-hidden ${
        isDarkMode
          ? "bg-[#0c0a09] text-[#a8a29e]"
          : "bg-[#fafaf9] text-[#1c1917]"
      }`}
    >
      {/* ═══════════════════════════════════════════════════════════════════════
          HEADER
          ═══════════════════════════════════════════════════════════════════════ */}
      <header className="fixed top-0 left-0 right-0 z-50 px-6 md:px-12 py-6">
        <div className="flex items-center justify-between">
          {/* Left: Title & Count */}
          <div className="flex items-center gap-6">
            <button
              onClick={onClose}
              className="w-12 h-12 rounded-full border border-current/20 flex items-center justify-center hover:bg-current/5 transition-colors"
            >
              <X size={18} />
            </button>
            <div>
              <h1 className="font-serif text-2xl md:text-3xl italic font-light">
                The Universe
              </h1>
              <p className="text-[10px] uppercase tracking-[0.3em] opacity-40 mt-1">
                {sortedProducts.length} artifacts{" "}
                {activeFilterCount > 0 && `• ${activeFilterCount} filters`}
              </p>
            </div>
          </div>

          {/* Center: View Mode Toggle */}
          <div className="hidden md:flex items-center gap-2">
            <ViewModeButton
              mode="gallery"
              currentMode={viewMode}
              icon={<Grid3X3 size={18} />}
              label="Gallery"
              onClick={() => setViewMode("gallery")}
              isDarkMode={isDarkMode}
            />
            <ViewModeButton
              mode="editorial"
              currentMode={viewMode}
              icon={<BookOpen size={18} />}
              label="Editorial"
              onClick={() => setViewMode("editorial")}
              isDarkMode={isDarkMode}
            />
            <ViewModeButton
              mode="timeline"
              currentMode={viewMode}
              icon={<Clock size={18} />}
              label="Timeline"
              onClick={() => setViewMode("timeline")}
              isDarkMode={isDarkMode}
            />
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
            {/* Cart Button */}
            {cart.length > 0 && onOpenCart && (
              <button
                onClick={() => {
                  onClose();
                  setTimeout(() => onOpenCart(), 100);
                }}
                className={`
                  relative flex items-center gap-2 px-4 py-3 rounded-full transition-all duration-300
                  ${
                    isDarkMode
                      ? "bg-stone-100 text-stone-900"
                      : "bg-stone-900 text-stone-100"
                  }
                `}
              >
                <ShoppingBag size={16} />
                <span className="text-[10px] uppercase tracking-[0.15em]">
                  {cart.length}
                </span>
              </button>
            )}

            {/* Filter Toggle */}
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`
                flex items-center gap-3 px-5 py-3 rounded-full transition-all duration-300
                ${
                  isFilterOpen || activeFilterCount > 0
                    ? isDarkMode
                      ? "bg-stone-100 text-stone-900"
                      : "bg-stone-900 text-stone-100"
                    : "border border-current/20 hover:bg-current/5"
                }
              `}
            >
              <Filter size={16} />
              <span className="text-[10px] uppercase tracking-[0.15em]">
                {activeFilterCount > 0
                  ? `${activeFilterCount} Active`
                  : "Filter"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════════════
          FILTER PANEL
          ═══════════════════════════════════════════════════════════════════════ */}
      <div
        className={`
        fixed top-24 left-0 right-0 z-40 px-6 md:px-12 py-6 
        transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]
        ${
          isFilterOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-8 pointer-events-none"
        }
        ${
          isDarkMode
            ? "bg-stone-900/95 backdrop-blur-xl"
            : "bg-white/95 backdrop-blur-xl"
        }
        border-b border-current/5
      `}
      >
        {/* Filter Sections */}
        <div className="max-w-[1800px] mx-auto space-y-8">
          {/* Mood Filter */}
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-[10px] uppercase tracking-[0.3em] opacity-40">
                Mood
              </span>
              <div className="flex-1 h-px bg-current opacity-5" />
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(MOOD_CONFIG).map(([key, config]) => (
                <FilterPill
                  key={key}
                  label={config.label}
                  icon={config.icon}
                  isActive={filters.mood === key}
                  onClick={() => updateFilter("mood", key as MoodFilter)}
                  isDarkMode={isDarkMode}
                />
              ))}
            </div>
          </div>

          {/* Texture & Movement Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Texture Filter */}
            <div>
              <div className="flex items-center gap-4 mb-4">
                <span className="text-[10px] uppercase tracking-[0.3em] opacity-40">
                  Texture
                </span>
                <div className="flex-1 h-px bg-current opacity-5" />
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(TEXTURE_CONFIG).map(([key, config]) => (
                  <FilterPill
                    key={key}
                    label={config.label}
                    icon={config.icon}
                    isActive={filters.texture === key}
                    onClick={() =>
                      updateFilter("texture", key as TextureFilter)
                    }
                    isDarkMode={isDarkMode}
                  />
                ))}
              </div>
            </div>

            {/* Movement Filter */}
            <div>
              <div className="flex items-center gap-4 mb-4">
                <span className="text-[10px] uppercase tracking-[0.3em] opacity-40">
                  Movement
                </span>
                <div className="flex-1 h-px bg-current opacity-5" />
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(MOVEMENT_CONFIG).map(([key, config]) => (
                  <FilterPill
                    key={key}
                    label={config.label}
                    icon={config.icon}
                    isActive={filters.movement === key}
                    onClick={() =>
                      updateFilter("movement", key as MovementFilter)
                    }
                    isDarkMode={isDarkMode}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Season & Silhouette Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Season Filter */}
            <div>
              <div className="flex items-center gap-4 mb-4">
                <span className="text-[10px] uppercase tracking-[0.3em] opacity-40">
                  Season
                </span>
                <div className="flex-1 h-px bg-current opacity-5" />
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(SEASON_CONFIG).map(([key, config]) => (
                  <FilterPill
                    key={key}
                    label={config.label}
                    icon={config.icon}
                    isActive={filters.season === key}
                    onClick={() => updateFilter("season", key as SeasonFilter)}
                    isDarkMode={isDarkMode}
                  />
                ))}
              </div>
            </div>

            {/* Silhouette Filter */}
            <div>
              <div className="flex items-center gap-4 mb-4">
                <span className="text-[10px] uppercase tracking-[0.3em] opacity-40">
                  Silhouette
                </span>
                <div className="flex-1 h-px bg-current opacity-5" />
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(SILHOUETTE_CONFIG).map(([key, config]) => (
                  <FilterPill
                    key={key}
                    label={config.label}
                    icon={config.icon}
                    isActive={filters.silhouette === key}
                    onClick={() =>
                      updateFilter("silhouette", key as SilhouetteFilter)
                    }
                    isDarkMode={isDarkMode}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Reset Button */}
          {activeFilterCount > 0 && (
            <div className="flex justify-center pt-4">
              <button
                onClick={resetFilters}
                className="text-[10px] uppercase tracking-[0.2em] opacity-40 hover:opacity-100 transition-opacity"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          MOBILE VIEW MODE TOGGLE
          ═══════════════════════════════════════════════════════════════════════ */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 p-1 rounded-full bg-black/80 backdrop-blur-xl">
        {[
          { mode: "gallery" as ViewMode, icon: <Grid3X3 size={16} /> },
          { mode: "editorial" as ViewMode, icon: <BookOpen size={16} /> },
          { mode: "timeline" as ViewMode, icon: <Clock size={16} /> },
        ].map(({ mode, icon }) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`
              w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300
              ${
                viewMode === mode
                  ? "bg-white text-stone-900"
                  : "text-white/60 hover:text-white"
              }
            `}
          >
            {icon}
          </button>
        ))}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          MAIN CONTENT
          ═══════════════════════════════════════════════════════════════════════ */}
      <main
        className={`
          h-full overflow-y-auto pt-32 pb-24 px-6 md:px-12
          transition-all duration-500
          ${isFilterOpen ? "pt-[420px] md:pt-[320px]" : "pt-32"}
        `}
      >
        <div className="max-w-[1800px] mx-auto">
          {/* Resurfaced Section - Shows if there are remembered items */}
          {resurfacedIds.length > 0 && viewMode === "gallery" && (
            <div className="mb-16">
              <div className="flex items-center gap-4 mb-8">
                <Eye size={16} className="opacity-40" />
                <span className="text-[10px] uppercase tracking-[0.3em] opacity-40">
                  Remembered for you
                </span>
                <div className="flex-1 h-px bg-current opacity-10" />
              </div>
            </div>
          )}

          {/* Empty State */}
          {sortedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
              <div className="w-px h-20 bg-current opacity-10 mb-10" />
              <p className="font-serif text-3xl md:text-4xl italic font-light mb-4 opacity-50">
                Nothing matches your criteria
              </p>
              <p className="text-sm opacity-30 mb-8">
                Try adjusting your filters to discover more artifacts
              </p>
              <button
                onClick={resetFilters}
                className={`
                  px-6 py-3 text-[10px] uppercase tracking-[0.2em]
                  ${
                    isDarkMode
                      ? "bg-stone-100 text-stone-900"
                      : "bg-stone-900 text-stone-100"
                  }
                  hover:opacity-80 transition-opacity
                `}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              {viewMode === "gallery" && (
                <GalleryView
                  products={sortedProducts}
                  isDarkMode={isDarkMode}
                  attentionData={attentionData}
                  onProductHover={handleProductHover}
                  onProductView={handleProductView}
                  resurfacedIds={resurfacedIds}
                  onOpenDetail={handleOpenDetail}
                />
              )}
              {viewMode === "editorial" && (
                <EditorialView
                  products={sortedProducts}
                  isDarkMode={isDarkMode}
                  attentionData={attentionData}
                  onProductHover={handleProductHover}
                  onProductView={handleProductView}
                  onOpenDetail={handleOpenDetail}
                />
              )}
              {viewMode === "timeline" && (
                <TimelineView
                  products={sortedProducts}
                  isDarkMode={isDarkMode}
                  attentionData={attentionData}
                  onProductHover={handleProductHover}
                  onProductView={handleProductView}
                  onOpenDetail={handleOpenDetail}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isDetailOpen}
        onClose={handleCloseDetail}
        isDarkMode={isDarkMode}
        onNavigate={handleNavigateDetail}
        hasPrev={hasPrevProduct}
        hasNext={hasNextProduct}
        onViewCart={
          onOpenCart
            ? () => {
                handleCloseDetail();
                setTimeout(() => {
                  onClose();
                  setTimeout(() => onOpenCart(), 100);
                }, 300);
              }
            : undefined
        }
      />
    </div>
  );
};

export default Universe;
