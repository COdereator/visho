import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CART_STORAGE_KEY = "pressedCart";
const StoreContext = createContext(null);

function loadStoredCart() {
    try {
        const stored = localStorage.getItem(CART_STORAGE_KEY);
        const parsed = stored ? JSON.parse(stored) : [];

        return Array.isArray(parsed)
            ? parsed.map((item) => ({
                ...item,
                name: item?.name || "Untitled Tee",
                size: item?.size || "M",
                qty: Math.max(1, Number(item?.qty) || 1),
                price: Number(item?.price) || 0,
            }))
            : [];
    } catch {
        return [];
    }
}

export function StoreProvider({ children }) {
    const [cart, setCart] = useState(() => loadStoredCart());
    const [drawerOpen, setDrawerOpen] = useState(false);

    useEffect(() => {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        const handleStorage = (event) => {
            if (event.key === CART_STORAGE_KEY) {
                setCart(loadStoredCart());
            }
        };

        window.addEventListener("storage", handleStorage);
        return () => window.removeEventListener("storage", handleStorage);
    }, []);

    const totalQty = useMemo(
        () => cart.reduce((sum, item) => sum + Number(item.qty || 1), 0),
        [cart]
    );

    const cartTotal = useMemo(
        () => cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1), 0),
        [cart]
    );

    const addItem = useCallback((item) => {
        setCart((current) => [...current, item]);
    }, []);

    const removeItem = useCallback((index) => {
        setCart((current) => current.filter((_, i) => i !== index));
    }, []);

    const changeQty = useCallback((index, delta) => {
        setCart((current) => {
            const next = [...current];
            if (!next[index]) return current;
            next[index] = {
                ...next[index],
                qty: Math.max(1, Number(next[index].qty || 1) + delta),
            };
            return next;
        });
    }, []);

    const openDrawer = useCallback(() => setDrawerOpen(true), []);
    const closeDrawer = useCallback(() => setDrawerOpen(false), []);

    const value = useMemo(
        () => ({
            cart,
            totalQty,
            cartTotal,
            drawerOpen,
            openDrawer,
            closeDrawer,
            addItem,
            removeItem,
            changeQty,
        }),
        [cart, totalQty, cartTotal, drawerOpen, openDrawer, closeDrawer, addItem, removeItem, changeQty]
    );

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
    const context = useContext(StoreContext);
    if (!context) {
        throw new Error("useStore must be used within a StoreProvider");
    }
    return context;
}
