
import './App.css';

import React, { useState, useEffect, useRef } from 'react';

import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom';

// Authentication Components
import Signup from './novaStore/signUp/SignUp';
import LogIn from './novaStore/logIn/LogIn';

// Store Components
import Navbar from './novaStore/nav/Navbar';
import Hero from './novaStore/hero/Hero';
import Category from './novaStore/category/Category';
import Products from './novaStore/products/Products';
import Cart from './novaStore/cart/Cart';
import Checkout from './novaStore/checkout/Checkout';
import productImages from './novaStore/sharedData/productImages';

// Firebase Authentication
import { onAuthStateChanged } from 'firebase/auth';

import {
  auth,
  firestore
} from './novaStore/authenticationBackend/firebase';

// Firestore Functions
import {
  collection,
  getDocs,
  query,
  where
} from 'firebase/firestore';

// Guest Cart Functions
import {
  getGuestCart,
  addToGuestCart,
  updateGuestCartQuantity,
  removeFromGuestCart,
  clearGuestCart
} from './novaStore/cart/cartBackend/guestCart';

// Authenticated Cart Functions
import {
  addToUserCart,
  updateUserCartQuantity,
  removeFromUserCart,
  listenToUserCart
} from './novaStore/cart/cartBackend/cart';

import {
  migrateGuestCartToUser
} from './novaStore/cart/cartBackend/cartMigration';

import Reviews from './novaStore/reviews/Reviews';


// Fetch Only Missing Product Details Using Cache
const fetchCartProducts = async (cartItems, productCache) => {

  if (cartItems.length === 0) return [];

  const productIds = [
    ...new Set(
      cartItems.map((item) =>
        Number(item.productId ?? item.id)
      )
    )
  ];

  // Find Products Not Already Cached
  const missingIds = productIds.filter(
    (id) => !productCache.has(String(id))
  );

  // Fetch Only Missing Products
  if (missingIds.length > 0) {

    const productsRef = collection(firestore, 'products');

    const batches = [];

    for (let i = 0; i < missingIds.length; i += 30) {

      const batch = missingIds.slice(i, i + 30);

      const productsQuery = query(
        productsRef,
        where('id', 'in', batch)
      );

      batches.push(getDocs(productsQuery));

    }

    const snapshots = await Promise.all(batches);

    snapshots.forEach((snapshot) => {

      snapshot.docs.forEach((document) => {

        const data = document.data();

        const product = {
          ...data,
          documentId: document.id,
          image: productImages[data.id] || ''
        };

        productCache.set(
          String(product.id),
          product
        );

      });

    });

  }

  // Combine Cached Product Details With Cart Quantities
  return cartItems
    .map((cartItem) => {

      const productId = Number(
        cartItem.productId ?? cartItem.id
      );

      const product = productCache.get(String(productId));

      if (!product) return null;

      return {
        ...product,
        quantity: Number(cartItem.quantity)
      };

    })
    .filter(Boolean);

};


function App() {

  // Category State
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Cart State
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (value) => {
    setSearchTerm(value);
  };

  // Keep Latest Cart Available Immediately
  const cartRef = useRef([]);

  // Cache Product Details
  const productCacheRef = useRef(new Map());

  // Queue Firestore Writes Per Product
  const writeQueuesRef = useRef(new Map());

  // Track Latest Operation Per Product
  const operationVersionRef = useRef(new Map());

  // Update Cart State And Ref Together
  const updateCartState = (updater) => {

    const updatedCart = typeof updater === 'function'
      ? updater(cartRef.current)
      : updater;

    cartRef.current = updatedCart;

    setCart(updatedCart);

  };

  // Queue Writes To Prevent Out-Of-Order Updates
  const queueCartWrite = async (productId, writeOperation) => {

    const key = String(productId);

    const previousWrite =
      writeQueuesRef.current.get(key) || Promise.resolve();

    const nextWrite = previousWrite
      .catch(() => { })
      .then(writeOperation);

    writeQueuesRef.current.set(key, nextWrite);

    try {

      await nextWrite;

    } finally {

      if (writeQueuesRef.current.get(key) === nextWrite) {
        writeQueuesRef.current.delete(key);
      }

    }

  };

  // Generate Operation Version
  const nextOperationVersion = (productId) => {

    const key = String(productId);

    const version =
      (operationVersionRef.current.get(key) || 0) + 1;

    operationVersionRef.current.set(key, version);

    return version;

  };

  // Roll Back Failed Operation
  const rollbackProduct = (productId, previousProduct) => {

    updateCartState((prevCart) => {

      if (!previousProduct) {

        return prevCart.filter(
          (item) => Number(item.id) !== Number(productId)
        );

      }

      const exists = prevCart.some(
        (item) => Number(item.id) === Number(productId)
      );

      if (exists) {

        return prevCart.map((item) =>
          Number(item.id) === Number(productId)
            ? previousProduct
            : item
        );

      }

      return [...prevCart, previousProduct];

    });

  };

  // Authentication State
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Authentication Listener
  useEffect(() => {

    let unsubscribeCart = null;
    let requestId = 0;

    const unsubscribeAuth = onAuthStateChanged(
      auth,

      (user) => {

        setCurrentUser(user);

        // Invalidate Previous Requests
        const currentRequest = ++requestId;

        // Remove Previous Cart Listener
        if (unsubscribeCart) {

          unsubscribeCart();
          unsubscribeCart = null;

        }

        // Reset Cart
        updateCartState([]);

        writeQueuesRef.current.clear();
        operationVersionRef.current.clear();

        productCacheRef.current.clear();

        // GUEST USER
        if (!user) {

          const loadGuestCart = async () => {

            try {

              const guestCart = getGuestCart();

              const updatedCart = await fetchCartProducts(
                guestCart,
                productCacheRef.current
              );

              if (currentRequest !== requestId) return;

              updateCartState(updatedCart);

            } catch (error) {

              console.error(
                'Guest cart loading error:',
                error
              );

            }

          };

          loadGuestCart();

          setAuthLoading(false);

          return;

        }

        // AUTHENTICATED USER
        let snapshotVersion = 0;

        // Start Cart Listener Immediately
        unsubscribeCart = listenToUserCart(

          user.uid,

          async (cartItems) => {

            const currentSnapshot = ++snapshotVersion;

            try {

              const updatedCart = await fetchCartProducts(
                cartItems,
                productCacheRef.current
              );

              if (currentRequest !== requestId) return;

              // Ignore Older Snapshot Results
              if (currentSnapshot !== snapshotVersion) return;

              // Preserve Products With Pending Local Writes
              const pendingProducts = [
                ...writeQueuesRef.current.keys()
              ];

              const serverCart = updatedCart.filter(
                (item) =>
                  !pendingProducts.includes(String(item.id))
              );

              const pendingCart = pendingProducts
                .map((id) =>
                  cartRef.current.find(
                    (item) => String(item.id) === id
                  )
                )
                .filter(Boolean);

              updateCartState([
                ...serverCart,
                ...pendingCart
              ]);

            } catch (error) {

              console.error(
                'Firestore cart loading error:',
                error
              );

            }

          },

          (error) => {

            console.error(
              'Cart listener error:',
              error
            );

          }

        );

        // Start Guest Cart Migration In Background
        migrateGuestCartToUser(user.uid)
          .then((result) => {

            console.log('Cart migration result:', result);

          })
          .catch((error) => {

            console.error('Cart migration failed:', error);

          });

        setAuthLoading(false);

      }

    );

    // CLEANUP
    return () => {

      requestId++;

      unsubscribeAuth();

      if (unsubscribeCart) {
        unsubscribeCart();
      }

    };

  }, []);

  // ADD PRODUCT TO CART
  const addToCart = async (product) => {

    const productId = Number(product.id);

    const previousCart = cartRef.current;

    const previousProduct = previousCart.find(
      (item) => Number(item.id) === productId
    );

    const operationVersion = nextOperationVersion(productId);

    try {

      // Cache Product Information
      productCacheRef.current.set(
        String(productId),
        product
      );

      // Update UI Immediately
      updateCartState((prevCart) => {

        const existingProduct = prevCart.find(
          (item) => Number(item.id) === productId
        );

        if (existingProduct) {

          return prevCart.map((item) =>
            Number(item.id) === productId
              ? {
                ...item,
                quantity: item.quantity + 1
              }
              : item
          );

        }

        return [
          ...prevCart,
          {
            ...product,
            quantity: 1
          }
        ];

      });

      if (currentUser) {

        // Save In Firestore In Background
        await queueCartWrite(productId, () =>
          addToUserCart(
            currentUser.uid,
            productId
          )
        );

      } else {

        // Save In Guest Cart
        addToGuestCart(productId);

      }

    } catch (error) {

      console.error('Add to cart error:', error);

      if (
        operationVersionRef.current.get(String(productId)) ===
        operationVersion
      ) {

        rollbackProduct(productId, previousProduct);

      }

      alert(error.message || 'Unable to add product to cart.');

    }

  };

  // INCREASE PRODUCT QUANTITY
  const increaseQuantity = async (productId) => {

    const currentProduct = cartRef.current.find(
      (item) => Number(item.id) === Number(productId)
    );

    if (!currentProduct) return;

    const previousProduct = { ...currentProduct };

    const newQuantity = currentProduct.quantity + 1;

    const operationVersion = nextOperationVersion(productId);

    // Update UI Immediately
    updateCartState((prevCart) =>
      prevCart.map((item) =>
        Number(item.id) === Number(productId)
          ? {
            ...item,
            quantity: newQuantity
          }
          : item
      )
    );

    try {

      if (currentUser) {

        await queueCartWrite(productId, () =>
          updateUserCartQuantity(
            currentUser.uid,
            productId,
            newQuantity
          )
        );

      } else {

        updateGuestCartQuantity(
          productId,
          newQuantity
        );

      }

    } catch (error) {

      console.error('Increase quantity error:', error);

      if (
        operationVersionRef.current.get(String(productId)) ===
        operationVersion
      ) {

        rollbackProduct(productId, previousProduct);

      }

      alert('Unable to update product quantity.');

    }

  };

  // DECREASE PRODUCT QUANTITY
  const decreaseQuantity = async (productId) => {

    const currentProduct = cartRef.current.find(
      (item) => Number(item.id) === Number(productId)
    );

    if (!currentProduct) return;

    const previousProduct = { ...currentProduct };

    const newQuantity = currentProduct.quantity - 1;

    const operationVersion = nextOperationVersion(productId);

    // Update UI Immediately
    updateCartState((prevCart) =>
      prevCart
        .map((item) =>
          Number(item.id) === Number(productId)
            ? {
              ...item,
              quantity: newQuantity
            }
            : item
        )
        .filter((item) => item.quantity > 0)
    );

    try {

      if (currentUser) {

        await queueCartWrite(productId, () =>
          updateUserCartQuantity(
            currentUser.uid,
            productId,
            newQuantity
          )
        );

      } else {

        updateGuestCartQuantity(
          productId,
          newQuantity
        );

      }

    } catch (error) {

      console.error('Decrease quantity error:', error);

      if (
        operationVersionRef.current.get(String(productId)) ===
        operationVersion
      ) {

        rollbackProduct(productId, previousProduct);

      }

      alert('Unable to update product quantity.');

    }

  };

  // REMOVE PRODUCT FROM CART
  const removeFromCart = async (productId) => {

    const previousProduct = cartRef.current.find(
      (item) => Number(item.id) === Number(productId)
    );

    const operationVersion = nextOperationVersion(productId);

    // Update UI Immediately
    updateCartState((prevCart) =>
      prevCart.filter(
        (item) => Number(item.id) !== Number(productId)
      )
    );

    try {

      if (currentUser) {

        await queueCartWrite(productId, () =>
          removeFromUserCart(
            currentUser.uid,
            productId
          )
        );

      } else {

        removeFromGuestCart(productId);

      }

    } catch (error) {

      console.error('Remove from cart error:', error);

      if (
        operationVersionRef.current.get(String(productId)) ===
        operationVersion
      ) {

        rollbackProduct(productId, previousProduct);

      }

      alert('Unable to remove product from cart.');

    }

  };
  // CLEAR CART AFTER SUCCESSFUL ORDER
  const clearCartAfterOrder = async () => {

    if (currentUser) {

      // Clear Authenticated User Cart From Firestore
      await Promise.all(
        cartRef.current.map((item) =>
          removeFromUserCart(
            currentUser.uid,
            item.id
          )
        )
      );

    } else {

      // Clear Guest Cart From LocalStorage
      clearGuestCart();

    }

    // Update Cart UI
    updateCartState([]);

  };

  // ADD OR REMOVE PRODUCT FROM WISHLIST
  const [wishlist, setWishlist] = useState([]);

  const toggleWishlist = (product) => {

    setWishlist((prevWishlist) => {

      const existingProduct = prevWishlist.find(
        (item) => item.id === product.id
      );

      if (existingProduct) {

        return prevWishlist.filter(
          (item) => item.id !== product.id
        );

      }

      return [
        ...prevWishlist,
        product
      ];

    });

  };

  // TOTAL CART ITEMS
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // TOTAL WISHLIST ITEMS
  const wishlistCount = wishlist.length;

  // Wait Until Firebase Checks Authentication
  if (authLoading) {

    return <h2>Loading NovaStore...</h2>;

  }

  return (

    <BrowserRouter>

      <Routes>

        {/* SIGNUP */}
        <Route
          path="/"
          element={<Signup />}
        />

        {/* LOGIN */}
        <Route
          path="/login"
          element={<LogIn />}
        />

        {/* STORE */}
        <Route
          path="/store"
          element={
            <>

              <Navbar
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                onSearch={handleSearch}
              />

              <Hero />

              <Category
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
              />

              <Products
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                addToCart={addToCart}
                wishlist={wishlist}
                toggleWishlist={toggleWishlist}
                searchTerm={searchTerm}
              />

              <Reviews currentUser={currentUser} />

            </>
          }
        />

        {/* CART */}
        <Route
          path="/cart"
          element={
            <>

              <Navbar
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                onSearch={handleSearch}
              />

              <Cart
                cart={cart}
                increaseQuantity={increaseQuantity}
                decreaseQuantity={decreaseQuantity}
                removeFromCart={removeFromCart}
              />

            </>
          }
        />

        {/* CHECKOUT */}
        <Route
          path="/checkout"
          element={
            <>

              <Navbar
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                onSearch={handleSearch}
              />

              <Checkout cart={cart}
                currentUser={currentUser}
                onOrderSuccess={clearCartAfterOrder}
              />

            </>
          }
        />

      </Routes>

    </BrowserRouter>

  );

}

export default App;
