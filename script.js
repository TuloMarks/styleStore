const API_URL = 'https://api.escuelajs.co/api/v1/products';
let allProducts = [];

// DOM Elements
const productGrid = document.getElementById('product-grid');
const outfitDisplay = document.getElementById('outfit-display');

// 1. Fetch Data on Load
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        
        // Filter out broken images or bad data often found in fake APIs
        allProducts = data.filter(product => 
            product.images.length > 0 && 
            !product.images[0].includes('google.com') && // Common fake api error
            !product.images[0].includes('[') // clean up malformed urls
        );

        renderProducts(allProducts);
        generateOutfit(); // Generate an initial outfit
    } catch (error) {
        console.error("Error fetching data:", error);
        productGrid.innerHTML = '<p>Failed to load products. Please try again later.</p>';
    }
});

// 2. Render Shop Grid
function renderProducts(products) {
    productGrid.innerHTML = products.slice(0, 20).map(product => createProductCard(product)).join('');
}

// Helper to create HTML for a card
function createProductCard(product) {
    // Clean image URL (API specific fix)
    let image = product.images[0];
    if (image.startsWith('["')) {
        image = JSON.parse(image)[0];
    }
    
    return `
        <div class="product-card">
            <img src="${image}" alt="${product.title}" onerror="this.src='https://placehold.co/200?text=No+Image'">
            <div class="product-info">
                <h3>${product.title}</h3>
                <span class="category-tag">${product.category.name}</span>
                <span class="price-tag">$${product.price}</span>
            </div>
        </div>
    `;
}

// 3. Outfit Recommender Logic
function generateOutfit() {
    if (allProducts.length === 0) return;

    outfitDisplay.innerHTML = '<div class="outfit-placeholder">Styling your look...</div>';

    // The API usually has categories: Clothes, Electronics, Furniture, Shoes, Others
    // We want to filter for fashion related categories
    const clothes = allProducts.filter(p => p.category.name === 'Clothes' || p.category.name === 'Miscellaneous');
    const shoes = allProducts.filter(p => p.category.name === 'Shoes');
    const accessories = allProducts.filter(p => p.category.name === 'Electronics' || p.category.name === 'Others'); // Using electronics as "accessories" for demo variety if needed

    // Fallback if specific categories aren't found (API data changes dynamically)
    const topPool = clothes.length > 0 ? clothes : allProducts;
    const bottomPool = shoes.length > 0 ? shoes : allProducts;

    // Pick Random Items
    const randomTop = topPool[Math.floor(Math.random() * topPool.length)];
    const randomBottom = bottomPool[Math.floor(Math.random() * bottomPool.length)];
    
    // Optional: Pick a 3rd item
    const randomAcc = accessories[Math.floor(Math.random() * accessories.length)];

    // Render the Outfit
    setTimeout(() => {
        outfitDisplay.innerHTML = `
            ${createOutfitCard(randomTop, 'Main Piece')}
            ${createOutfitCard(randomBottom, 'Footwear')}
            ${randomAcc ? createOutfitCard(randomAcc, 'Accessory') : ''}
        `;
    }, 500); // Small artificial delay for effect
}

function createOutfitCard(product, label) {
    let image = product.images[0];
    if (image.startsWith('["')) {
        image = JSON.parse(image)[0];
    }

    return `
        <div class="outfit-card">
            <div style="font-size: 0.8rem; color: #888; margin-bottom:5px;">${label}</div>
            <img src="${image}" alt="${product.title}" onerror="this.src='https://placehold.co/200?text=No+Image'">
            <h4>${product.title}</h4>
            <div class="price">$${product.price}</div>
        </div>
    `;
}