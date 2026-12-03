document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");

  // --- 1. HANDLE SIGNUP FORM ---
  if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("signup-name").value.trim();
      const phone = document.getElementById("signup-phone").value.trim();
      const password = document.getElementById("signup-password").value;
      const confirmPassword = document.getElementById("signup-confirm-password").value;
      const referral = document.getElementById("signup-referral").value.trim();

      // Validate 10-digit mobile number
      if (!/^\d{10}$/.test(phone)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
      }

      // Check password length
      if (password.length < 6) {
        alert("Password must be at least 6 characters long.");
        return;
      }

      // Check if passwords match
      if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
      }

      // Get existing users from browser storage
      const users = JSON.parse(localStorage.getItem("sk_users")) || [];

      // Check if mobile number is already registered
      const userExists = users.some((user) => user.phone === phone);
      if (userExists) {
        alert("An account with this mobile number already exists.");
        return;
      }

      // Save new user
      const newUser = { name, phone, password, referral };
      users.push(newUser);
      localStorage.setItem("sk_users", JSON.stringify(users));

      alert("Account created successfully! Please login.");
      window.location.href = "index.html";
    });
  }

  // --- 2. HANDLE LOGIN FORM ---
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const phone = document.getElementById("login-phone").value.trim();
      const password = document.getElementById("login-password").value;

      // Get registered users
      const users = JSON.parse(localStorage.getItem("sk_users")) || [];

      // Find matching user
      const validUser = users.find(
        (user) => user.phone === phone && user.password === password
      );

      if (validUser) {
        // Save current session
        localStorage.setItem("sk_current_user", JSON.stringify(validUser));
        alert(`Welcome back, ${validUser.name}!`);
        // Redirect to your dashboard/home page
        // window.location.href = "dashboard.html";
      } else {
        alert("Invalid mobile number or password.");
      }
    });
  }
});
function showSignup() {
    document.getElementById("login-box").style.display = "none";
    document.getElementById("signup-box").style.display = "block";
}

function showLogin() {
    document.getElementById("signup-box").style.display = "none";
    document.getElementById("login-box").style.display = "block";
}