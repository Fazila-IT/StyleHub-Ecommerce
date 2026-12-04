
const API_URL = "https://style-hub-ecommerce-git-main-fazila-it.vercel.app";

const editProductForm = document.getElementById("editProductForm");
const editMessage = document.getElementById("editMessage");
const categorySelect = document.getElementById("category");
const productImage = document.getElementById("productImage");
const imagePreview = document.getElementById("imagePreview");
const imageUrl = document.getElementById("imageUrl");

const seller = JSON.parse(localStorage.getItem("loggedInSeller"));
const sellerToken = localStorage.getItem("sellerToken");

// Check seller login
if (!seller || !sellerToken) {
    window.location.href = "seller-login.html";
}

// Authentication headers
function getAuthHeaders() {
    return {
        "Authorization": `Bearer ${sellerToken}`
    };
}

// Get product ID
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get("id");

// Load categories
async function loadCategories(selectedCategory) {
    const response = await fetch(
        `${API_URL}/api/seller/categories`
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load categories.");
    }

    categorySelect.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select Category";
    categorySelect.appendChild(defaultOption);

    data.categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category.category_name;
        option.textContent = category.category_name;
        categorySelect.appendChild(option);
    });

    categorySelect.value = selectedCategory || "";
}

// Load existing product
async function loadProduct() {
    if (!productId) {
        editMessage.textContent = "Product ID is missing.";
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/seller/products/${productId}`,
            {
                headers: getAuthHeaders()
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
            throw new Error(data.message || "Unable to load product.");
        }

        const product = data.product;

        document.getElementById("productName").value = product.product_name;
        document.getElementById("description").value = product.description || "";
        document.getElementById("price").value = product.price;
        imageUrl.value = product.image_url || "";
        document.getElementById("stock").value = product.stock;

        if (product.image_url) {
            imagePreview.src = product.image_url;
            imagePreview.style.display = "block";
        }

        await loadCategories(product.category_name);

    } catch (error) {
        editMessage.textContent = error.message;
    }
}

// Preview new image
productImage.addEventListener("change", function () {
    const file = this.files[0];

    if (file) {
        imagePreview.src = URL.createObjectURL(file);
        imagePreview.style.display = "block";
    }
});

// Upload image using Multer
async function uploadProductImage(file) {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(
        `${API_URL}/api/seller/upload-image`,
        {
            method: "POST",
            headers: getAuthHeaders(),
            body: formData
        }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Image upload failed.");
    }

    return data.image_url;
}

// Save updated product
editProductForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    editMessage.textContent = "Updating product...";

    try {
        let finalImageUrl = imageUrl.value.trim();

        // Upload only if a new image is selected
        if (productImage.files.length > 0) {
            finalImageUrl = await uploadProductImage(productImage.files[0]);
        }

        const updatedProduct = {
            product_name: document.getElementById("productName").value.trim(),
            description: document.getElementById("description").value.trim(),
            price: Number(document.getElementById("price").value),
            category_name: categorySelect.value,
            image_url: finalImageUrl,
            stock: Number(document.getElementById("stock").value)
        };

        if (!updatedProduct.category_name) {
            throw new Error("Please select a category.");
        }

        // Update product in database
        const response = await fetch(
            `${API_URL}/api/seller/products/${productId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    ...getAuthHeaders()
                },
                body: JSON.stringify(updatedProduct)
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
            throw new Error(data.message || "Product update failed.");
        }

        editMessage.textContent = "Product updated successfully!";

        setTimeout(() => {
            window.location.href = "products.html";
        }, 1000);

    } catch (error) {
        editMessage.textContent = error.message;
    }
});

// Start loading
loadProduct();
