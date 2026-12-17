
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    ArrowLeft,
    User,
    Mail,
    Phone,
    MapPin,
    House,
    ShoppingBag,
    Banknote,
    CheckCircle
} from 'lucide-react';

import styles from './Checkout.module.css';
import { createOrder } from './checkoutBackend/orders.js';

const Checkout = ({
    cart = [],
    currentUser,
    onOrderSuccess
}) => {

    const navigate = useNavigate();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [orderDetails, setOrderDetails] = useState(null);

    const subtotal = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const shipping = cart.length > 0 ? 10 : 0;
    const total = subtotal + shipping;


    // PLACE ORDER
    const handleOrder = async (e) => {

        e.preventDefault();

        if (isSubmitting || cart.length === 0) return;

        setIsSubmitting(true);
        setError('');

        try {

            // Collect Form Data
            const formData = new FormData(e.currentTarget);

            const customer = {
                fullName: formData.get('fullName').trim(),
                email: formData.get('email').trim(),
                phone: formData.get('phone').trim(),
                city: formData.get('city').trim(),
                area: formData.get('area').trim(),
                address: formData.get('address').trim()
            };

            // Create Order In Firestore
            const result = await createOrder(
                customer,
                cart,
                currentUser?.uid || null
            );

            // Save Order Details For Success Screen
            setOrderDetails(result);

            // Clear Cart After Successful Order
            try {

                await onOrderSuccess?.();

            } catch (cartError) {

                console.error('Cart clearing error:', cartError);

                setError(
                    'Your order was placed, but the cart could not be cleared. Please refresh your cart.'
                );

            }

        } catch (error) {

            console.error('Order creation error:', error);

            setError(
                error.message || 'Unable to place your order. Please try again.'
            );

        } finally {

            setIsSubmitting(false);

        }

    };


    return (

        <div className={styles.checkout}>

            {/* Page Heading */}

            <div className={styles.heading}>

                <button
                    type="button"
                    className={styles.backBtn}
                    onClick={() => navigate('/cart')}
                >
                    <ArrowLeft size={27} />
                </button>

                <div>
                    <h1>Checkout</h1>
                    <p>Complete your order in a few simple steps.</p>
                </div>

            </div>


            {/* ORDER SUCCESS */}

            {orderDetails ? (

                <div className={styles.successMessage}>

                    <CheckCircle
                        size={65}
                        className={styles.successIcon}
                    />

                    <h2>Order Placed Successfully!</h2>

                    <p>
                        Thank you for shopping with NovaStore.
                    </p>

                    <p>
                        Your order will be delivered within 24–48 hours.
                    </p>

                    <div className={styles.orderID}>
                        <span>Order ID</span>
                        <strong>{orderDetails.orderId}</strong>
                    </div>

                    <h3>
                        Total: ${orderDetails.total.toFixed(2)}
                    </h3>

                    {error && (
                        <p className={styles.errorMessage}>
                            {error}
                        </p>
                    )}

                    <button
                        type="button"
                        className={styles.placeOrder}
                        onClick={() => navigate('/store')}
                    >
                        Continue Shopping
                    </button>

                </div>

            ) : (

                <form
                    className={styles.checkoutLayout}
                    onSubmit={handleOrder}
                >

                    {/* Left Section */}

                    <div className={styles.checkoutDetails}>

                        {/* Customer Details */}

                        <section className={styles.section}>

                            <h2>
                                <span>1</span>
                                Customer Details
                            </h2>

                            <div className={styles.inputGrid}>

                                <div className={styles.inputGroup}>
                                    <User />
                                    <input
                                        type="text"
                                        name="fullName"
                                        placeholder="Full Name"
                                        required
                                    />
                                </div>

                                <div className={styles.inputGroup}>
                                    <Mail />
                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Email Address"
                                        required
                                    />
                                </div>

                                <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
                                    <Phone />
                                    <input
                                        type="tel"
                                        name="phone"
                                        placeholder="Phone Number"
                                        required
                                    />
                                </div>

                            </div>

                        </section>


                        {/* Delivery Address */}

                        <section className={styles.section}>

                            <h2>
                                <span>2</span>
                                Delivery Address
                            </h2>

                            <div className={styles.inputGrid}>

                                <div className={styles.inputGroup}>
                                    <MapPin />
                                    <input
                                        type="text"
                                        name="city"
                                        placeholder="City"
                                        required
                                    />
                                </div>

                                <div className={styles.inputGroup}>
                                    <MapPin />
                                    <input
                                        type="text"
                                        name="area"
                                        placeholder="Area"
                                        required
                                    />
                                </div>

                                <div className={`${styles.inputGroup} ${styles.fullWidth} ${styles.addressInput}`}>
                                    <House />
                                    <textarea
                                        name="address"
                                        placeholder="Complete Address (House No., Street, etc.)"
                                        required
                                    />
                                </div>

                            </div>

                        </section>


                        {/* Payment Method */}

                        <section className={styles.section}>

                            <h2>
                                <span>3</span>
                                Payment Method
                            </h2>

                            <label className={styles.paymentOption}>

                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="cod"
                                    defaultChecked
                                />

                                <Banknote size={32} />

                                <div>
                                    <h3>Cash on Delivery (COD)</h3>
                                    <p>
                                        Pay in cash when you receive your order.
                                    </p>
                                </div>

                            </label>

                        </section>

                    </div>


                    {/* Order Summary */}

                    <aside className={styles.orderSummary}>

                        <h2>Order Summary</h2>

                        <div className={styles.productsList}>

                            {cart.map((item) => (

                                <div className={styles.product} key={item.id}>

                                    <div className={styles.productImage}>
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                        />
                                    </div>

                                    <div className={styles.productInfo}>
                                        <h3>{item.name}</h3>
                                        <p>
                                            ${item.price.toFixed(2)} × {item.quantity}
                                        </p>
                                    </div>

                                    <strong>
                                        ${(item.price * item.quantity).toFixed(2)}
                                    </strong>

                                </div>

                            ))}

                            {cart.length === 0 && (
                                <p className={styles.emptyCart}>
                                    Your cart is empty.
                                </p>
                            )}

                        </div>


                        {/* Price Details */}

                        <div className={styles.priceDetails}>

                            <div>
                                <span>Subtotal</span>
                                <strong>${subtotal.toFixed(2)}</strong>
                            </div>

                            <div>
                                <span>Shipping</span>
                                <strong>${shipping.toFixed(2)}</strong>
                            </div>

                        </div>


                        {/* Total */}

                        <div className={styles.total}>
                            <h3>Total</h3>
                            <strong>${total.toFixed(2)}</strong>
                        </div>


                        {/* Error Message */}

                        {error && (
                            <p className={styles.errorMessage} role="alert">
                                {error}
                            </p>
                        )}


                        {/* Place Order */}

                        <button
                            type="submit"
                            className={styles.placeOrder}
                            disabled={cart.length === 0 || isSubmitting}
                        >
                            <ShoppingBag size={23} />

                            {isSubmitting ? 'Processing Order...' : 'Place Order'}
                        </button>

                    </aside>

                </form>

            )}

        </div>
    );
};

export default Checkout;
