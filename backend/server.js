
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const express = require("express");

const cors = require("cors");
require("dotenv").config();

const cloudinary = require("cloudinary").v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

// MIDDLEWARE
app.use(cors({
    origin: [
        "https://stylehub-buyer.vercel.app",
        "https://stylehub-seller.vercel.app",
        "https://stylehub-ecommerce-cv4x.netlify.app",
        "https://stylehub-ecommerce-13du.netlify.app",
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.options(/.*/, cors());
app.use(express.json());

// JWT AUTHENTICATION MIDDLEWARE
// VERIFY LOGIN TOKEN
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Access denied. Please log in."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired login session."
        });
    }
}


// SELLER-ONLY ACCESS
function requireSeller(req, res, next) {
    if (req.user.role !== "seller") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Seller account required."
        });
    }

    next();
}


// CUSTOMER-ONLY ACCESS
function requireCustomer(req, res, next) {
    if (req.user.role !== "customer") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Customer account required."
        });
    }

    next();
}


// Serve uploaded clothing images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


// Configure image storage for Cloudinary
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed."));
        }
    }
});



// Upload image API - Cloudinary
app.post(
    "/api/seller/upload-image",
    verifyToken,
    requireSeller,
    upload.single("image"),
    (req, res) => {

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image."
            });
        }

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "stylehub",
                resource_type: "image"
            },
            (error, result) => {

                if (error) {
                    console.error("Cloudinary error:", error);

                    return res.status(500).json({
                        success: false,
                        message: "Image upload failed."
                    });
                }

                res.json({
                    success: true,
                    message: "Image uploaded successfully!",
                    image_url: result.secure_url
                });
            }
        );

        stream.end(req.file.buffer);
    }
);

// HOME ROUTE
app.get("/", (req, res) => {
    res.send("Welcome to StyleHub E-Commerce Website!");
});

// HEALTH CHECK API
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "StyleHub backend is working!"
    });
});

// API TEST
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Correct StyleHub server file is running!"
    });
});

// GET ALL PRODUCTS
app.get("/api/products", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT products.*, categories.category_name
FROM products
LEFT JOIN categories
ON products.category_id = categories.category_id
WHERE products.is_active = TRUE
ORDER BY products.product_id
        `);

        res.json({
            success: true,
            products: result.rows
        });

    } catch (error) {
        console.error("Products API Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch products."
        });
    }
});


// PLACE CUSTOMER ORDER
app.post("/api/orders", async (req, res) => {

    const {
        full_name,
        email,
        phone,
        address,
        payment_method,
        items
    } = req.body;

    if (
        !full_name ||
        !email ||
        !phone ||
        !address ||
        !["COD", "Online"].includes(payment_method) ||
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide all required order details."
        });
    }

    let client;

    try {
        client = await pool.connect();

        await client.query("BEGIN");

        let total = 0;
        const orderItems = [];

        for (const item of items) {

            const quantity = Number(item.quantity);
            const productId = Number(item.product_id);

            if (
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                !Number.isInteger(productId) ||
                productId < 1
            ) {
                throw new Error("Invalid product or quantity.");
            }

            const productResult = await client.query(
                `SELECT product_id, price, stock
                 FROM products
                 WHERE product_id = $1
                 AND is_active = TRUE
                 FOR UPDATE`,
                [productId]
            );

            if (productResult.rows.length === 0) {
                throw new Error("Product not found or unavailable.");
            }

            const product = productResult.rows[0];

            if (Number(product.stock) < quantity) {
                throw new Error("Not enough stock for one of your products.");
            }

            const price = Number(product.price);

            total += price * quantity;

            orderItems.push({
                product_id: product.product_id,
                quantity: quantity,
                price: price
            });
        }

        const orderResult = await client.query(
            `INSERT INTO orders
            (
                customer_name,
                customer_email,
                customer_phone,
                total_amount,
                payment_method,
                payment_status,
                order_status,
                status,
                shipping_address
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING order_id`,
            [
                full_name,
                email,
                phone,
                total,
                payment_method,
                "Pending",
                "Pending",
                "Pending",
                address
            ]
        );

        const orderId = orderResult.rows[0].order_id;

        for (const item of orderItems) {

            await client.query(
                `INSERT INTO order_items
                (order_id, product_id, quantity, price)
                VALUES ($1, $2, $3, $4)`,
                [
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.price
                ]
            );

            await client.query(
                `UPDATE products
                 SET stock = stock - $1
                 WHERE product_id = $2`,
                [item.quantity, item.product_id]
            );
        }

        await client.query("COMMIT");

        res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            order_id: orderId,
            total_amount: total,
            payment_status: "Pending"
        });

    } catch (error) {

        if (client) {
            await client.query("ROLLBACK");
        }

        console.error("Order API Error:", error.message);

        res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {

        if (client) {
            client.release();
        }
    }
});


// GET CUSTOMER ORDER HISTORY

app.get("/api/orders", async (req, res) => {

    try {
        const email = req.query.email;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Customer email is required."
            });
        }

        const result = await pool.query(
            `SELECT
                order_id,
                customer_name,
                customer_email,
                total_amount,
                payment_method,
                payment_status,
                status AS order_status,
                shipping_address
             FROM orders
             WHERE LOWER(customer_email) = LOWER($1)
             ORDER BY order_id DESC`,
            [email]
        );

        res.json({
            success: true,
            orders: result.rows
        });

    } catch (error) {

        console.error("Order History Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to load your orders."
        });
    }
});


// CUSTOMER SIGNUP API
app.post("/api/signup", async (req, res) => {

    try {
        const { full_name, email, phone, password } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters."
            });
        }

        const existingUser = await pool.query(
            "SELECT user_id FROM users WHERE email = $1",
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users
            (full_name, email, phone, password)
            VALUES ($1, $2, $3, $4)
            RETURNING user_id, full_name, email`,
            [
                full_name,
                email,
                phone || null,
                hashedPassword
            ]
        );

        res.status(201).json({
            success: true,
            message: "Account created successfully!",
            user: result.rows[0]
        });

    } catch (error) {
        console.error("Signup Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Signup failed."
        });
    }
});


// CUSTOMER LOGIN API
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = result.rows[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // GENERATE CUSTOMER TOKEN
        const token = jwt.sign(
            {
                user_id: user.user_id,
                email: user.email,
                role: "customer"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            success: true,
            message: "Login successful!",
            token: token,
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});



// SELLER LOGIN

app.post("/api/seller/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        // ONLY APPROVED SELLER EMAIL CAN LOGIN
        const allowedEmail = process.env.SELLER_LOGIN_EMAIL
            ?.trim()
            .toLowerCase();

        if (!allowedEmail) {
            return res.status(500).json({
                success: false,
                message: "Seller login is not configured."
            });
        }

        if (email.trim().toLowerCase() !== allowedEmail) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const result = await pool.query(
            "SELECT * FROM sellers WHERE LOWER(TRIM(email)) = LOWER(TRIM($1))",
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const seller = result.rows[0];

        const isMatch = await bcrypt.compare(
            password,
            seller.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                seller_id: seller.seller_id,
                email: seller.email,
                role: "seller"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            success: true,
            message: "Seller login successful!",
            token: token,
            seller: {
                seller_id: seller.seller_id,
                full_name: seller.full_name,
                email: seller.email
            }
        });

    } catch (error) {
        console.error("Seller Login Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error during seller login."
        });
    }
});

// ADD NEW PRODUCT
app.post("/api/seller/products", verifyToken, requireSeller, async (req, res) => {
    try {
        const {
            product_name,
            description,
            price,
            category_name,
            image_url,
            stock
        } = req.body;

        // Validate product details
        if (
            !product_name?.trim() ||
            !description?.trim() ||
            !category_name?.trim() ||
            !image_url?.trim() ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0 ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid product details."
            });
        }

        // Find category ID
        const category = await pool.query(
            "SELECT category_id FROM categories WHERE category_name = $1",
            [category_name.trim()]
        );

        if (category.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid category."
            });
        }

        // Save product in database
        const result = await pool.query(
            `INSERT INTO products
            (product_name, description, price, category_id, image_url, stock, is_active)
            VALUES ($1, $2, $3, $4, $5, $6, TRUE)
            RETURNING *`,
            [
                product_name.trim(),
                description.trim(),
                Number(price),
                category.rows[0].category_id,
                image_url.trim(),
                Number(stock)
            ]
        );

        res.status(201).json({
            success: true,
            message: "Product added successfully!",
            product: result.rows[0]
        });

    } catch (error) {
        console.error("Add Product Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to add product."
        });
    }
});



// GET ALL CUSTOMER ORDERS FOR SELLER
app.get("/api/seller/orders", verifyToken, requireSeller, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT *
            FROM orders
            ORDER BY order_id DESC
        `);

        res.json({
            success: true,
            orders: result.rows
        });

    } catch (error) {
        console.error("Seller Orders Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to load customer orders."
        });
    }
});

// UPDATE CUSTOMER ORDER STATUS
app.patch("/api/seller/orders/:id/status", verifyToken, requireSeller, async (req, res) => {
    try {
        const orderId = req.params.id;
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        const result = await pool.query(
            `UPDATE orders
             SET status = $1
             WHERE order_id = $2
             RETURNING *`,
            [status, orderId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        res.json({
            success: true,
            message: "Order status updated successfully."
        });

    } catch (error) {
        console.error("Update Order Status Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update order status."
        });
    }
});

 // GET ALL SELLER PRODUCTS
app.get("/api/seller/products", verifyToken, requireSeller, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT products.*, categories.category_name
            FROM products
            LEFT JOIN categories
            ON products.category_id = categories.category_id
            ORDER BY products.product_id DESC
        `);

        res.json({
            success: true,
            products: result.rows
        });

    } catch (error) {
        console.error("Get Seller Products Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to load products."
        });
    }
});

// GET ONE PRODUCT FOR EDITING
app.get("/api/seller/products/:id", verifyToken, requireSeller, async (req, res) => {
    try {
        const productId = req.params.id;

        const result = await pool.query(`
            SELECT products.*, categories.category_name
            FROM products
            LEFT JOIN categories
            ON products.category_id = categories.category_id
            WHERE products.product_id = $1
        `, [productId]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.json({
            success: true,
            product: result.rows[0]
        });

    } catch (error) {
        console.error("Get Product Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to load product."
        });
    }
});


// UPDATE PRODUCT
app.put("/api/seller/products/:id", verifyToken, requireSeller, async (req, res) => {
    try {
        const productId = req.params.id;

        const {
            product_name,
            description,
            price,
            category_name,
            image_url,
            stock
        } = req.body;

        if (
            !product_name ||
            !description ||
            !category_name ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0 ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid product details."
            });
        }

        const category = await pool.query(
            "SELECT category_id FROM categories WHERE category_name = $1",
            [category_name]
        );

        if (category.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid category."
            });
        }

        const result = await pool.query(`
            UPDATE products
            SET product_name = $1,
                description = $2,
                price = $3,
                category_id = $4,
                image_url = $5,
                stock = $6
            WHERE product_id = $7
            RETURNING *
        `, [
            product_name,
            description,
            Number(price),
            category.rows[0].category_id,
            image_url || null,
            Number(stock),
            productId
        ]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.json({
            success: true,
            message: "Product updated successfully."
        });

    } catch (error) {
        console.error("Update Product Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update product."
        });
    }
});

// DELETE PRODUCT

app.delete("/api/seller/products/:id", verifyToken, requireSeller, async (req, res) => {
    try {
        const productId = req.params.id;

        // Check whether this product exists in an order
        const orderCheck = await pool.query(
            "SELECT 1 FROM order_items WHERE product_id = $1 LIMIT 1",
            [productId]
        );

        let result;

        if (orderCheck.rows.length > 0) {

            // Product has orders: hide it instead of deleting
            result = await pool.query(
                "UPDATE products SET is_active = FALSE WHERE product_id = $1 RETURNING *",
                [productId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found."
                });
            }

            return res.json({
                success: true,
                message: "Product removed from buyer website. Previous orders are محفوظ."
            });

        } else {

            // Product has no orders: delete permanently
            result = await pool.query(
                "DELETE FROM products WHERE product_id = $1 RETURNING *",
                [productId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found."
                });
            }

            return res.json({
                success: true,
                message: "Product deleted successfully."
            });
        }

    } catch (error) {
        console.error("Delete Product Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to remove product."
        });
    }
});


// UPDATE PAYMENT STATUS
app.patch("/api/seller/orders/:id/payment", verifyToken, requireSeller, async (req, res) => {
    try {
        const orderId = req.params.id;
        const { payment_status } = req.body;

        if (!["Pending", "Paid"].includes(payment_status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status."
            });
        }

        const result = await pool.query(
            `UPDATE orders
             SET payment_status = $1
             WHERE order_id = $2
             RETURNING *`,
            [payment_status, orderId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        res.json({
            success: true,
            message: "Payment status updated successfully."
        });

    } catch (error) {
        console.error("Payment Update Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update payment status."
        });
    }
});




// ==========================================
// GET ALL CATEGORIES
// ==========================================

app.get("/api/seller/categories", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT category_id, category_name, image_url
             FROM categories
             ORDER BY category_id ASC`
        );

        res.json({
            success: true,
            categories: result.rows
        });

    } catch (error) {
        console.error("Load categories error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load categories."
        });
    }
});


// ADD NEW CATEGORY WITH IMAGE

app.post("/api/seller/categories", verifyToken, requireSeller, async (req, res) => {
    try {
        const { category_name, image_url } = req.body;

        // CHECK CATEGORY NAME
        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        const name = category_name.trim();

        // CHECK FOR DUPLICATE CATEGORY
        const existing = await pool.query(
            `SELECT category_id
             FROM categories
             WHERE LOWER(TRIM(category_name)) = LOWER($1)`,
            [name]
        );

        if (existing.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "This category already exists."
            });
        }

        // SAVE CATEGORY NAME AND IMAGE
        const result = await pool.query(
            `INSERT INTO categories (category_name, image_url)
             VALUES ($1, $2)
             RETURNING category_id, category_name, image_url`,
            [name, image_url || null]
        );

        res.status(201).json({
            success: true,
            message: "Category added successfully!",
            category: result.rows[0]
        });

    } catch (error) {
        console.error("Add Category Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to add category."
        });
    }
});


// DELETE CATEGORY
app.delete("/api/seller/categories/:id", verifyToken, requireSeller, async (req, res) => {
    try {
        const categoryId = Number(req.params.id);

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID."
            });
        }

        // Check whether products use this category
        const productCheck = await pool.query(
            `SELECT COUNT(*) AS total
             FROM products
             WHERE category_id = $1`,
            [categoryId]
        );

        if (Number(productCheck.rows[0].total) > 0) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete this category because products are assigned to it. Change their categories first."
            });
        }

        // Delete category
        const result = await pool.query(
            `DELETE FROM categories
             WHERE category_id = $1
             RETURNING category_id`,
            [categoryId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        res.json({
            success: true,
            message: "Category deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Category Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to delete category."
        });
    }
});

// EDIT CATEGORY
app.put("/api/seller/categories/:id", verifyToken, requireSeller, async (req, res) => {
    try {
        const categoryId = Number(req.params.id);
        const name = req.body.category_name?.trim();

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID."
            });
        }

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Please enter a category name."
            });
        }

        // Check for duplicate category names
        const existing = await pool.query(
            `SELECT category_id
             FROM categories
             WHERE LOWER(TRIM(category_name)) = LOWER($1)
             AND category_id != $2`,
            [name, categoryId]
        );

        if (existing.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "This category name already exists."
            });
        }

        // Update category name
        const result = await pool.query(
            `UPDATE categories
             SET category_name = $1
             WHERE category_id = $2
             RETURNING category_id, category_name`,
            [name, categoryId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        res.json({
            success: true,
            message: "Category updated successfully!",
            category: result.rows[0]
        });

    } catch (error) {
        console.error("Edit Category Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update category."
        });
    }
});

// HANDLE UNKNOWN API ROUTES
// IMPORTANT: KEEP THIS AFTER ALL API ROUTES
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found."
    });
});


// START SERVER
app.listen(PORT, () => {

    console.log("================================");
    console.log("STYLEHUB BACKEND STARTED");
    console.log("Server: http://localhost:" + PORT);
    console.log("Health: http://localhost:" + PORT + "/api/health");
    console.log("Products: http://localhost:" + PORT + "/api/products");
    console.log("Orders: POST /api/orders");
    console.log("Order History: GET /api/orders?email=...");
    console.log("Signup: POST /api/signup");
    console.log("Login: POST /api/login");
    console.log("Seller Login: POST /api/seller/login");
    console.log("Add Product: POST /api/seller/products");
    console.log("================================");

});
