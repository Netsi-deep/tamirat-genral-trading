const AUTH_API_BASE = "https://tamirat-genral-trading.onrender.com/api/admin";
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('adminLoginForm');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const welcomeGreeting = document.getElementById('welcomeGreeting');
    const loginSubmitBtn = document.getElementById('loginSubmitBtn');

    // Forgot Password Modal elements
    const openForgotBtn = document.getElementById('openForgotPasswordBtn');
    const closeForgotBtn = document.getElementById('closeForgotPasswordBtn');
    const forgotModal = document.getElementById('forgotPasswordModal');
    const forgotForm = document.getElementById('forgotPasswordForm');
    const forgotMessage = document.getElementById('forgotMessage');
    const forgotSubmitBtn = document.getElementById('forgotSubmitBtn');

    // Redirect directly to admin.html if already authenticated
    if (sessionStorage.getItem('isAdminAuthenticated') === 'true') {
        window.location.href = 'admin.html';
        return;
    }

    // Update greeting message as username is typed
    if (usernameInput && welcomeGreeting) {
        usernameInput.addEventListener('input', () => {
            const name = usernameInput.value.trim();
            welcomeGreeting.textContent = name
                ? `Hi 👋 ${name} — Welcome!`
                : 'Hi 👋 Enter your credentials to access the admin dashboard';
        });
    }

    // Password show/hide toggle (Eye Icon)
    if (togglePasswordBtn && passwordInput) {
        togglePasswordBtn.addEventListener('click', () => {
            const icon = togglePasswordBtn.querySelector('i');
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                if (icon) {
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                }
            } else {
                passwordInput.type = 'password';
                if (icon) {
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            }
        });
    }

    // Verify login credentials against backend
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (errorMessage) errorMessage.style.display = 'none';

            const enteredUser = usernameInput ? usernameInput.value.trim() : '';
            const enteredPass = passwordInput ? passwordInput.value : '';

            if (loginSubmitBtn) {
                loginSubmitBtn.disabled = true;
                loginSubmitBtn.textContent = 'Signing in...';
            }

            try {
                const res = await fetch(`${AUTH_API_BASE}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        username: enteredUser,
                        password: enteredPass
                    })
                });

                const data = await res.json().catch(() => ({}));

                if (!res.ok) {
                    if (errorText) {
                        errorText.textContent = data.detail || 'Invalid username or password!';
                    }
                    if (errorMessage) errorMessage.style.display = 'flex';
                    return;
                }

                const resolvedUser = data.username || enteredUser || 'admin';
                sessionStorage.setItem('isAdminAuthenticated', 'true');
                sessionStorage.setItem('adminUsername', resolvedUser);
                window.location.href = 'admin.html';
            } catch (err) {
                console.error('Login error:', err);
                if (errorText) {
                    errorText.textContent = 'Unable to connect to the server. Please make sure the backend is running.';
                }
                if (errorMessage) errorMessage.style.display = 'flex';
            } finally {
                if (loginSubmitBtn) {
                    loginSubmitBtn.disabled = false;
                    loginSubmitBtn.innerHTML = 'Login <i class="fa-solid fa-arrow-right-to-bracket"></i>';
                }
            }
        });
    }

    // Open / close Forgot Password Modal
    if (openForgotBtn && forgotModal) {
        openForgotBtn.addEventListener('click', () => {
            const resetUserInput = document.getElementById('resetUsername');
            if (resetUserInput && usernameInput && usernameInput.value.trim()) {
                resetUserInput.value = usernameInput.value.trim();
            }
            if (forgotMessage) forgotMessage.style.display = 'none';
            forgotModal.style.display = 'flex';
        });
    }

    if (closeForgotBtn && forgotModal) {
        closeForgotBtn.addEventListener('click', () => {
            forgotModal.style.display = 'none';
            if (forgotForm) forgotForm.reset();
        });
    }

    if (forgotModal) {
        forgotModal.addEventListener('click', (e) => {
            if (e.target === forgotModal) {
                forgotModal.style.display = 'none';
            }
        });
    }

    // Submit Forgot / Change Password form
    if (forgotForm) {
        forgotForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (forgotMessage) forgotMessage.style.display = 'none';

            const username = document.getElementById('resetUsername').value.trim() || 'admin';
            const currentPassword = document.getElementById('currentPasswordReset').value;
            const newPassword = document.getElementById('newPasswordReset').value;
            const confirmPassword = document.getElementById('confirmPasswordReset').value;

            if (newPassword !== confirmPassword) {
                showForgotAlert('New password and confirmation do not match.', false);
                return;
            }

            if (forgotSubmitBtn) {
                forgotSubmitBtn.disabled = true;
                forgotSubmitBtn.textContent = 'Saving...';
            }

            try {
                const res = await fetch(`${AUTH_API_BASE}/change-password`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        username,
                        current_password: currentPassword,
                        new_password: newPassword
                    })
                });

                const data = await res.json().catch(() => ({}));

                if (!res.ok) {
                    showForgotAlert(data.detail || 'Could not change password.', false);
                    return;
                }

                showForgotAlert(data.message || 'Password updated successfully! Please sign in with your new password.', true);
                forgotForm.reset();
                if (passwordInput) passwordInput.value = '';
                setTimeout(() => {
                    if (forgotModal) forgotModal.style.display = 'none';
                }, 1400);
            } catch (err) {
                console.error('Reset password error:', err);
                showForgotAlert('Unable to connect to the server.', false);
            } finally {
                if (forgotSubmitBtn) {
                    forgotSubmitBtn.disabled = false;
                    forgotSubmitBtn.textContent = 'Change Password';
                }
            }
        });
    }

    function showForgotAlert(msg, isSuccess) {
        if (!forgotMessage) return;
        forgotMessage.textContent = msg;
        forgotMessage.style.display = 'block';
        forgotMessage.style.background = isSuccess ? '#DCFCE7' : '#FEF2F2';
        forgotMessage.style.color = isSuccess ? '#166534' : '#DC2626';
        forgotMessage.style.border = isSuccess ? '1px solid #86EFAC' : '1px solid #FECACA';
    }
});