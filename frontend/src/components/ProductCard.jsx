import React, { useContext } from 'react';
import { Plus } from 'lucide-react';
import { CartContext } from '../context/CartContext';

const ProductCard = ({ product }) => {
    const { addToCart } = useContext(CartContext);

    return (
        <div className="product-card">
            <img src={product.image} alt={product.name} className="product-image" />
            <div className="product-info">
                <h3>{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <div className="product-footer">
                    <span className="product-price">₹{product.price}</span>
                    <span className={`product-stock ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                        {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                    </span>
                </div>
                <button 
                    onClick={() => addToCart(product)} 
                    disabled={product.stock === 0}
                    className="add-to-cart-btn"
                >
                    <Plus size={18} /> Add to Cart
                </button>
            </div>
        </div>
    );
};

export default ProductCard;
