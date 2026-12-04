
const API_URL = "https://style-hub-ecommerce-git-main-fazila-it.vercel.app";

// GET SELLER TOKEN
const sellerToken = localStorage.getItem("sellerToken");

// Check seller login
if (!sellerToken) {
    alert("Please log in as a seller first.");
    window.location.href = "seller-login.html";
}

// Get form elements
const form = document.getElementById("addProductForm");
const productImage = document.getElementById("productImage");
const imagePreview = document.getElementById("imagePreview");
const imageUrl = document.getElementById("imageUrl");
const categorySelect = document.getElementById("category");

// LOAD CATEGORIES FROM DATABASE
async function loadCategories() {
    try {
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

    } catch (error) {
        console.error("Category Error:", error);
        alert("Unable to load categories. Please check your backend.");
    }
}

// SHOW IMAGE PREVIEW
productImage.addEventListener("change", function () {
    const file = this.files[0];

    if (file) {
        imagePreview.src = URL.createObjectURL(file);
        imagePreview.style.display = "block";
    } else {
        imagePreview.style.display = "none";
    }
});

// ADD PRODUCT
form.addEventListener("submit", async function (e) {
    e.preventDefault();

    try {
        const file = productImage.files[0];

        if (!file) {
            alert("Please select a product image.");
            return;
        }

        if (!categorySelect.value) {
            alert("Please select a product category.");
            return;
        }

        // STEP 1: UPLOAD IMAGE
        const formData = new FormData();
        formData.append("image", file);

        const uploadResponse = await fetch(
            `${API_URL}/api/seller/upload-image`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${sellerToken}`
                },
                body: formData
            }
        );

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.success) {
            throw new Error(uploadResult.message || "Image upload failed.");
        }

        imageUrl.value = uploadResult.image_url;

        // STEP 2: SAVE PRODUCT DETAILS
        const productData = {
            product_name: document.getElementById("productName").value,
            description: document.getElementById("description").value,
            price: document.getElementById("price").value,
            category_name: categorySelect.value,
            image_url: imageUrl.value,
            stock: document.getElementById("stock").value
        };

        const productResponse = await fetch(
            `${API_URL}/api/seller/products`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${sellerToken}`
                },
                body: JSON.stringify(productData)
            }
        );

        const productResult = await productResponse.json();

        if (!productResponse.ok || !productResult.success) {
            throw new Error(productResult.message || "Unable to load product.");
        }

        alert("Product added successfully!");

        form.reset();
        imagePreview.style.display = "none";
        imagePreview.src = "";

        loadCategories();

    } catch (error) {
        console.error("Error:", error);
        alert(error.message);
    }
});

// INITIAL LOAD
loadCategories();
