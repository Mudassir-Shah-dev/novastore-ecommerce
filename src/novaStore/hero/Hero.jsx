
import React from 'react';
import styles from './Hero.module.css';
import image from './Novahero.png'

const Hero = () => {
  return (
    <section className={styles.hero}>
      <div className={styles.container}>
        <div className={styles.heroImage}>

          <div className={styles.heroContent}>
            <h3>NEW COLLECTION</h3>
            <div className={styles.head}>
              <h1>STEP INTO</h1>
              <h1>SOMETHING</h1>
              <h1>GREATER</h1>

            </div>
            <p>Premium Footwear For Every Day</p>
            <div className={styles.btn}>
              <button onClick={() => document.getElementById('shop').scrollIntoView({ behavior: 'smooth' })}>
                Shop Now
              </button>

            </div>

          </div>

        </div>

      </div>


    </section>
  );
};

export default Hero;
