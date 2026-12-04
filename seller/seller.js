
const loginForm = document.getElementById("sellerLoginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    message.textContent = "Logging in...";
    message.style.color = "";

    try {

        const response = await fetch(
            "https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/seller/login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Login failed.");
        }

        // SAVE SELLER DETAILS
        localStorage.setItem(
            "loggedInSeller",
            JSON.stringify(data.seller)
        );

        // SAVE JWT TOKEN
        localStorage.setItem(
            "sellerToken",
            data.token
        );

        message.textContent = "Login successful!";
        message.style.color = "green";

        window.location.href = "dashboard.html";

    } catch (error) {

        message.textContent = error.message;
        message.style.color = "red";

    }

});
