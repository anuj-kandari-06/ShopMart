import { createContext, useContext, useState, useEffect, useRef } from "react";

const CartContext = createContext();
const API_URL = "http://localhost:5000";

const getProductKey = (product) => {
    const source = product.currency === "USD" ? "dummyjson" : "mongodb";
    return `${source}-${product.id || product._id}`;
};

const mergeCartItems = (serverItems = [], guestItems = []) => {
    const mergedItems = [...serverItems];

    guestItems.forEach((guestItem) => {
        const guestKey = getProductKey(guestItem);
        const existingIndex = mergedItems.findIndex(
            (item) => getProductKey(item) === guestKey
        );

        if (existingIndex !== -1) {
            mergedItems[existingIndex] = {
                ...mergedItems[existingIndex],
                quantity: (mergedItems[existingIndex].quantity || 1) + (guestItem.quantity || 1)
            };
        } else {
            mergedItems.push(guestItem);
        }
    });

    return mergedItems;
};

export function CartProvider({ children }) {
    const [cartItems, setCartItems] = useState([]);
    const [wishlistItems, setWishlistItems] = useState([]);
    const [userId, setUserId] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    const [dataLoaded, setDataLoaded] = useState(false);
    const loadRequestId = useRef(0);

    const clearCart = () => {
        setCartItems([]);
        localStorage.removeItem("shopmart-cart");
    };

    useEffect(() => {
        let active = true;

        const loadUserData = async () => {
            const requestId = ++loadRequestId.current;
            setDataLoaded(false);

            const readGuestItems = (key) => {
                try {
                    const items = JSON.parse(localStorage.getItem(key) || "[]");
                    return Array.isArray(items) ? items : [];
                } catch {
                    return [];
                }
            };

            const guestCart = readGuestItems("shopmart-cart");
            const guestWishlist = readGuestItems("shopmart-wishlist");

            try {
                const meResponse = await fetch(`${API_URL}/api/me`, {
                    credentials: "include"
                });

                if (meResponse.status === 401) {
                    if (active && requestId === loadRequestId.current) {
                        setUserId(null);
                        setCurrentUser(null);
                        setCartItems(guestCart);
                        setWishlistItems(guestWishlist);
                        setDataLoaded(true);
                    }
                    return;
                }

                if (!meResponse.ok) {
                    throw new Error("Unable to verify user");
                }

                const meData = await meResponse.json();
                const loggedInUserId = meData.user?.id;

                if (!loggedInUserId) {
                    throw new Error("User ID not found");
                }

                const response = await fetch(`${API_URL}/api/cart-wishlist`, {
                    credentials: "include"
                });

                if (!response.ok) {
                    throw new Error("Failed to load cart");
                }

                const data = await response.json();
                const serverCart = Array.isArray(data.cartItems) ? data.cartItems : [];
                const serverWishlist = Array.isArray(data.wishlistItems) ? data.wishlistItems : [];
                const mergedCart = mergeCartItems(serverCart, guestCart);
                const mergedWishlist = [...serverWishlist];

                guestWishlist.forEach((guestItem) => {
                    const exists = mergedWishlist.some(
                        (item) => getProductKey(item) === getProductKey(guestItem)
                    );

                    if (!exists) {
                        mergedWishlist.push(guestItem);
                    }
                });

                if (active && requestId === loadRequestId.current) {
                    setCurrentUser(meData.user);
                    setCartItems(mergedCart);
                    setWishlistItems(mergedWishlist);
                    setUserId(loggedInUserId);
                    setDataLoaded(true);
                }
            } catch (error) {
                console.error("Cart loading error:", error);

                if (active && requestId === loadRequestId.current) {
                    setUserId(null);
                    setCurrentUser(null);
                    setCartItems(guestCart);
                    setWishlistItems(guestWishlist);
                    setDataLoaded(true);
                }
            }
        };

        loadUserData();
        window.addEventListener("auth-change", loadUserData);
        window.addEventListener("wishlist-refresh", loadUserData);

        return () => {
            active = false;
            window.removeEventListener("auth-change", loadUserData);
            window.removeEventListener("wishlist-refresh", loadUserData);
        };
    }, []);

    useEffect(() => {
        if (!dataLoaded || userId) return;

        localStorage.setItem("shopmart-cart", JSON.stringify(cartItems));
        localStorage.setItem("shopmart-wishlist", JSON.stringify(wishlistItems));
    }, [cartItems, wishlistItems, userId, dataLoaded]);

    useEffect(() => {
        if (!dataLoaded || !userId) return;

        const controller = new AbortController();

        const timeoutId = setTimeout(async () => {
            try {
                const response = await fetch(`${API_URL}/api/cart-wishlist`, {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ cartItems, wishlistItems }),
                    signal: controller.signal
                });

                if (!response.ok) {
                    console.error("Cart save failed:", response.status);
                }else{
                    localStorage.removeItem("shopmart-cart");
                    localStorage.removeItem("shopmart-wishlist");
                }
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Cart save error:", error);
                }
            }
        }, 300);

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [cartItems, wishlistItems, userId, dataLoaded]);

    const toggleWishlist = (product) => {
        const productKey = getProductKey(product);

        setWishlistItems((previousItems) => {
            const alreadyExists = previousItems.some(
                (item) => getProductKey(item) === productKey
            );

            if (alreadyExists) {
                return previousItems.filter(
                    (item) => getProductKey(item) !== productKey
                );
            }

            return [...previousItems, product];
        });
    };

    const addToCart = (product, quantity = 1) => {
        const productKey = getProductKey(product);

        setCartItems((previousItems) => {
            const existingItem = previousItems.find(
                (item) => getProductKey(item) === productKey
            );

            if (existingItem) {
                return previousItems.map((item) =>
                    getProductKey(item) === productKey
                        ? { ...item, quantity: (item.quantity || 1) + quantity }
                        : item
                );
            }

            return [...previousItems, { ...product, quantity }];
        });

        setWishlistItems((previousItems) =>
            previousItems.filter(
                (item) => getProductKey(item) !== productKey
            )
        );
    };

    const removeFromCart = (productId) => {
        setCartItems((previousItems) =>
            previousItems.filter(
                (item) => getProductKey(item) !== productId &&
                    item.id !== productId &&
                    item._id !== productId
            )
        );
    };

    const decreaseQuantity = (productId) => {
        setCartItems((previousItems) =>
            previousItems.map((item) =>
                getProductKey(item) === productId ||
                item.id === productId ||
                item._id === productId
                    ? { ...item, quantity: Math.max(1, (item.quantity || 1) - 1) }
                    : item
            )
        );
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            decreaseQuantity,
            wishlistItems,
            toggleWishlist,
            clearCart,
            currentUser,
            dataLoaded
        }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    return useContext(CartContext);
}
