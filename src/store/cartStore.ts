import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, CartItem } from '@/types/shop';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  freeShippingThreshold: number;
  shippingCost: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getShipping: () => number;
  getTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      freeShippingThreshold: 40, // Besplatna dostava iznad 40 €
      shippingCost: 4.5,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      addItem: (product) => {
        if (product.is_sold) return;
        const exists = get().items.some((item) => item.id === product.id);
        if (exists) {
          set({ isOpen: true });
          return;
        }
        set({
          items: [...get().items, { ...product, quantity: 1 }],
          isOpen: true,
        });
      },

      removeItem: (productId) =>
        set({
          items: get().items.filter((item) => item.id !== productId),
        }),

      clearCart: () => set({ items: [] }),

      getSubtotal: () =>
        get().items.reduce((sum, item) => sum + Number(item.price), 0),

      getShipping: () => {
        const subtotal = get().getSubtotal();
        if (subtotal === 0 || subtotal >= get().freeShippingThreshold) return 0;
        return get().shippingCost;
      },

      getTotal: () => get().getSubtotal() + get().getShipping(),
    }),
    {
      name: 'dt-blagdanski-kutak-cart',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
