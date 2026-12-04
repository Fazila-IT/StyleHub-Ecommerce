
// Check customer login
const loggedInUser = JSON.parse(
    localStorage.getItem("loggedInUser") || "null"
);

const ordersContainer = document.getElementById("ordersContainer");

if (!loggedInUser) {
    alert("Please login to view your orders.");
    window.location.href = "login.html";
} else {
    loadOrders();
}

async function loadOrders() {

    ordersContainer.textContent = "Loading your orders...";

    try {

        const response = await fetch(
            "https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/orders?email=" +
            encodeURIComponent(loggedInUser.email)
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load orders.");
        }

        ordersContainer.innerHTML = "";

        if (data.orders.length === 0) {
            ordersContainer.textContent =
                "You have not placed any orders yet.";
            return;
        }

        data.orders.forEach(order => {

            const box = document.createElement("div");
            box.className = "order";

            box.innerHTML = `
                <h3>Order #${order.order_id}</h3>
                <p>Total: Rs. ${Number(order.total_amount).toLocaleString("en-PK")}</p>
                <p>Payment: ${order.payment_method}</p>
                <p>Payment Status: ${order.payment_status}</p>
                <p>Order Status: ${order.status || order.order_status || "Pending"}</p>
            `;

            const address = document.createElement("p");
            address.textContent = "Delivery Address: " + order.shipping_address;

            box.appendChild(address);
            ordersContainer.appendChild(box);
        });

    } catch (error) {

        console.error("My Orders Error:", error);

        ordersContainer.textContent = error.message;
    }
}
