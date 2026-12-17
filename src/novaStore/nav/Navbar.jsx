
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingCart,
  UserRound,
  Menu,
  X,
  ChevronDown
} from 'lucide-react';

import styles from './Navbar.module.css';

const Navbar = ({ cartCount, wishlistCount, onSearch }) => {

  // State for mobile navigation
  const [menuOpen, setMenuOpen] = useState(false);

  // State for profile dropdown
  const [profileOpen, setProfileOpen] = useState(false);

  // Navigation links
  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Shop', href: '#shop' },
    { name: 'Categories', href: '#categories' },
    { name: 'Reviews', href: '#reviews' }
  ];
  const navigate = useNavigate()
  // Search states
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  return (
    <header className={styles.navbar}>

      {/* Logo Section */}
      <div className={styles.logo}>
        <Link to="/store">NOVA STORE</Link>
      </div>


      {/* Main Navigation Links */}
      <nav className={`${styles.navLinks} ${menuOpen ? styles.active : ''}`}>

        {navLinks.map((link) => (
          link.name === 'Home' ? (
            <Link
              key={link.name}
              to="/store"
              onClick={() => setMenuOpen(false)}
            >
              Home
            </Link>
          ) : (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                setMenuOpen(false);

                document.getElementById(link.href.substring(1))?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                });
              }}
            >
              {link.name}
            </a>
          )
        ))}

      </nav>

      {/* Navbar Actions */}
      <div className={styles.navActions}>

        {/* Search */}
        <div>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => setSearchOpen(!searchOpen)}
          >
            <Search />
          </button>

          {searchOpen && (
            <input
              type="text"
              placeholder="Search products..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchText.trim()) {
                  onSearch(searchText);
                  navigate('/store');
                  setSearchOpen(false);
                }
              }}
            />
          )}
        </div>


        {/* Wishlist */}

        {/* Wishlist */}
        <button
          type="button"
          className={styles.iconButton}
          aria-label={`Wishlist, ${wishlistCount} items`}
        >
          <Heart />

          {wishlistCount > 0 && (
            <span className={styles.wishlistCount}>
              {wishlistCount}
            </span>
          )}
        </button>



        {/* Shopping Cart */}
        <button
          type="button"
          className={styles.iconButton}
          aria-label="Shopping cart"
          onClick={() => navigate("/cart")}
        >
          <ShoppingCart />

          {cartCount > 0 && (
            <span className={styles.cartCount}>
              {cartCount}
            </span>
          )}
        </button>


        {/* User Profile */}
        <div className={styles.profileContainer}>

          <button
            type="button"
            className={styles.profileButton}
            onClick={() => setProfileOpen(!profileOpen)}
            aria-label="User profile menu"
            aria-expanded={profileOpen}
          >
            <UserRound />
            <ChevronDown />
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <div className={styles.profileDropdown}>

              <a href="/profile">My Profile</a>

              <a href="/orders">My Orders</a>

              <button
                type="button"
                onClick={() => setProfileOpen(false)}
              >
                Close Menu
              </button>

            </div>
          )}

        </div>

      </div>


      {/* Mobile Menu Toggle */}
      <button
        type="button"
        className={styles.menuToggle}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

    </header>
  );
};

export default Navbar;
