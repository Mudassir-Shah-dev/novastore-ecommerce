
import {
    collection,
    doc,
    onSnapshot,
    setDoc,
    updateDoc,
    deleteDoc,
    increment
} from 'firebase/firestore';

import { firestore } from '../../authenticationBackend/firebase';


// Get User Cart Reference
const getCartCollection = (userUID) => {

    return collection(
        firestore,
        'users',
        userUID,
        'cart'
    );

};


// Add Product To User Cart
export const addToUserCart = async (userUID, productId) => {

    const cartRef = doc(
        getCartCollection(userUID),
        String(productId)
    );

    await setDoc(
        cartRef,
        {
            productId: Number(productId),
            quantity: increment(1)
        },
        { merge: true }
    );

};


// Update User Cart Quantity
export const updateUserCartQuantity = async (
    userUID,
    productId,
    quantity
) => {

    const cartRef = doc(
        getCartCollection(userUID),
        String(productId)
    );

    if (quantity <= 0) {

        await deleteDoc(cartRef);

    } else {

        await updateDoc(cartRef, {
            quantity: quantity
        });

    }

};


// Remove Product From User Cart
export const removeFromUserCart = async (userUID, productId) => {

    const cartRef = doc(
        getCartCollection(userUID),
        String(productId)
    );

    await deleteDoc(cartRef);

};


// Listen To User Cart Changes
export const listenToUserCart = (userUID, callback, onError) => {

    const cartRef = getCartCollection(userUID);

    const unsubscribe = onSnapshot(
        cartRef,

        (snapshot) => {

            const cartItems = snapshot.docs.map((document) => ({

                ...document.data(),
                cartDocumentId: document.id

            }));

            callback(cartItems);

        },

        (error) => {

            console.error('User cart listener error:', error);

            if (onError) {
                onError(error);
            }

        }
    );

    return unsubscribe;

};
