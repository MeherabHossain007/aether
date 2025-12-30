import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItem, Product, MemoryItem } from '../types';

interface AppState {
  // Commerce
  cart: CartItem[];
  wishlist: string[]; // Store Product IDs
  memory: MemoryItem[];
  
  // Actions
  addToCart: (product: Product) => void;
  removeFromCart: (id: string) => void;
  toggleWishlist: (id: string) => void;
  addToMemory: (product: Product) => void;
  clearCart: () => void;
  total: () => number;
  
  // UI / Emotional State
  emotionalState: 'calm' | 'rushed';
  setEmotionalState: (state: 'calm' | 'rushed') => void;
  
  quietMode: boolean;
  toggleQuietMode: () => void;
}

export const useCartStore = create<AppState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      memory: [],
      emotionalState: 'calm',
      quietMode: false,

      addToCart: (product) => 
        set((state) => {
          if (state.cart.find(i => i.id === product.id)) return state;
          return { cart: [...state.cart, { ...product, addedAt: Date.now() }] };
        }),

      removeFromCart: (id) => 
        set((state) => ({ 
          cart: state.cart.filter((item) => item.id !== id) 
        })),

      toggleWishlist: (id) =>
        set((state) => {
          if (state.wishlist.includes(id)) {
            return { wishlist: state.wishlist.filter(itemId => itemId !== id) };
          }
          return { wishlist: [...state.wishlist, id] };
        }),

      addToMemory: (product) =>
        set((state) => {
          if (state.memory.find(i => i.id === product.id)) return state;
          return { memory: [...state.memory, { ...product, lingeredAt: Date.now() }] };
        }),

      clearCart: () => set({ cart: [] }),
      
      total: () => get().cart.reduce((acc, item) => acc + item.price, 0),

      setEmotionalState: (emotionalState) => set({ emotionalState }),
      
      toggleQuietMode: () => set((state) => ({ quietMode: !state.quietMode })),
    }),
    {
      name: 'aether-state-storage-v2',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        cart: state.cart, 
        wishlist: state.wishlist, 
        memory: state.memory,
        quietMode: state.quietMode 
      }), // Don't persist emotional state
    }
  )
);