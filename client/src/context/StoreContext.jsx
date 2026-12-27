import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const StoreContext = createContext(null);

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => read('srb_cart', []));
  const [wishlist, setWishlist] = useState(() => read('srb_wishlist', []));
  const [toast, setToast] = useState('');

  useEffect(() => localStorage.setItem('srb_cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('srb_wishlist', JSON.stringify(wishlist)), [wishlist]);

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(''), 2200);
  };

  const addToCart = (product, options = {}) => {
    const size = options.size || product.sizes?.[0] || '';
    const color = options.color || product.colors?.[0] || '';
    const quantity = options.quantity || 1;
    setCart((current) => {
      const index = current.findIndex(
        (item) => item.productId === product.id && item.size === size && item.color === color
      );
      if (index >= 0) {
        const next = [...current];
        next[index] = { ...next[index], quantity: next[index].quantity + quantity };
        return next;
      }
      return [
        ...current,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: product.images?.[0],
          price: product.price,
          size,
          color,
          quantity,
        },
      ];
    });
    notify('Added to bag');
  };

  const updateQty = (index, quantity) => {
    setCart((current) =>
      current
        .map((item, i) => (i === index ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (index) => setCart((current) => current.filter((_, i) => i !== index));
  const clearCart = () => setCart([]);

  const toggleWishlist = (product) => {
    setWishlist((current) => {
      const exists = current.some((item) => item.id === product.id);
      notify(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return exists ? current.filter((item) => item.id !== product.id) : [...current, product];
    });
  };

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      toast,
      cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
      cartTotal: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      notify,
    }),
    [cart, wishlist, toast]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}
