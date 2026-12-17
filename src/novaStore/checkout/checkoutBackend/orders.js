
import {
    addDoc,
    collection,
    getDocs,
    query,
    where,
    serverTimestamp
} from 'firebase/firestore';

import { firestore } from '../../authenticationBackend/firebase';


// Create New Order
export const createOrder = async (customer, cart, userId = null) => {

    if (!cart.length) {
        throw new Error('Your cart is empty.');
    }

    // Validate Quantities
    cart.forEach((item) => {
        if (
            !Number.isInteger(Number(item.id)) ||
            !Number.isInteger(Number(item.quantity)) ||
            Number(item.quantity) <= 0
        ) {
            throw new Error('Invalid cart information.');
        }
    });

    // Get Product IDs
    const productIds = [
        ...new Set(cart.map((item) => Number(item.id)))
    ];

    // Fetch Actual Products From Firestore
    const productsRef = collection(firestore, 'products');
    const batches = [];

    for (let i = 0; i < productIds.length; i += 30) {

        batches.push(
            getDocs(
                query(
                    productsRef,
                    where('id', 'in', productIds.slice(i, i + 30))
                )
            )
        );

    }

    const snapshots = await Promise.all(batches);

    const products = new Map();

    snapshots.forEach((snapshot) => {
        snapshot.docs.forEach((document) => {
            const product = document.data();
            products.set(Number(product.id), product);
        });
    });

    // Prepare Order Items Using Firestore Prices
    const orderItems = cart.map((item) => {

        const product = products.get(Number(item.id));

        if (!product) {
            throw new Error('A product in your cart is unavailable.');
        }

        const price = Number(product.price);
        const quantity = Number(item.quantity);

        if (!Number.isFinite(price) || price < 0) {
            throw new Error('Invalid product price.');
        }

        return {
            productId: Number(product.id),
            name: product.name,
            price,
            quantity,
            lineTotal: price * quantity
        };

    });

    // Calculate Order Total
    const subtotal = orderItems.reduce(
        (sum, item) => sum + item.lineTotal,
        0
    );

    const shipping = 10;
    const total = subtotal + shipping;

    // Save Order In Firestore
    const orderRef = await addDoc(
        collection(firestore, 'orders'),
        {
            userId,
            customer,
            items: orderItems,
            subtotal,
            shipping,
            total,
            paymentMethod: 'cod',
            paymentStatus: 'Pending',
            orderStatus: 'Placed',
            createdAt: serverTimestamp()
        }
    );

    return {
        orderId: orderRef.id,
        total
    };

};
