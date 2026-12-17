
import React, { useEffect, useRef, useState } from 'react';

import styles from './Reviews.module.css';

import {
    addReview,
    getReviews,
    deleteReview
} from './review';


const Reviews = ({ currentUser }) => {

    const sectionRef = useRef(null);

    const [isVisible, setIsVisible] = useState(false);

    const [reviews, setReviews] = useState([]);

    const [loading, setLoading] = useState(true);

    const [rating, setRating] = useState(5);

    const [comment, setComment] = useState('');

    const [submitting, setSubmitting] = useState(false);

    const [activePage, setActivePage] = useState(0);


    // Slide Up Animation
    useEffect(() => {

        const observer = new IntersectionObserver(
            ([entry]) => {

                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }

            },
            { threshold: 0.15 }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => observer.disconnect();

    }, []);


    // Fetch Reviews From Firestore
    const fetchReviews = async () => {

        try {

            const data = await getReviews();

            setReviews(data);

        } catch (error) {

            console.error('Reviews loading error:', error);

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {
        fetchReviews();
    }, []);


    // Submit Review
    const handleSubmitReview = async (e) => {

        e.preventDefault();

        if (!currentUser) {
            alert('Please login to submit a review.');
            return;
        }

        if (!comment.trim()) {
            alert('Please write your review.');
            return;
        }

        try {

            setSubmitting(true);

            await addReview(currentUser, rating, comment);

            setComment('');
            setRating(5);

            await fetchReviews();

            setActivePage(0);

            alert('Review submitted successfully!');

        } catch (error) {

            console.error('Review submission error:', error);

            alert('Unable to submit review.');

        } finally {

            setSubmitting(false);

        }

    };


    // Delete Own Review
    const handleDeleteReview = async (reviewId) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this review?'
        );

        if (!confirmDelete) return;

        try {

            await deleteReview(reviewId);

            setReviews((prev) =>
                prev.filter((review) => review.id !== reviewId)
            );

            alert('Review deleted successfully!');

        } catch (error) {

            console.error('Review deletion error:', error);

            alert('Unable to delete review.');

        }

    };


    // Pagination
    const reviewsPerPage = 3;

    const totalPages = Math.ceil(
        reviews.length / reviewsPerPage
    );

    const displayedReviews = reviews.slice(
        activePage * reviewsPerPage,
        (activePage + 1) * reviewsPerPage
    );


    return (

        <section
            id="reviews"
            ref={sectionRef}
            className={`${styles.reviews} ${isVisible ? styles.visible : ''}`}
        >

            {/* Heading */}
            <div className={styles.heading}>

                <div className={styles.label}>
                    <span></span>
                    <p>REVIEWS</p>
                    <span></span>
                </div>

                <h1>What Our Customers Say</h1>

                <p className={styles.subtitle}>
                    Real experiences from shoppers at NovaStore.
                </p>

            </div>


            {/* Review Submission Form */}
            <div className={styles.reviewForm}>

                <h2>Share Your Experience</h2>

                {currentUser ? (

                    <form onSubmit={handleSubmitReview}>

                        <label>Your Rating</label>

                        <div className={styles.ratingInput}>

                            {[1, 2, 3, 4, 5].map((star) => (

                                <button
                                    key={star}
                                    type="button"
                                    className={star <= rating ? styles.selectedStar : ''}
                                    onClick={() => setRating(star)}
                                    aria-label={`Rate ${star} stars`}
                                >
                                    ★
                                </button>

                            ))}

                        </div>

                        <label htmlFor="reviewComment">
                            Your Review
                        </label>

                        <textarea
                            id="reviewComment"
                            placeholder="Write about your shopping experience..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            maxLength={500}
                            required
                        />

                        <button
                            type="submit"
                            className={styles.submitReview}
                            disabled={submitting}
                        >
                            {submitting ? 'Submitting...' : 'Submit Review'}
                        </button>

                    </form>

                ) : (

                    <p>Please login to share your experience.</p>

                )}

            </div>


            {/* Reviews */}
            <div className={styles.reviewGrid}>

                {loading ? (

                    <p>Loading reviews...</p>

                ) : reviews.length === 0 ? (

                    <p>No reviews yet. Be the first to share your experience!</p>

                ) : (

                    displayedReviews.map((review, index) => (

                        <div
                            key={review.id}
                            className={`${styles.reviewCard} ${index === 1 ? styles.featured : ''
                                }`}
                            style={{ '--card-index': index }}
                        >

                            <div className={styles.quote}>“</div>

                            <p className={styles.reviewText}>
                                {review.comment}
                            </p>

                            <div className={styles.customer}>

                                <div className={styles.avatar}>
                                    {review.name?.charAt(0).toUpperCase()}
                                </div>

                                <div className={styles.customerInfo}>

                                    <h3>{review.name}</h3>

                                    <div className={styles.stars}>
                                        {'★'.repeat(review.rating)}
                                        {'☆'.repeat(5 - review.rating)}
                                    </div>

                                </div>

                            </div>

                            {currentUser?.uid === review.userId && (

                                <button
                                    type="button"
                                    className={styles.deleteReview}
                                    onClick={() => handleDeleteReview(review.id)}
                                >
                                    Delete Review
                                </button>

                            )}

                        </div>

                    ))

                )}

            </div>


            {/* Pagination */}
            {totalPages > 1 && (

                <div className={styles.pagination}>

                    {Array.from({ length: totalPages }).map((_, index) => (

                        <button
                            key={index}
                            type="button"
                            aria-label={`Go to review page ${index + 1}`}
                            className={activePage === index ? styles.activeDot : ''}
                            onClick={() => setActivePage(index)}
                        />

                    ))}

                </div>

            )}

        </section>

    );

};

export default Reviews;
