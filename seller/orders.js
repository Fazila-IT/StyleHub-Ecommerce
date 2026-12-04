
const ordersContainer = document.getElementById("ordersContainer");

const seller = JSON.parse(localStorage.getItem("loggedInSeller"));
const sellerToken = localStorage.getItem("sellerToken");

if (!seller || !sellerToken) {
    window.location.href = "seller-login.html";
}

// Common authorization headers
function getAuthHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${sellerToken}`
    };
}


// LOAD CUSTOMER ORDERS
async function loadOrders() {
    try {
        const response = await fetch(
            "https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/seller/orders",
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
            throw new Error(data.message || "Unable to load orders.");
        }

        if (data.orders.length === 0) {
            ordersContainer.innerHTML = "<p>No customer orders found.</p>";
            return;
        }

        ordersContainer.innerHTML = data.orders.map(order => `
            <div class="product-card">

                <h3>Order #${order.order_id}</h3>

                <p><strong>Customer:</strong> ${order.full_name || order.customer_name || "Not available"}</p>
                <p><strong>Email:</strong> ${order.email || order.customer_email || "Not available"}</p>
                <p><strong>Phone:</strong> ${order.customer_phone || "Not available"}</p>
                <p><strong>Address:</strong> ${order.address || order.shipping_address || "Not available"}</p>

                <p><strong>Total:</strong> Rs. ${order.total_amount || 0}</p>
                <p><strong>Payment Method:</strong> ${order.payment_method || "Not available"}</p>

                <p><strong>Order Status:</strong> ${order.status || "Pending"}</p>

                <label>Update Order Status:</label>
                <select id="status-${order.order_id}">
                    <option value="Pending" ${order.status === "Pending" ? "selected" : ""}>Pending</option>
                    <option value="Processing" ${order.status === "Processing" ? "selected" : ""}>Processing</option>
                    <option value="Shipped" ${order.status === "Shipped" ? "selected" : ""}>Shipped</option>
                    <option value="Delivered" ${order.status === "Delivered" ? "selected" : ""}>Delivered</option>
                    <option value="Cancelled" ${order.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
                </select>

                <button type="button" onclick="updateOrderStatus(${order.order_id})">
                    Update Order Status
                </button>

                <hr>

                <p><strong>Payment Status:</strong> ${order.payment_status || "Pending"}</p>

                <label>Update Payment Status:</label>
                <select id="payment-${order.order_id}">
                    <option value="Pending" ${order.payment_status === "Pending" ? "selected" : ""}>Pending</option>
                    <option value="Paid" ${order.payment_status === "Paid" ? "selected" : ""}>Paid</option>
                </select>

                <button type="button" onclick="updatePaymentStatus(${order.order_id})">
                    Update Payment Status
                </button>

            </div>
        `).join("");

    } catch (error) {
        ordersContainer.innerHTML = `<p>${error.message}</p>`;
    }
}


// UPDATE ORDER STATUS
async function updateOrderStatus(orderId) {
    const status = document.getElementById(`status-${orderId}`).value;

    try {
        const response = await fetch(
            `https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/seller/orders/${orderId}/status`,
            {
                method: "PATCH",
                headers: getAuthHeaders(),
                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Status update failed.");
        }

        alert("Order status updated successfully!");
        loadOrders();

    } catch (error) {
        alert(error.message);
    }
}


// UPDATE PAYMENT STATUS
async function updatePaymentStatus(orderId) {
    const payment_status = document.getElementById(`payment-${orderId}`).value;

    try {
        const response = await fetch(
            `https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/seller/orders/${orderId}/payment`,
            {
                method: "PATCH",
                headers: getAuthHeaders(),
                body: JSON.stringify({ payment_status })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Payment update failed.");
        }

        alert("Payment status updated successfully!");
        loadOrders();

    } catch (error) {
        alert(error.message);
    }
}

loadOrders();
