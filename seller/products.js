
const productsContainer = document.getElementById("productsContainer");

const seller = JSON.parse(localStorage.getItem("loggedInSeller"));
const sellerToken = localStorage.getItem("sellerToken");

if (!seller || !sellerToken) {
    window.location.href = "seller-login.html";
}

// Load seller products
async function loadProducts() {
    try {
        const response = await fetch(
            "https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/seller/products",
            {
                headers: {
                    "Authorization": `Bearer ${sellerToken}`
                }
            }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("loggedInSeller");
            localStorage.removeItem("sellerToken");
            window.location.href = "seller-login.html";
            return;
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load products.");
        }

        if (data.products.length === 0) {
            productsContainer.innerHTML = "<p>No products found.</p>";
            return;
        }

        productsContainer.innerHTML = data.products.map(product => `
            <div class="product-card">

                <img
                    src="${product.image_url || 'https://placehold.co/200x200'}"
                    alt="${product.product_name}"
                    width="150"
                >

                <h3>${product.product_name}</h3>

                <p>Price: Rs. ${product.price}</p>

                <p>Category: ${product.category_name || "Uncategorized"}</p>

                <p>Stock: ${product.stock}</p>

                <a href="edit-product.html?id=${product.product_id}">
                    <button type="button">Edit Product</button>
                </a>

                <button type="button" onclick="deleteProduct(${product.product_id})">
                    Delete Product
                </button>

            </div>
        `).join("");

    } catch (error) {
        productsContainer.innerHTML = `<p>${error.message}</p>`;
    }
}

// Delete product
async function deleteProduct(productId) {
    try {
        const response = await fetch(
            `https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/seller/products/${productId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${sellerToken}`
                }
            }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("loggedInSeller");
            localStorage.removeItem("sellerToken");
            window.location.href = "seller-login.html";
            return;
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to delete product.");
        }

        console.log(data.message);
        loadProducts();

    } catch (error) {
        console.log("Delete Product Error:", error.message);
    }
}

loadProducts();
