
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "Logging in...";
    loginMessage.style.color = "blue";

    try {
        const response = await fetch("https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (response.ok && data.success) {

            localStorage.setItem(
                "loggedInUser",
                JSON.stringify(data.user)
            );

            loginMessage.textContent = "Login successful!";
            loginMessage.style.color = "green";

            setTimeout(function () {
                window.location.href = "index.html";
            }, 1000);

        } else {
            loginMessage.textContent =
                data.message || "Invalid email or password.";

            loginMessage.style.color = "red";
        }

    } catch (error) {
        console.error("Login Error:", error);

        loginMessage.textContent =
            "Unable to connect to server.";

        loginMessage.style.color = "red";
    }
});
