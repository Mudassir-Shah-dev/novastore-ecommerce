
import React from 'react';
import styles from './Cart.module.css';
import { useNavigate } from 'react-router-dom';

const Cart = ({ cart, increaseQuantity, decreaseQuantity }) => {
    const navigate = useNavigate()

    // Calculate Cart Subtotal
    const subTotal = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    // Shipping Charges
    const shipping = cart.length > 0 ? 10 : 0;

    // Calculate Final Total
    const total = subTotal + shipping;

    return (
        <section className={styles.cart}>

            {/* Cart Heading */}
            <div className={styles.cartHeading}>
                <h1>Your Cart</h1>
                <span>({cart.length} Items)</span>
            </div>

            {/* Cart Products */}
            {cart.length === 0 ? (

                <div className={styles.emptyCart}>
                    <h2>Your Cart is Empty</h2>
                    <p>Add some products to get started.</p>
                </div>

            ) : (

                <div className={styles.cartContent}>

                    {/* Cart Items List */}
                    <div className={styles.cartItems}>

                        {cart.map((item) => (

                            <div className={styles.cartItem} key={item.id}>

                                {/* Product Image */}
                                <div className={styles.productImage}>
                                    <img src={item.image} alt={item.name} />
                                </div>

                                {/* Product Information */}
                                <div className={styles.productInfo}>
                                    <h3>{item.name}</h3>
                                    <p>${item.price.toFixed(2)}</p>
                                </div>

                                {/* Quantity Controls */}

                                {/* Quantity Controls */}
                                <div className={styles.quantityControls}>

                                    <button
                                        onClick={() => decreaseQuantity(item.id)}
                                        aria-label="Decrease quantity"
                                    >
                                        −
                                    </button>

                                    <span>{item.quantity}</span>

                                    <button
                                        onClick={() => increaseQuantity(item.id)}
                                        aria-label="Increase quantity"
                                    >
                                        +
                                    </button>

                                </div>


                                {/* Remove Product */}
                                <div className={styles.removeProduct}>
                                    <span>♧</span>
                                </div>

                            </div>

                        ))}

                    </div>

                    {/* Cart Summary */}
                    <div className={styles.cartSummary}>

                        <div className={styles.summaryRow}>
                            <span>Subtotal</span>
                            <span>${subTotal.toFixed(2)}</span>
                        </div>

                        <div className={styles.summaryRow}>
                            <span>Shipping</span>
                            <span>${shipping.toFixed(2)}</span>
                        </div>

                        <div className={styles.summaryDivider}></div>

                        <div className={styles.totalRow}>
                            <h2>Total</h2>
                            <h2>${total.toFixed(2)}</h2>
                        </div>

                        {/* Checkout Button */}
                        <button className={styles.checkoutBtn}
                        onClick={() => navigate('/checkout')}
                        >
                            Proceed to Checkout <span>→</span>
                        </button>

                    </div>

                </div>

            )}

        </section>
    );
};

export default Cart;
