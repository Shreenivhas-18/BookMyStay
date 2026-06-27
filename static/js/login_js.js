document.addEventListener("DOMContentLoaded", () => {
    const loginBtn = document.getElementById("loginBtn");
    const forgotPasswordLink = document.getElementById("forgotPasswordLink");
    const sendOTPBtn = document.getElementById("sendOTPBtn");
    const resetPasswordBtn = document.getElementById("resetPasswordBtn");
    const loginSuccess = document.getElementById("loginSuccess");
    const signupSuccessMessage = document.getElementById("signupSuccessMessage");
    const otpBox = document.getElementById("otpBox");

    // Show signup success message if URL has signupSuccess=true
    const params = new URLSearchParams(window.location.search);
    if (params.get("signupSuccess") === "true") {
        signupSuccessMessage.style.display = "block";
        setTimeout(() => {
            signupSuccessMessage.style.display = "none";
        }, 3000);
    }

    loginBtn.addEventListener("click", () => {
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value.trim();

        if (!username || !password) {
            alert("Please enter both username/email and password.");
            return;
        }

        loginSuccess.style.display = "block";

        // Disable inputs and button to prevent multiple submits
        document.getElementById("username").disabled = true;
        document.getElementById("password").disabled = true;
        loginBtn.disabled = true;

        setTimeout(() => {
            window.location.href = "/dashboard";  // Redirect to Flask dashboard route
        }, 1500);
    });

    forgotPasswordLink.addEventListener("click", (event) => {
        event.preventDefault();
        otpBox.style.display = "block";
    });

    sendOTPBtn.addEventListener("click", () => {
        const email = document.getElementById("email").value.trim();
        if (!email) {
            alert("Please enter your registered email.");
            return;
        }
        alert("OTP sent to your email.");
        // You may replace alert with actual API call for sending OTP
    });

    resetPasswordBtn.addEventListener("click", () => {
        const otp = document.getElementById("otp").value.trim();
        const newPassword = document.getElementById("newPassword").value.trim();

        if (!otp || !newPassword) {
            alert("Please enter OTP and new password.");
            return;
        }

        alert("Password reset successful!");
        window.location.href = "/dashboard";  // Redirect after password reset
    });
});
