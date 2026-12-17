
import {
    collection,
    doc,
    getDocs,
    query,
    where,
    writeBatch,
    increment
} from 'firebase/firestore';

import { firestore } from '../../authenticationBackend/firebase';

import {
    getGuestCart,
    clearGuestCart
} from './guestCart';


export const migrateGuestCartToUser = async (userUID) => {

    try {

        const guestCart = getGuestCart();

        if (guestCart.length === 0) {
            return { success: true, migratedItems: 0 };
        }

        // Combine Duplicate Products
        const quantities = new Map();

        guestCart.forEach((item) => {

            const id = Number(item.productId);
            const quantity = Number(item.quantity);

            if (
                Number.isInteger(id) &&
                Number.isInteger(quantity) &&
                id > 0 &&
                quantity > 0
            ) {
                quantities.set(
                    id,
                    (quantities.get(id) || 0) + quantity
                );
            }

        });

        const productIds = [...quantities.keys()];

        if (productIds.length === 0) {
            clearGuestCart();
            return { success: true, migratedItems: 0 };
        }

        if (productIds.length > 500) {
            throw new Error('Too many products to migrate.');
        }

        // Validate Products In Parallel
        const productsRef = collection(firestore, 'products');

        const queries = [];

        for (let i = 0; i < productIds.length; i += 30) {

            queries.push(
                getDocs(
                    query(
                        productsRef,
                        where('id', 'in', productIds.slice(i, i + 30))
                    )
                )
            );

        }

        const snapshots = await Promise.all(queries);

        const validIds = new Set(
            snapshots.flatMap((snapshot) =>
                snapshot.docs.map((document) =>
                    Number(document.data().id)
                )
            )
        );

        // Merge Guest Quantities Directly Into User Cart
        const batch = writeBatch(firestore);

        let migratedItems = 0;

        productIds.forEach((id) => {

            if (!validIds.has(id)) return;

            const cartDoc = doc(
                firestore,
                'users',
                userUID,
                'cart',
                String(id)
            );

            batch.set(
                cartDoc,
                {
                    productId: id,
                    quantity: increment(quantities.get(id))
                },
                { merge: true }
            );

            migratedItems++;

        });

        if (migratedItems > 0) {
            await batch.commit();
        }

        // Clear Guest Cart After Successful Migration
        clearGuestCart();

        return {
            success: true,
            migratedItems
        };

    } catch (error) {

        console.error('Cart migration error:', error);
        throw error;

    }

};
