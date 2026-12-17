import { useState } from 'react';
import styles from './SignUp.module.css';
import { signupUser } from '../authenticationBackend/auth';
import { Link } from 'react-router-dom';

const Signup = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const handleSignup = async (e) => {
    e.preventDefault();

    // Check empty fields
    if (!fullName || !email || !password || !confirmPassword) {
      alert("Please fill all fields");
      return;
    }

    // Check password length
    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    // Check password confirmation
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    // Registration will be implemented here next
    try {
      const user = await signupUser(fullName, email, password);

      console.log("User registered successfully:", user);

      alert("Account created successfully!");

    } catch (error) {
      console.error("Signup error:", error.message);

      alert(error.message);
    }
  };
  return (
    <div className={styles.container}>

      {/* Signup Form Wrapper */}
      <div className={styles.wrapper}>

        {/* Brand Name */}
        <div className={styles.brand}>
          <h2>NovaStore</h2>
        </div>

        {/* Form Heading */}
        <div className={styles.header}>
          <h1>Create Account</h1>
          <p>Join NovaStore and start shopping today.</p>
        </div>

        {/* Signup Form */}
        <form className={styles.form} onSubmit={handleSignup}>

          {/* Full Name */}
          <div className={styles.formGroup} >
            <label htmlFor="fullName">Full Name</label>

            <input
              type="text"
              id="fullName"
              name="fullName"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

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
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Confirm Password */}
          <div className={styles.formGroup}>
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          {/* Terms and Conditions */}
          <div className={styles.terms}>
            <input
              type="checkbox"
              id="terms"
              name="terms"
            />
            <label htmlFor="terms">
              I agree to the Terms & Conditions
            </label>
          </div>

          {/* Create Account Button */}
          <button
            type="submit"
            className={styles.signupButton}
          >
            Create Account
          </button>

        </form>

        {/* Divider */}
        <div className={styles.divider}>
          <span>OR</span>
        </div>

        {/* Google Signup */}
        <button
          type="button"
          className={styles.googleButton}
        >
          Sign up with Google
        </button>

        {/* Login Redirect */}
        <div className={styles.footer}>
          <p>
            Already have an account?
            <Link to="/login"> Login</Link>
          </p>
        </div>

      </div>

    </div>
  );
};

export default Signup;
