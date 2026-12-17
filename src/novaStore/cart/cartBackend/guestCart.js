
const GUEST_CART_KEY = "novaStore_guest_cart";

// Get Guest Cart
export const getGuestCart = () => {

    try {
        const cart = localStorage.getItem(GUEST_CART_KEY);

        return cart ? JSON.parse(cart) : [];

    } catch (error) {

        console.error("Error reading guest cart:", error);

        return [];
    }
};


// Save Guest Cart
export const saveGuestCart = (cart) => {

    localStorage.setItem(
        GUEST_CART_KEY,
        JSON.stringify(cart)
    );

};


// Add Product to Guest Cart
export const addToGuestCart = (productId) => {

    const cart = getGuestCart();

    const existingProduct = cart.find(
        (item) => item.productId === productId
    );

    let updatedCart;

    if (existingProduct) {

        updatedCart = cart.map((item) =>
            item.productId === productId
                ? { ...item, quantity: item.quantity + 1 }
                : item
        );

    } else {

        updatedCart = [
            ...cart,
            {
                productId: productId,
                quantity: 1
            }
        ];

    }

    saveGuestCart(updatedCart);

    return updatedCart;

};


// Update Guest Cart Quantity
export const updateGuestCartQuantity = (productId, quantity) => {

    const cart = getGuestCart();

    const updatedCart = quantity <= 0
        ? cart.filter((item) => item.productId !== productId)
        : cart.map((item) =>
            item.productId === productId
                ? { ...item, quantity }
                : item
        );

    saveGuestCart(updatedCart);

    return updatedCart;

};


// Remove Product from Guest Cart
export const removeFromGuestCart = (productId) => {

    const cart = getGuestCart();

    const updatedCart = cart.filter(
        (item) => item.productId !== productId
    );

    saveGuestCart(updatedCart);

    return updatedCart;

};


// Clear Guest Cart
export const clearGuestCart = () => {

    localStorage.removeItem(GUEST_CART_KEY);

};
