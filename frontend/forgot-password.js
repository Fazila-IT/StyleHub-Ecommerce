
const API_URL = "https://style-hub-ecommerce-git-main-fazila-it.vercel.app/api";

// Get account type from the login page URL
const urlParams = new URLSearchParams(window.location.search);
const accountFromURL = urlParams.get("type");

// Only allow customer or seller recovery
if (!["customer", "seller"].includes(accountFromURL)) {
    alert("Invalid password recovery page.");

    window.location.href = "login.html";
}

let resetEmail = "";
let resetAccountType = accountFromURL;


// GENERATE RESET CODE
async function sendCode() {

    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message");
    const sendCodeBtn = document.getElementById("sendCodeBtn");

    if (!email) {
        message.style.color = "red";
        message.textContent = "Please enter your email address.";
        return;
    }

    sendCodeBtn.disabled = true;
    sendCodeBtn.textContent = "Generating...";
    message.textContent = "";

    try {

        const response = await fetch(`${API_URL}/forgot-password`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                account_type: resetAccountType
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not generate reset code.");
        }

        if (!data.demo_code) {
            message.style.color = "red";
            message.textContent = "No demo code was generated. Check the registered email.";
            return;
        }

        resetEmail = email;

        document.getElementById("requestSection").style.display = "none";
        document.getElementById("resetSection").style.display = "block";

        message.style.color = "#514b45";

        message.innerHTML =
            `Your demo reset code is: <strong>${data.demo_code}</strong><br>
             This code expires in 10 minutes.`;

    } catch (error) {

        message.style.color = "red";
        message.textContent = error.message;

    } finally {

        sendCodeBtn.disabled = false;
        sendCodeBtn.textContent = "Generate Reset Code";

    }
}


// RESET PASSWORD
async function resetPassword() {

    const code = document.getElementById("resetCode").value.trim();
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("message");

    if (!code || !newPassword || !confirmPassword) {
        message.style.color = "red";
        message.textContent = "Please fill in all fields.";
        return;
    }

    if (newPassword.length < 8) {
        message.style.color = "red";
        message.textContent = "Password must contain at least 8 characters.";
        return;
    }

    if (newPassword !== confirmPassword) {
        message.style.color = "red";
        message.textContent = "Passwords do not match.";
        return;
    }

    try {

        const response = await fetch(`${API_URL}/reset-password`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: resetEmail,
                account_type: resetAccountType,
                code: code,
                new_password: newPassword
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Password reset failed.");
        }

        message.style.color = "green";
        message.textContent =
            "Password reset successfully! Redirecting to login...";

        document.getElementById("resetSection").style.display = "none";

        setTimeout(() => {

            if (resetAccountType === "seller") {
                window.location.href = "../seller/seller-login.html";
            } else {
                window.location.href = "login.html";
            }

        }, 2000);

    } catch (error) {

        message.style.color = "red";
        message.textContent = error.message;

    }

}
