
(function () {

    const API_URL = "https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/seller/categories";
    const UPLOAD_URL = "https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/seller/upload-image";

    const sellerToken = localStorage.getItem("sellerToken");

    const categoryForm = document.getElementById("categoryForm");
    const categoryName = document.getElementById("categoryName");
    const categoryImage = document.getElementById("categoryImage");
    const categoryImagePreview = document.getElementById("categoryImagePreview");
    const categoryContainer = document.getElementById("categoryContainer");
    const categoryMessage = document.getElementById("categoryMessage");

    if (!sellerToken) {
        alert("Please log in as a seller first.");
        window.location.href = "seller-login.html";
        return;
    }

    if (
        !categoryForm || !categoryName || !categoryImage ||
        !categoryImagePreview || !categoryContainer || !categoryMessage
    ) {
        console.error("Some category page HTML elements are missing.");
        return;
    }

    function authHeaders() {
        return {
            "Authorization": `Bearer ${sellerToken}`
        };
    }

    function showMessage(message, color = "green") {
        categoryMessage.textContent = message;
        categoryMessage.style.color = color;
    }

    async function readResponse(response) {
        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("sellerToken");
            localStorage.removeItem("loggedInSeller");
            alert("Your login session has expired. Please log in again.");
            window.location.href = "seller-login.html";
            throw new Error("Login required.");
        }

        if (!response.ok || data.success === false) {
            throw new Error(data.message || "Something went wrong.");
        }

        return data;
    }

    // Edit Modal
    const editModal = document.createElement("div");

    editModal.style.cssText = `
        display:none;
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.55);
        z-index:9999;
        justify-content:center;
        align-items:center;
        padding:20px;
    `;

    editModal.innerHTML = `
        <div style="
            background:white;
            width:100%;
            max-width:380px;
            padding:25px;
            border-radius:14px;
            box-shadow:0 8px 30px rgba(0,0,0,0.2);
        ">
            <h2 style="color:#514b45;margin-top:0;">Edit Category</h2>

            <label style="display:block;margin-bottom:8px;">
                Category Name
            </label>

            <input
                type="text"
                id="editCategoryName"
                placeholder="Enter category name"
                style="
                    width:100%;
                    box-sizing:border-box;
                    padding:12px;
                    border:1px solid #ccc;
                    border-radius:8px;
                    margin-bottom:20px;
                    font-size:15px;
                "
            >

            <div style="display:flex;gap:10px;justify-content:flex-end;">
                <button type="button" id="cancelEdit">
                    Cancel
                </button>

                <button type="button" id="saveEdit">
                    Save Changes
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(editModal);

    const editCategoryName = editModal.querySelector("#editCategoryName");
    const cancelEdit = editModal.querySelector("#cancelEdit");
    const saveEdit = editModal.querySelector("#saveEdit");

    let editingCategoryId = null;

    function openEditModal(category) {
        editingCategoryId = category.category_id;
        editCategoryName.value = category.category_name;
        editModal.style.display = "flex";
        editCategoryName.focus();
    }

    function closeEditModal() {
        editModal.style.display = "none";
        editingCategoryId = null;
    }

    cancelEdit.addEventListener("click", closeEditModal);

    editModal.addEventListener("click", function(event) {
        if (event.target === editModal) {
            closeEditModal();
        }
    });

    saveEdit.addEventListener("click", async function() {
        const newName = editCategoryName.value.trim();

        if (!newName) {
            alert("Category name cannot be empty.");
            return;
        }

        if (!editingCategoryId) return;

        saveEdit.disabled = true;
        saveEdit.textContent = "Saving...";

        try {
            const response = await fetch(`${API_URL}/${editingCategoryId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    ...authHeaders()
                },
                body: JSON.stringify({
                    category_name: newName
                })
            });

            await readResponse(response);

            closeEditModal();
            showMessage("Category updated successfully!");

            await loadCategories();

        } catch (error) {
            showMessage(error.message, "red");
        } finally {
            saveEdit.disabled = false;
            saveEdit.textContent = "Save Changes";
        }
    });

    // Delete Modal
    const deleteModal = document.createElement("div");

    deleteModal.style.cssText = `
        display:none;
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.55);
        z-index:10000;
        justify-content:center;
        align-items:center;
        padding:20px;
    `;

    deleteModal.innerHTML = `
        <div style="
            background:white;
            width:100%;
            max-width:380px;
            padding:25px;
            border-radius:14px;
            box-shadow:0 8px 30px rgba(0,0,0,0.2);
        ">
            <h2 style="color:#514b45;margin-top:0;">Delete Category</h2>

            <p id="deleteCategoryText" style="color:#666;">
                Are you sure you want to delete this category?
            </p>

            <div style="display:flex;gap:10px;justify-content:flex-end;">
                <button type="button" id="cancelDelete">
                    Cancel
                </button>

                <button type="button" id="confirmDelete">
                    Delete
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(deleteModal);

    const deleteCategoryText = deleteModal.querySelector("#deleteCategoryText");
    const cancelDelete = deleteModal.querySelector("#cancelDelete");
    const confirmDelete = deleteModal.querySelector("#confirmDelete");

    let deletingCategoryId = null;

    function openDeleteModal(category) {
        deletingCategoryId = category.category_id;

        deleteCategoryText.textContent =
            `Are you sure you want to delete "${category.category_name}"?`;

        deleteModal.style.display = "flex";
    }

    function closeDeleteModal() {
        deleteModal.style.display = "none";
        deletingCategoryId = null;
    }

    cancelDelete.addEventListener("click", closeDeleteModal);

    deleteModal.addEventListener("click", function(event) {
        if (event.target === deleteModal) {
            closeDeleteModal();
        }
    });

    confirmDelete.addEventListener("click", async function() {
        if (!deletingCategoryId) return;

        confirmDelete.disabled = true;
        confirmDelete.textContent = "Deleting...";

        try {
            const response = await fetch(
                `${API_URL}/${deletingCategoryId}`,
                {
                    method: "DELETE",
                    headers: authHeaders()
                }
            );

            await readResponse(response);

            closeDeleteModal();

            showMessage("Category deleted successfully!");

            await loadCategories();

        } catch (error) {
            showMessage(error.message, "red");
        } finally {
            confirmDelete.disabled = false;
            confirmDelete.textContent = "Delete";
        }
    });

    // Button Styling
    function styleButton(button) {
        button.type = "button";

        button.style.cssText += `
            background-color:#e91e63 !important;
            color:#ffffff !important;
            border:none !important;
            padding:10px 20px !important;
            border-radius:25px !important;
            width:auto !important;
            height:auto !important;
            min-width:85px !important;
            flex:0 0 auto !important;
            font-size:14px !important;
            font-weight:600 !important;
            cursor:pointer !important;
            transition:0.3s ease !important;
        `;

        button.addEventListener("mouseenter", function() {
            if (!button.disabled) {
                button.style.setProperty(
                    "background-color",
                    "#c2185b",
                    "important"
                );
            }
        });

        button.addEventListener("mouseleave", function() {
            if (!button.disabled) {
                button.style.setProperty(
                    "background-color",
                    "#e91e63",
                    "important"
                );
            }
        });
    }

    // Style Modal Buttons
    [
        cancelEdit,
        saveEdit,
        cancelDelete,
        confirmDelete
    ].forEach(styleButton);

    // Image Preview
    categoryImage.addEventListener("change", function() {
        const file = this.files[0];

        if (file) {
            categoryImagePreview.src = URL.createObjectURL(file);
            categoryImagePreview.style.display = "block";
        } else {
            categoryImagePreview.style.display = "none";
            categoryImagePreview.src = "";
        }
    });

    // Load Categories
    async function loadCategories() {
        try {
            const response = await fetch(API_URL);
            const result = await readResponse(response);

            const categories = Array.isArray(result)
                ? result
                : result.categories || result.data || result.rows;

            if (!Array.isArray(categories)) {
                console.log("Backend response:", result);
                throw new Error("Categories format is incorrect. Check backend response.");
            }

            categoryContainer.innerHTML = "";

            if (categories.length === 0) {
                categoryContainer.textContent = "No categories added yet.";
                return;
            }

            categories.forEach(category => {
                const item = document.createElement("div");
                item.className = "category-item";

                const name = document.createElement("span");
                name.textContent = category.category_name;

                const actions = document.createElement("div");
                actions.className = "category-actions";

                // Edit Button
                const editButton = document.createElement("button");
                editButton.textContent = "Edit";
                editButton.className = "category-action edit-category-btn";

                styleButton(editButton);

                editButton.addEventListener("click", function() {
                    openEditModal(category);
                });

                // Delete Button
                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete";
                deleteButton.className = "category-action delete-category-btn";

                styleButton(deleteButton);

                deleteButton.addEventListener("click", function() {
                    openDeleteModal(category);
                });

                actions.appendChild(editButton);
                actions.appendChild(deleteButton);

                item.appendChild(name);
                item.appendChild(actions);

                categoryContainer.appendChild(item);
            });

        } catch (error) {
            categoryContainer.textContent = error.message;
            console.error("Category Loading Error:", error);
        }
    }

    // Add Category
    categoryForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = categoryName.value.trim();
        const file = categoryImage.files[0];

        if (!name || !file) {
            showMessage("Please enter a category name and select an image.", "red");
            return;
        }

        try {
            showMessage("Uploading image...", "#e91e63");

            const formData = new FormData();
            formData.append("image", file);

            const uploadResponse = await fetch(UPLOAD_URL, {
                method: "POST",
                headers: authHeaders(),
                body: formData
            });

            const uploadData = await readResponse(uploadResponse);

            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...authHeaders()
                },
                body: JSON.stringify({
                    category_name: name,
                    image_url: uploadData.image_url
                })
            });

            await readResponse(response);

            showMessage("Category added successfully!");

            categoryForm.reset();

            categoryImagePreview.style.display = "none";
            categoryImagePreview.src = "";

            await loadCategories();

        } catch (error) {
            showMessage(error.message, "red");
            console.error("Add Category Error:", error);
        }
    });

    // Add Button
    const addButton = categoryForm.querySelector("button[type='submit']") ||
                      categoryForm.querySelector("button");

    if (addButton) {
        styleButton(addButton);
        addButton.type = "submit";
        addButton.textContent = "Add Category";
    }

    loadCategories();

})();
