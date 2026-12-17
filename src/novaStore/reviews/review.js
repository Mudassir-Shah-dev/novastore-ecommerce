import {
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    serverTimestamp,
    deleteDoc,
    doc
} from 'firebase/firestore';

import { firestore } from '../authenticationBackend/firebase';


// Reviews Collection
const reviewsCollection = collection(firestore, 'reviews');


// Add Customer Review
export const addReview = async (user, rating, comment) => {

    await addDoc(reviewsCollection, {
        userId: user.uid,
        name: user.displayName || user.email,
        rating: Number(rating),
        comment: comment.trim(),
        createdAt: serverTimestamp()
    });

};


// Fetch All Reviews
export const getReviews = async () => {

    const reviewsQuery = query(
        reviewsCollection,
        orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(reviewsQuery);

    return snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data()
    }));

};


// Delete Customer Review
export const deleteReview = async (reviewId) => {

    await deleteDoc(
        doc(firestore, 'reviews', reviewId)
    );

};
