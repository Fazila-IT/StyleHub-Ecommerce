
const signupForm = document.getElementById("signupForm");
const signupMessage = document.getElementById("signupMessage");

signupForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const full_name = document.getElementById("full_name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;

    signupMessage.textContent = "Creating your account...";
    signupMessage.style.color = "blue";

    try {
        const response = await fetch("https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                full_name,
                email,
                phone,
                password
            })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            signupMessage.textContent =
                "Account created successfully!";
            signupMessage.style.color = "green";

            signupForm.reset();
        } else {
            signupMessage.textContent =
                data.message || "Signup failed.";
            signupMessage.style.color = "red";
        }

    } catch (error) {
        console.error("Signup Error:", error);

        signupMessage.textContent =
            "Unable to connect to server.";
        signupMessage.style.color = "red";
    }
});
