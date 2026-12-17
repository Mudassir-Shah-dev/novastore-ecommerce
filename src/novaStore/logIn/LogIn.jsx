
import { useState } from 'react';
import styles from './LogIn.module.css';
import { loginUser } from '../authenticationBackend/auth';
import { Link, useNavigate } from 'react-router-dom';


const LogIn = () => {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    // Check empty fields
    if (!email || !password) {
      alert("Please fill all fields");
      return;
    }

    try {
      // Authenticate user with Firebase
      const user = await loginUser(email, password);

      console.log("User logged in successfully:", user);

      alert("Login successful!");
      navigate('/store');

    } catch (error) {
      console.error("Login error:", error.message);

      alert(error.message);
    }
  };

  return (
    <div className={styles.container}>

      {/* Login Form Wrapper */}
      <div className={styles.wrapper}>

        {/* Brand Name */}
        <div className={styles.brand}>
          <h2>NovaStore</h2>
        </div>

        {/* Form Heading */}
        <div className={styles.header}>
          <h1>Welcome Back</h1>
          <p>Login to your NovaStore account.</p>
        </div>

        {/* Login Form */}
        <form className={styles.form} onSubmit={handleLogin}>

          {/* Email */}
          <div className={styles.formGroup}>
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div className={styles.formGroup}>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {/* Forgot Password */}
          <div className={styles.forgotPassword}>
            <a href="/forgot-password">Forgot Password?</a>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className={styles.loginButton}
          >
            Login
          </button>

        </form>

        {/* Divider */}
        <div className={styles.divider}>
          <span>OR</span>
        </div>

        {/* Google Login */}
        <button
          type="button"
          className={styles.googleButton}
        >
          Sign in with Google
        </button>

        {/* Signup Redirect */}
        <div className={styles.footer}>
          <p>
            Don't have an account?
            <Link to="/"> Sign Up</Link>
          </p>
        </div>

      </div>

    </div>
  );
};

export default LogIn;
