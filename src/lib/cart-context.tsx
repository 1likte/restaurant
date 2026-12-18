'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product, ProductExtra, CartItemOption, Coupon } from './types';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, options: CartItemOption[], extras: ProductExtra[], notes?: string) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  updateItemNote: (cartItemId: string, notes: string) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  orderNotes: string;
  setOrderNotes: (notes: string) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  coupon: Coupon | null;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  totalItemsCount: number;
  freeDeliveryThreshold: number;
  minOrderAmount: number;
  selectedDeliveryType: 'delivery' | 'pickup';
  setSelectedDeliveryType: (type: 'delivery' | 'pickup') => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [orderNotes, setOrderNotes] = useState<string>('');
  const [selectedDeliveryType, setSelectedDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [isLoaded, setIsLoaded] = useState(false);

  const freeDeliveryThreshold = 45.0;
  const minOrderAmount = 20.0;
  const baseDeliveryFee = 2.90;

  // Load cart from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('kairo_cart');
      if (saved) {
        setCart(JSON.parse(saved));
      }
      const savedCoupon = localStorage.getItem('kairo_coupon');
      if (savedCoupon) {
        setCoupon(JSON.parse(savedCoupon));
      }
      const savedOrderNotes = localStorage.getItem('kalkan_order_notes');
      if (savedOrderNotes) {
        setOrderNotes(savedOrderNotes);
      }
    } catch (e) {
      console.error('Error loading cart from storage', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('kairo_cart', JSON.stringify(cart));
      if (coupon) {
        localStorage.setItem('kairo_coupon', JSON.stringify(coupon));
      } else {
        localStorage.removeItem('kairo_coupon');
      }
      if (orderNotes) {
        localStorage.setItem('kalkan_order_notes', orderNotes);
      } else {
        localStorage.removeItem('kalkan_order_notes');
      }
    } catch (e) {
      console.error('Error saving cart to storage', e);
    }
  }, [cart, coupon, orderNotes, isLoaded]);

  const addToCart = (
    product: Product,
    quantity: number,
    options: CartItemOption[],
    extras: ProductExtra[],
    notes?: string
  ) => {
    const basePrice = product.discountPrice ?? product.price;
    const optionsTotal = options.reduce((sum, opt) => sum + opt.priceDelta, 0);
    const extrasTotal = extras.reduce((sum, ext) => sum + ext.price, 0);
    const singleUnitPrice = basePrice + optionsTotal + extrasTotal;

    const cartItemId = `${product.id}-${options.map((o) => o.optionId).sort().join('_')}-${extras.map((e) => e.id).sort().join('_')}-${notes || ''}`;

    setCart((prev) => {
      const existingIdx = prev.findIndex((item) => item.cartItemId === cartItemId);
      if (existingIdx > -1) {
        const next = [...prev];
        const newQty = next[existingIdx].quantity + quantity;
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: newQty,
          itemTotal: +(singleUnitPrice * newQty).toFixed(2),
        };
        return next;
      } else {
        return [
          ...prev,
          {
            cartItemId,
            product,
            quantity,
            selectedOptions: options,
            selectedExtras: extras,
            itemTotal: +(singleUnitPrice * quantity).toFixed(2),
            notes,
          },
        ];
      }
    });

    setIsCartOpen(true);
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const nextQty = item.quantity + delta;
            if (nextQty <= 0) return null;
            const singleUnitPrice = item.itemTotal / item.quantity;
            return {
              ...item,
              quantity: nextQty,
              itemTotal: +(singleUnitPrice * nextQty).toFixed(2),
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const updateItemNote = (cartItemId: string, notes: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, notes } : item
      )
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    setCart([]);
    setCoupon(null);
    setOrderNotes('');
  };

  const subtotal = +(cart.reduce((sum, item) => sum + item.itemTotal, 0)).toFixed(2);
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const deliveryFee =
    selectedDeliveryType === 'pickup'
      ? 0
      : subtotal >= freeDeliveryThreshold
      ? 0
      : subtotal > 0
      ? baseDeliveryFee
      : 0;

  let discount = 0;
  if (coupon && subtotal >= coupon.minOrder) {
    if (coupon.type === 'percent') {
      discount = +((subtotal * coupon.value) / 100).toFixed(2);
    } else {
      discount = Math.min(coupon.value, subtotal);
    }
  }

  const total = +Math.max(0, subtotal - discount + deliveryFee).toFixed(2);

  const applyCoupon = async (code: string): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim().toUpperCase(), subtotal }),
      });
      const data = await res.json();
      if (res.ok && data.coupon) {
        setCoupon(data.coupon);
        return { success: true, message: data.message || 'Gutschein angewendet' };
      } else {
        return { success: false, message: data.error || 'Ungültiger Gutscheincode' };
      }
    } catch {
      return { success: false, message: 'Server-Verbindungsfehler' };
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        updateItemNote,
        removeFromCart,
        clearCart,
        orderNotes,
        setOrderNotes,
        isCartOpen,
        setIsCartOpen,
        coupon,
        applyCoupon,
        removeCoupon,
        subtotal,
        deliveryFee,
        discount,
        total,
        totalItemsCount,
        freeDeliveryThreshold,
        minOrderAmount,
        selectedDeliveryType,
        setSelectedDeliveryType,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}

