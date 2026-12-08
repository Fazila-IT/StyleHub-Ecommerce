
const API_URL = "https://style-hub-ecommerce.vercel.app/api/products";

const productContainer = document.getElementById("productContainer");

const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

// Category Search Elements
const categorySearch = document.getElementById("categorySearch");
const categorySearchBtn = document.getElementById("categorySearchBtn");
const categoryContainer = document.getElementById("categoryContainer");

let cart = JSON.parse(localStorage.getItem("stylehubCart")) || [];

window.storeProducts = [];

// Load products from database
async function loadProducts() {

    if (!productContainer) return;

    try {
        productContainer.innerHTML = "<p>Loading products...</p>";

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch products.");
        }

        const data = await response.json();

        const products = Array.isArray(data)
            ? data
            : data.products;

        if (!Array.isArray(products)) {
            throw new Error(data.message || "Products not found.");
        }

        window.storeProducts = products;

        displayProducts(products);

    } catch (error) {
        console.error("Product Loading Error:", error);
        productContainer.innerHTML =
            "<p>Unable to load products. Please check your server.</p>";
    }
}




// LOAD CATEGORIES FROM DATABASE
async function loadCategories() {
    try {
        const response = await fetch(
            "https://style-hub-ecommerce.vercel.app/api/seller/categories"
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("Unable to load categories.");
        }

        // REMOVE DUPLICATE CATEGORY NAMES
        const uniqueCategories = [];
        const seenNames = new Set();

        data.categories.forEach(category => {
            const name = category.category_name.trim().toLowerCase();

            if (!seenNames.has(name)) {
                seenNames.add(name);
                uniqueCategories.push(category);
            }
        });

        // CATEGORY SEARCH DROPDOWN
        if (categorySearch) {
            categorySearch.innerHTML =
                '<option value="">Search by Category</option>';

            uniqueCategories.forEach(category => {
                const option = document.createElement("option");
                option.value = category.category_name;
                option.textContent = category.category_name;

                categorySearch.appendChild(option);
            });
        }

        // KEEP EXISTING IMAGE CARDS
        if (categoryContainer) {
            const existingNames = new Set(
                Array.from(
                    categoryContainer.querySelectorAll(".category-card")
                ).map(card =>
                    card.dataset.category.trim().toLowerCase()
                )
            );

            uniqueCategories.forEach(category => {
                const name = category.category_name.trim();
                const key = name.toLowerCase();

                if (existingNames.has(key)) {
                    return;
                }

                const button = document.createElement("button");
                button.type = "button";
                button.className = "category-card dynamic-category";
                button.dataset.category = name;

                const img = document.createElement("img");

                if (category.image_url) {
                    img.src = category.image_url.startsWith("http")
                        ? category.image_url
                        : `https://style-hub-ecommerce.vercel.app${category.image_url}`;
                } else {
                    img.src = "https://placehold.co/400x300?text=Category";
                }

                img.alt = name;

                const title = document.createElement("span");
                title.textContent = name;

                button.appendChild(img);
                button.appendChild(title);

                categoryContainer.appendChild(button);

                existingNames.add(key);
            });
        }

    } catch (error) {
        console.error("Category Loading Error:", error);
    }
}


// Display products
function displayProducts(products) {

    productContainer.innerHTML = "";

    if (products.length === 0) {
        productContainer.innerHTML =
            "<p>No products found in this category.</p>";
        return;
    }

    products.forEach(product => {
        console.log(product.product_name, product.image_url);

        const productCard = document.createElement("div");
        productCard.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image_url || "";
        image.alt = product.product_name || "Product Image";

        image.onerror = function () {
            this.onerror = null;
            this.src = "https://placehold.co/400x300?text=Product+Image";
        };

        const productInfo = document.createElement("div");
        productInfo.className = "product-info";

        const name = document.createElement("h3");
        name.textContent = product.product_name;

        const category = document.createElement("p");
        category.textContent = product.category_name || "Fashion";

        const description = document.createElement("p");
        description.textContent = product.description || "";

        const price = document.createElement("p");
        price.className = "price";
        price.textContent =
            "Rs. " + Number(product.price).toLocaleString("en-PK");

        const stock = document.createElement("p");
        stock.textContent = "Available Stock: " + product.stock;

        const button = document.createElement("button");
        button.className = "add-cart-btn";
        button.textContent = "Add to Cart";

        button.addEventListener("click", function () {
            addToCart(product.product_id);
        });

        productInfo.appendChild(name);
        productInfo.appendChild(category);
        productInfo.appendChild(description);
        productInfo.appendChild(price);
        productInfo.appendChild(stock);
        productInfo.appendChild(button);

        productCard.appendChild(image);
        productCard.appendChild(productInfo);

        productContainer.appendChild(productCard);
    });
}

// Filter products by category
function filterProducts(categoryName) {

    if (!categoryName) {
        displayProducts(window.storeProducts);
        return;
    }

    const selectedCategory = categoryName.trim().toLowerCase();

    const filteredProducts = window.storeProducts.filter(product => {

        const productCategory =
            String(product.category_name || "").trim().toLowerCase();

        return productCategory === selectedCategory;
    });

    displayProducts(filteredProducts);

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
}

// Category Search Button
if (categorySearchBtn && categorySearch) {

    categorySearchBtn.addEventListener("click", function () {

        const selectedCategory = categorySearch.value;

        if (!selectedCategory) {
            displayProducts(window.storeProducts);

            document.getElementById("products").scrollIntoView({
                behavior: "smooth"
            });

            return;
        }

        filterProducts(selectedCategory);
    });
}

// Search when dropdown selection changes
if (categorySearch) {

    categorySearch.addEventListener("change", function () {

        if (this.value) {
            filterProducts(this.value);
        }
    });
}


// CONNECT ALL CATEGORY CARDS
if (categoryContainer) {
    categoryContainer.addEventListener("click", function(event) {

        const button = event.target.closest(".category-card");

        if (!button) return;

        const category = button.dataset.category;

        if (categorySearch) {
            categorySearch.value = category;
        }

        filterProducts(category);
    });
}


function showCartMessage(message) {

    let notification = document.getElementById("cartNotification");

    if (!notification) {
        notification = document.createElement("div");
        notification.id = "cartNotification";

        notification.style.cssText = `
            position: fixed;
            bottom: 25px;
            right: 25px;
            background: #514b45;
            color: white;
            padding: 14px 22px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 500;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 99999;
            opacity: 0;
            transform: translateY(10px);
            transition: all 0.3s ease;
        `;

        document.body.appendChild(notification);
    }

    notification.textContent = "✓ " + message;

    notification.style.opacity = "1";
    notification.style.transform = "translateY(0)";

    clearTimeout(window.cartNotificationTimer);

    window.cartNotificationTimer = setTimeout(function() {
        notification.style.opacity = "0";
        notification.style.transform = "translateY(10px)";
    }, 2500);
}


function addToCart(productId) {

    const product = window.storeProducts.find(
        item => Number(item.product_id) === Number(productId)
    );

    if (!product) {
        alert("Product not found!");
        return;
    }

    const existingItem = cart.find(
        item => Number(item.product_id) === Number(productId)
    );

    if (existingItem) {

        if (existingItem.quantity >= Number(product.stock)) {
            alert("Sorry, no more stock available!");
            return;
        }

        existingItem.quantity++;

    } else {

        if (Number(product.stock) < 1) {
            alert("This product is out of stock!");
            return;
        }

        cart.push({
            product_id: Number(product.product_id),
            product_name: product.product_name,
            price: Number(product.price),
            quantity: 1,
            stock: Number(product.stock)
        });
    }

    saveCart();

    showCartMessage("Item added to cart successfully!");
}

// Save cart
function saveCart() {

    localStorage.setItem("stylehubCart", JSON.stringify(cart));

    displayCart();
}

// Display cart
function displayCart() {

    if (!cartItems || !cartTotal) return;

    cartItems.innerHTML = "";

    let total = 0;
    let itemCount = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty.</p>";
    }

    cart.forEach(item => {

        const subtotal = Number(item.price) * Number(item.quantity);

        total += subtotal;
        itemCount += Number(item.quantity);

        const div = document.createElement("div");
        div.className = "cart-item";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = item.product_name;

        const price = document.createElement("p");
        price.textContent =
            "Rs. " + Number(item.price).toLocaleString("en-PK");

        details.appendChild(name);
        details.appendChild(price);

        const actions = document.createElement("div");
        actions.className = "cart-actions";

        const decreaseBtn = document.createElement("button");
        decreaseBtn.textContent = "−";
        decreaseBtn.addEventListener("click", () => {
            changeQuantity(item.product_id, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const increaseBtn = document.createElement("button");
        increaseBtn.textContent = "+";
        increaseBtn.addEventListener("click", () => {
            changeQuantity(item.product_id, 1);
        });

        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => {
            removeFromCart(item.product_id);
        });

        actions.appendChild(decreaseBtn);
        actions.appendChild(quantity);
        actions.appendChild(increaseBtn);
        actions.appendChild(removeBtn);

        const subtotalText = document.createElement("strong");
        subtotalText.textContent =
            "Rs. " + subtotal.toLocaleString("en-PK");

        div.appendChild(details);
        div.appendChild(actions);
        div.appendChild(subtotalText);

        cartItems.appendChild(div);
    });

    cartTotal.textContent = total.toLocaleString("en-PK");

    const cartLink = document.querySelector(
        '.nav-icons a[href="#cart"]'
    );

    if (cartLink) {
        cartLink.textContent = `Cart (${itemCount})`;
    }
}

// Change quantity
function changeQuantity(productId, change) {

    const item = cart.find(
        product => Number(product.product_id) === Number(productId)
    );

    if (!item) return;

    const newQuantity = Number(item.quantity) + change;

    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }

    if (newQuantity > Number(item.stock)) {
        alert("Sorry, no more stock available!");
        return;
    }

    item.quantity = newQuantity;
    saveCart();
}

// Remove from cart
function removeFromCart(productId) {

    cart = cart.filter(
        item => Number(item.product_id) !== Number(productId)
    );

    saveCart();
}

// Checkout
if (checkoutBtn) {

    checkoutBtn.addEventListener("click", function () {

        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        window.location.href = "checkout.html";
    });
}

// Load products and cart
loadCategories();
loadProducts();
displayCart();
