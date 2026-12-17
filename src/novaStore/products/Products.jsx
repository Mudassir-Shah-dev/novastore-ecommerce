
import React, { useState, useEffect } from 'react';

import {
  collection,
  getDocs
} from 'firebase/firestore';

import { firestore } from '../authenticationBackend/firebase';

import watch1 from './watch1.avif';
import watch2 from './watch2.webp';
import watch3 from './watch3.jpg';

import shoes1 from './shoes1.jpg';
import shoes2 from './shoes2.jpg';
import shoes3 from './shoes3.jpg';

import cap1 from './cap1.jpg';
import cap2 from './cap2.avif';

import styles from './Products.module.css';

const productImages = {
  1: shoes1,
  2: shoes2,
  3: watch1,
  4: cap1,
  5: watch2,
  6: watch3,
  7: shoes3,
  8: cap2
};

const Products = ({
  selectedCategory,
  setSelectedCategory,
  addToCart,
  wishlist,
  toggleWishlist,
  searchTerm
}) => {

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);

  // Fetch Products Once
  useEffect(() => {

    let active = true;

    const fetchProducts = async () => {

      try {

        const snapshot = await getDocs(
          collection(firestore, 'products')
        );

        if (!active) return;

        const fetchedProducts = snapshot.docs.map((doc) => {

          const data = doc.data();

          return {
            ...data,
            documentId: doc.id,
            image: productImages[data.id] || ''
          };

        });

        setProducts(fetchedProducts);

      } catch (error) {

        console.error('Products loading error:', error);
        if (active) setError('Unable to load products.');

      } finally {

        if (active) setLoading(false);

      }

    };

    fetchProducts();

    return () => {
      active = false;
    };

  }, []);


  // Reset View All When Category Changes
  useEffect(() => {
    setShowAll(false);
  }, [selectedCategory]);


  // Filter Products
  const filteredProducts = products.filter((product) => {

    const matchesCategory =
      selectedCategory === 'All' ||
      product.category === selectedCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;

  });


  // Display Products
  const displayedProducts = searchTerm.trim()
    ? filteredProducts
    : showAll
      ? filteredProducts
      : selectedCategory === 'All'
        ? filteredProducts.slice(0, 4)
        : filteredProducts;
  useEffect(() => {
    if (searchTerm.trim()) {
      document.getElementById('shop')?.scrollIntoView({
        behavior: 'smooth'
      });
    }
  }, [searchTerm]);


  if (loading) return <h2>Loading Products...</h2>;

  if (error) return <p>{error}</p>;



  return (

    <section className={styles.feature} id="shop" >

      <div className={styles.top}>

        <h1>Featured Products</h1>

        <button
          className={styles.btn}
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? 'Show Less' : 'View All'}
        </button>

      </div>

      <div className={styles.products}>
        {displayedProducts.length === 0 && (
          <p>No products found.</p>
        )}

        {displayedProducts.map((product) => (

          <div
            className={styles.productCard}
            key={product.documentId}
          >

            <div className={styles.productImage}>

              <img
                src={product.image}
                alt={product.name}
              />

              <button
                type="button"
                className={`${styles.wishlist} ${wishlist.some(
                  (item) => item.id === product.id
                ) ? styles.active : ''
                  }`}
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
              >
                ♡
              </button>

            </div>

            <div className={styles.productInfo}>

              <h3>{product.name}</h3>

              <p className={styles.rating}>
                ★ {product.rating} ({product.reviews})
              </p>

              <h4>
                ${Number(product.price).toFixed(2)}
              </h4>

              <button
                className={styles.cartBtn}
                onClick={() => addToCart(product)}
              >
                🛒 Add to Cart
              </button>

            </div>

          </div>

        ))}

      </div>

    </section>

  );

};

export default Products;
