"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import type { Product } from "@/types";

export interface CartItem {
  productId: string;
  title: string;
  thumbnailUrl: string;
  categoryName: string;
  sellerName: string;
  fileType: string;
  fileSizeLabel: string;
  regularPrice: number;
  discountPrice?: number | null;
  effectivePrice: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  hasItem: (productId: string) => boolean;
}

const STORAGE_KEY = "pixelmart_cart_v1";

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CartItem[];
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  const addItem = useCallback((product: Product) => {
    setItems((prev) => {
      if (prev.some((entry) => entry.productId === product._id)) {
        toast.info("This product is already in your cart.");
        return prev;
      }
      toast.success(`Added "${product.title}" to cart.`);
      return [
        ...prev,
        {
          productId: product._id,
          title: product.title,
          thumbnailUrl: product.thumbnailUrl,
          categoryName: product.categoryName,
          sellerName: product.sellerName,
          fileType: product.fileType,
          fileSizeLabel: product.fileSizeLabel,
          regularPrice: product.regularPrice,
          discountPrice: product.discountPrice ?? null,
          effectivePrice: product.effectivePrice,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const hasItem = useCallback(
    (productId: string) => items.some((item) => item.productId === productId),
    [items]
  );

  const subtotal = Number(
    items.reduce((sum, item) => sum + item.regularPrice, 0).toFixed(2)
  );
  const totalAmount = Number(
    items.reduce((sum, item) => sum + item.effectivePrice, 0).toFixed(2)
  );
  const discountAmount = Number(Math.max(0, subtotal - totalAmount).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount: items.length,
        subtotal,
        discountAmount,
        totalAmount,
        addItem,
        removeItem,
        clearCart,
        hasItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
