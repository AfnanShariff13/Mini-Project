// Check if user is logged in using tokens/currentUser
const accessToken = localStorage.getItem('accessToken');
if (!accessToken) {
    window.location.href = 'login.html';
} else {
    // Fetch current user from API
    (async function() {
        try {
            const resp = await fetch('http://127.0.0.1:8000/api/me/', {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (resp.ok) {
                const user = await resp.json();
                const welcomeEl = document.getElementById('welcomeMessage');
                if (welcomeEl) welcomeEl.textContent = `Welcome, ${user.username}`;
            } else {
                // token invalid/expired
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                window.location.href = 'login.html';
            }
        } catch (e) {
            console.error('Failed to fetch current user', e);
        }
    })();
}

// Safe event listeners (guard elements)
document.getElementById('startQuiz')?.addEventListener('click', function() {
    window.location.href = 'quiz.html';
});

document.getElementById('viewResults')?.addEventListener('click', function() {
    window.location.href = 'results.html';
});

document.getElementById('logout')?.addEventListener('click', function() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    // currentUser is no longer stored locally
    window.location.href = 'login.html';
});
