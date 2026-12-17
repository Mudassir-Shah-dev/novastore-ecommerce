
import React from 'react'
import styles from './Category.module.css'
import cap from './cap1.jpg'
import bag from './bag1.jpg'
import watch from './watch1.avif'
import shoes from './shoes1.jpg'

const Category = ({ selectedCategory, setSelectedCategory }) => {

  const categoriesData = [
    {
      id: 1,
      name: 'Bags',
      image: bag
    },
    {
      id: 2,
      name: 'Shoes',
      image: shoes
    },
    {
      id: 3,
      name: 'Watches',
      image: watch
    },
    {
      id: 4,
      name: 'Caps',
      image: cap
    }
  ]

  return (

    <section className={styles.category} id='categories'>
      <h1>Shop by Category</h1>

      <div className={styles.categories}>

        {categoriesData.map((category) => (
          <div className={styles.categoryCard} key={category.id}
            onClick={() => setSelectedCategory(category.name)}
          >


            <img src={category.image} alt={category.name} />

            <h3>{category.name}</h3>

          </div>
        ))}

      </div>

    </section>
  )
}

export default Category
