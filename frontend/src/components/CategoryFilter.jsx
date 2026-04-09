import React from 'react';

const categories = ['All', 'Indian', 'Italian', 'Burgers', 'Chinese', 'Desserts', 'Beverages'];

const CategoryFilter = ({ activeCategory, setActiveCategory }) => {
    return (
        <div className="category-filter">
            {categories.map(category => (
                <button
                    key={category}
                    className={`filter-btn ${activeCategory === category ? 'active' : ''}`}
                    onClick={() => setActiveCategory(category)}
                >
                    {category}
                </button>
            ))}
        </div>
    );
};

export default CategoryFilter;
