// Signup form handler
document.getElementById('signupForm')?.addEventListener('submit', function(event) {
    event.preventDefault();

    // Clear previous errors
    document.getElementById('fullNameError').textContent = '';
    document.getElementById('emailError').textContent = '';
    document.getElementById('passwordError').textContent = '';
    document.getElementById('confirmPasswordError').textContent = '';

    // Get form values
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    let isValid = true;

    // Validate full name
    if (!fullName) {
        document.getElementById('fullNameError').textContent = 'Full Name is required.';
        isValid = false;
    }

    // Validate email
    if (!email) {
        document.getElementById('emailError').textContent = 'Email is required.';
        isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
        document.getElementById('emailError').textContent = 'Please enter a valid email address.';
        isValid = false;
    }

    // Validate password
    if (!password) {
        document.getElementById('passwordError').textContent = 'Password is required.';
        isValid = false;
    }

    // Validate confirm password
    if (!confirmPassword) {
        document.getElementById('confirmPasswordError').textContent = 'Confirm Password is required.';
        isValid = false;
    } else if (password !== confirmPassword) {
        document.getElementById('confirmPasswordError').textContent = 'Passwords do not match.';
        isValid = false;
    }

    if (isValid) {
        // Call backend API to register
        fetch('http://127.0.0.1:8000/api/register/', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({username: fullName, email, password})
        }).then(r => {
            if (r.ok) {
                window.location.href = 'login.html';
            } else {
                r.json().then(data => {
                    document.getElementById('emailError').textContent = data.detail || 'Registration failed.';
                }).catch(() => {
                    document.getElementById('emailError').textContent = 'Registration failed.';
                });
            }
        }).catch(() => {
            document.getElementById('emailError').textContent = 'Network error.';
        });
    }
});

// Login form handler
document.getElementById('loginForm')?.addEventListener('submit', function(event) {
    event.preventDefault();

    // Clear previous errors
    document.getElementById('loginError').textContent = '';

    // Get form values
    const identifier = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const button = document.getElementById('loginButton');

    // Show spinner and disable button
    button.disabled = true;
    button.innerHTML = 'Logging in... <div class="loading-spinner"></div>';

    // Check if admin credentials (case insensitive)
    if ((identifier.toLowerCase() === 'admin' || identifier.toLowerCase() === 'admin@gmail.com') && password === 'admin123') {
        const email = 'admin@gmail.com';
        // Admin login - call admin-login API
        fetch('http://127.0.0.1:8000/api/admin-login/', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({email, password})
        }).then(r => {
            if (r.ok) {
                r.json().then(data => {
                    localStorage.setItem('accessToken', data.tokens.access);
                    localStorage.setItem('refreshToken', data.tokens.refresh);
                    localStorage.setItem('adminToken', data.tokens.access);
                    localStorage.setItem('isAdmin', 'true');
                    window.location.href = 'admin-dashboard.html';
                });
            } else {
                r.json().then(data => {
                    document.getElementById('loginError').textContent = data.detail || 'Admin login failed.';
                }).catch(() => {
                    document.getElementById('loginError').textContent = 'Admin login failed.';
                });
            }
        }).catch(() => {
            document.getElementById('loginError').textContent = 'Network error.';
        }).finally(() => {
            // Hide spinner and enable button
            button.disabled = false;
            button.innerHTML = 'Login';
        });
        return;
    }

    const isEmail = identifier.includes('@');
    const payload = isEmail ? { email: identifier, password } : { username: identifier, password };

    // Call backend API to login
    fetch('http://127.0.0.1:8000/api/login/', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload)
    }).then(async r => {
        if (r.ok) {
            const data = await r.json();
            // Store tokens in localStorage (access & refresh). Current user will be fetched from the API.
            localStorage.setItem('accessToken', data.tokens.access);
            localStorage.setItem('refreshToken', data.tokens.refresh);
            localStorage.setItem('isAdmin', 'false');
            window.location.href = 'user-dashboard.html';
        } else {
            const err = await r.json();
            document.getElementById('loginError').textContent = err.detail || 'Invalid email or password.';
        }
    }).catch(() => {
        document.getElementById('loginError').textContent = 'Network error.';
    }).finally(() => {
        // Hide spinner and enable button
        button.disabled = false;
        button.innerHTML = 'Login';
    });
});
