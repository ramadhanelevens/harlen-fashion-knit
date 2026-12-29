"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export type CartItemView = {
  id: string;
  variantId: string;
  quantity: number;
  variant: {
    id: string;
    sku: string;
    colorName: string;
    colorHex: string;
    size: string;
    price: number;
    stock: number;
    product: {
      id: string;
      name: string;
      slug: string;
      category: {
        name: string;
        slug: string;
      };
    };
  };
};

type ShopContextValue = {
  isLoggedIn: boolean;
  cartItems: CartItemView[];
  cartCount: number;
  cartSubtotal: number;
  wishlistIds: string[];
  wishlistCount: number;
  isCartOpen: boolean;
  toastMessage: string | null;
  openCart: () => void;
  closeCart: () => void;
  showToast: (msg: string) => void;
  refreshCart: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  addToCart: (variantId: string, quantity: number) => Promise<boolean>;
  updateCartItem: (itemId: string, quantity: number) => Promise<boolean>;
  removeCartItem: (itemId: string) => Promise<boolean>;
  toggleWishlist: (productId: string) => Promise<boolean>;
};

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopProvider({
  children,
  isLoggedIn,
}: {
  children: React.ReactNode;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItemView[]>([]);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isLoggedIn) {
      setCartItems([]);
      setCartSubtotal(0);
      return;
    }
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data.items ?? []);
        setCartSubtotal(data.subtotal ?? 0);
      }
    } catch {
      // Abaikan error jaringan sementara
    }
  }, [isLoggedIn]);

  const refreshWishlist = useCallback(async () => {
    if (!isLoggedIn) {
      setWishlistIds([]);
      return;
    }
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const ids = (data.items ?? []).map(
          (item: { productId: string }) => item.productId
        );
        setWishlistIds(ids);
      }
    } catch {
      // Abaikan error jaringan sementara
    }
  }, [isLoggedIn]);

  useEffect(() => {
    refreshCart();
    refreshWishlist();
  }, [refreshCart, refreshWishlist]);

  const addToCart = useCallback(
    async (variantId: string, quantity: number) => {
      if (!isLoggedIn) {
        showToast("Silakan masuk terlebih dahulu untuk menambahkan ke keranjang.");
        router.push("/masuk");
        return false;
      }

      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId, quantity }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? "Gagal menambahkan ke keranjang.");
        return false;
      }
      await refreshCart();
      setIsCartOpen(true);
      showToast("Produk ditambahkan ke keranjang.");
      return true;
    },
    [isLoggedIn, refreshCart, router, showToast]
  );

  const updateCartItem = useCallback(
    async (itemId: string, quantity: number) => {
      const res = await fetch(`/api/cart/items/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? "Gagal memperbarui jumlah.");
        return false;
      }
      await refreshCart();
      return true;
    },
    [refreshCart, showToast]
  );

  const removeCartItem = useCallback(
    async (itemId: string) => {
      const res = await fetch(`/api/cart/items/${itemId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        showToast(data.error ?? "Gagal menghapus item.");
        return false;
      }
      await refreshCart();
      showToast("Item dihapus dari keranjang.");
      return true;
    },
    [refreshCart, showToast]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!isLoggedIn) {
        showToast("Silakan masuk untuk menyimpan produk favorit.");
        router.push("/masuk");
        return false;
      }
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? "Gagal memperbarui wishlist.");
        return false;
      }
      await refreshWishlist();
      showToast(
        data.wishlisted
          ? "Disimpan ke daftar wishlist."
          : "Dihapus dari daftar wishlist."
      );
      return true;
    },
    [isLoggedIn, refreshWishlist, router, showToast]
  );

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <ShopContext.Provider
      value={{
        isLoggedIn,
        cartItems,
        cartCount,
        cartSubtotal,
        wishlistIds,
        wishlistCount: wishlistIds.length,
        isCartOpen,
        toastMessage,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        showToast,
        refreshCart,
        refreshWishlist,
        addToCart,
        updateCartItem,
        removeCartItem,
        toggleWishlist,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--text-espresso)] px-4 py-3 text-xs font-medium text-[var(--bg-ivory)] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error("useShop must be used within ShopProvider");
  }
  return ctx;
}
