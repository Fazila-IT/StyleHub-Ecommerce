
// Check customer login status
const loggedInUser = JSON.parse(
    localStorage.getItem("loggedInUser") || "null"
);

// Redirect customers who are not logged in
if (!loggedInUser) {
    alert("Please login before proceeding to checkout.");
    window.location.href = "login.html";
}

// Get cart data from localStorage
let cart = JSON.parse(localStorage.getItem("stylehubCart")) || [];

// Get HTML elements
const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutForm = document.getElementById("checkoutForm");
const orderMessage = document.getElementById("orderMessage");
const placeOrderBtn = document.getElementById("placeOrderBtn");

// Automatically fill customer information
if (loggedInUser) {
    document.getElementById("fullName").value =
        loggedInUser.full_name || "";

    document.getElementById("email").value =
        loggedInUser.email || "";

    document.getElementById("phone").value =
        loggedInUser.phone || "";
}

// Display cart items
function displayOrder() {
    checkoutItems.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        checkoutItems.innerHTML = "<p>Your cart is empty.</p>";
        checkoutTotal.textContent = "0";
        placeOrderBtn.disabled = true;
        return;
    }

    cart.forEach(item => {
        const price = Number(item.price);
        const quantity = Number(item.quantity);
        const subtotal = price * quantity;

        total += subtotal;

        const p = document.createElement("p");

        p.textContent =
            `${item.product_name} × ${quantity} = Rs. ${subtotal.toLocaleString("en-PK")}`;

        checkoutItems.appendChild(p);
    });

    checkoutTotal.textContent = total.toLocaleString("en-PK");
    placeOrderBtn.disabled = false;
}

// Submit customer order
checkoutForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (!loggedInUser) {
        window.location.href = "login.html";
        return;
    }

    if (cart.length === 0) {
        orderMessage.textContent = "Your cart is empty!";
        return;
    }

    const paymentOption = document.querySelector(
        'input[name="payment"]:checked'
    );

    if (!paymentOption) {
        orderMessage.textContent = "Please select a payment method.";
        return;
    }

    // Prepare customer information
    const customer = {
        full_name: document.getElementById("fullName").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),

        payment_method: paymentOption.value,

        items: cart.map(item => ({
            product_id: Number(item.product_id),
            quantity: Number(item.quantity)
        }))
    };

    // Check customer information
    if (
        !customer.full_name ||
        !customer.email ||
        !customer.phone ||
        !customer.address
    ) {
        orderMessage.textContent = "Please fill in all customer details.";
        return;
    }

    // Check payment method
    if (!["COD", "Online"].includes(customer.payment_method)) {
        orderMessage.textContent = "Invalid payment method.";
        return;
    }

    placeOrderBtn.disabled = true;
    placeOrderBtn.textContent = "Placing Order...";
    orderMessage.textContent = "";

    try {

        // Send order to backend
        const response = await fetch("https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/orders", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(customer)
        });

        // Read backend response
        const responseText = await response.text();

        console.log("Server status:", response.status);
        console.log("Server response:", responseText);

        let result;

        try {
            result = JSON.parse(responseText);
        } catch (error) {
            throw new Error(
                "Backend returned HTML instead of JSON. Check your server."
            );
        }

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Your order could not be placed."
            );
        }

        // Save order ID
        localStorage.setItem(
            "lastOrderId",
            result.order_id || "Received"
        );

        // Clear shopping cart
        localStorage.removeItem("stylehubCart");
        cart = [];

        // Redirect to order success page
        window.location.href = "order-success.html";

    } catch (error) {

        console.error("Order Error:", error);

        orderMessage.textContent = error.message;
        orderMessage.style.color = "red";

        placeOrderBtn.disabled = false;
        placeOrderBtn.textContent = "Place Order";
    }
});

// Display order when page loads
displayOrder();
