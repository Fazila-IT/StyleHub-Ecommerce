
const loginForm = document.getElementById("sellerLoginForm");
const message = document.getElementById("message");

// Automatically select backend based on website environment
const API_URL = window.location.hostname === "localhost" ||
                window.location.hostname === "127.0.0.1"
    ? "http://localhost:3000"
    : "https://style-hub-ecommerce.vercel.app";

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    message.textContent = "Logging in...";
    message.style.color = "";

    try {
        const response = await fetch(
            `${API_URL}/api/seller/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Login failed.");
        }

        localStorage.setItem(
            "loggedInSeller",
            JSON.stringify(data.seller)
        );

        localStorage.setItem("sellerToken", data.token);

        message.textContent = "Login successful!";
        message.style.color = "green";

        window.location.href = "dashboard.html";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
});
