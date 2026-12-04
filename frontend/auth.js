
const loginLink = document.querySelector('a[href="login.html"]');

const loggedInUser = JSON.parse(
    localStorage.getItem("loggedInUser") || "null"
);

if (loggedInUser && loginLink) {

    loginLink.textContent = "Welcome, " + loggedInUser.full_name;
    loginLink.href = "#";

    const logoutLink = document.createElement("a");

    logoutLink.textContent = "Logout";
    logoutLink.href = "#";
    logoutLink.style.marginLeft = "15px";

    logoutLink.addEventListener("click", function (event) {
        event.preventDefault();

        localStorage.removeItem("loggedInUser");

        window.location.href = "index.html";
    });

    loginLink.parentElement.appendChild(logoutLink);
}
