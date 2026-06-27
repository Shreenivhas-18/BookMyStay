document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('signupForm');
    const successBox = document.getElementById('successBox');

    // Hide success message initially
    successBox.style.display = 'none';

    // Simple email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        // Collect form values
        const password = form.password.value.trim();
        const confirmPassword = form.confirmPassword.value.trim();
        const email = form.email.value.trim();

        // Password confirmation validation
        if (password !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }

        // Basic email validation
        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address!');
            return;
        }

        // TODO: Add more validations as needed (e.g., password strength, required fields)

        // Optionally, you could perform AJAX submission here instead of frontend only
        // For now, just simulate successful signup:

        successBox.style.display = 'block';

        // Disable form inputs to prevent further changes during redirect delay
        Array.from(form.elements).forEach(el => el.disabled = true);

        setTimeout(() => {
            window.location.href = '/dashboard';  // Flask route redirect
        }, 2000);
    });
});
