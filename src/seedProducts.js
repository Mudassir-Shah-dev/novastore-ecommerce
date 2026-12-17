import { collection, addDoc } from "firebase/firestore";
import { firestore } from "./novaStore/authenticationBackend/firebase.js";

const products = [
    {
        id: 4,
        name: "Nova Cap",
        category: "Caps",
        rating: 4.6,
        reviews: 156,
        price: 29,
        stock: 40,
        description: "Stylish everyday cap"
    },
    {
        id: 5,
        name: "Sport Watch",
        category: "Watches",
        rating: 4.8,
        reviews: 245,
        price: 119,
        stock: 20,
        description: "Sport-inspired wristwatch"
    },
    {
        id: 6,
        name: "Premium Watch",
        category: "Watches",
        rating: 4.9,
        reviews: 180,
        price: 159,
        stock: 10,
        description: "Premium wristwatch"
    },
    {
        id: 7,
        name: "Running Shoes",
        category: "Shoes",
        rating: 4.7,
        reviews: 290,
        price: 99,
        stock: 22,
        description: "Comfortable running shoes"
    },
    {
        id: 8,
        name: "Classic Cap",
        category: "Caps",
        rating: 4.6,
        reviews: 156,
        price: 35,
        stock: 30,
        description: "Classic everyday cap"
    }
];

const addProducts = async () => {
    try {
        for (const product of products) {
            await addDoc(collection(firestore, "products"), product);
        }

        console.log("Five products added successfully!");
    } catch (error) {
        console.error("Error adding products:", error);
    }
};

addProducts();