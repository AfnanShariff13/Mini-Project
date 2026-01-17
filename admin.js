// ✅ Base URL for Django backend
const BASE_URL = "http://127.0.0.1:8000";

// --- Helper: fetch wrapper with token and error handling ---
async function fetchData(url, options = {}) {
    const token = localStorage.getItem('accessToken');
    if (!token) throw new Error("Admin not authenticated.");

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
            ...options.headers
        }
    });

    if (!response.ok) {
        const msg = await response.text();
        throw new Error(msg || `HTTP ${response.status}`);
    }

    try {
        return await response.json();
    } catch {
        return {};
    }
}

// --- Dashboard counts loader ---
async function loadDashboardCounts() {
    const usersEl = document.getElementById("totalUsers");
    const quizzesEl = document.getElementById("totalQuizzes");
    const resultsEl = document.getElementById("totalResults");
    const errorEl = document.getElementById("dashboardError");
    const retryBtn = document.getElementById("dashboardRetryBtn");

    if (!usersEl) return; // Not on dashboard page

    try {
        errorEl.style.display = "none";
        retryBtn.style.display = "none";

        const data = await fetchData(`${BASE_URL}/api/admin/stats/`);
        usersEl.textContent = data.total_users ?? 0;
        quizzesEl.textContent = data.total_quizzes ?? 0;
        resultsEl.textContent = data.total_results ?? 0;
    } catch (err) {
        errorEl.textContent = "Failed to load data. Please try again.";
        errorEl.style.display = "block";
        retryBtn.style.display = "inline-block";
        console.error(err);
    }
}

// --- Load users list ---
async function loadUsers() {
    const tableBody = document.querySelector("#usersTable tbody");
    const noUsersMessage = document.getElementById("noUsersMessage");
    if (!tableBody) return; // Not on users page

    tableBody.innerHTML = "";
    noUsersMessage.style.display = "none";

    try {
        const users = await fetchData(`${BASE_URL}/api/users/`);
        if (!users || users.length === 0) {
            noUsersMessage.style.display = "block";
            return;
        }

        users.forEach(user => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${user.username || "—"}</td>
                <td>${user.email || "—"}</td>
                <td>${user.total_quizzes || 0}</td>
                <td>${user.best_score || 0}</td>
                <td><button class="delete-btn" data-id="${user.id}">Delete</button></td>
            `;
            tableBody.appendChild(row);
        });
    } catch (err) {
        console.error("Error loading users:", err);
        noUsersMessage.textContent = "Failed to load data. Please try again.";
        noUsersMessage.style.display = "block";
    }
}

// --- Load questions list ---
async function loadQuestions() {
    const tableBody = document.querySelector("#questionsTable tbody");
    const errorEl = document.getElementById("quizError");
    if (!tableBody) return; // Not on questions page

    tableBody.innerHTML = "";
    if (errorEl) errorEl.style.display = "none";

    try {
        const questions = await fetchData(`${BASE_URL}/api/questions/`);
        if (!questions || questions.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="6">No questions found.</td></tr>`;
            return;
        }

        questions.forEach(q => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${q.id}</td>
                <td>${q.question_text}</td>
                <td>${q.category || "—"}</td>
                <td>
                    A: ${q.option_a}<br>
                    B: ${q.option_b}<br>
                    C: ${q.option_c}<br>
                    D: ${q.option_d}
                </td>
                <td>${q.correct_answer}</td>
                <td>
                    <button class="edit-btn" data-id="${q.id}">Edit</button>
                    <button class="delete-btn" data-id="${q.id}">Delete</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (err) {
        console.error("Error loading questions:", err);
        if (errorEl) {
            errorEl.textContent = "Failed to load questions. Please try again.";
            errorEl.style.display = "block";
        }
    }
}

// --- Load results list ---
async function loadResults() {
    const tableBody = document.getElementById("resultsTableBody");
    const errorEl = document.getElementById("errorState");
    const loadingEl = document.getElementById("loadingState");
    const resultsContainer = document.getElementById("resultsContainer");
    const noResultsEl = document.getElementById("noResults");

    if (!tableBody) return; // Not on results page

    // Hide all states initially
    if (loadingEl) loadingEl.style.display = "block";
    if (errorEl) errorEl.style.display = "none";
    if (resultsContainer) resultsContainer.style.display = "none";
    if (noResultsEl) noResultsEl.style.display = "none";

    tableBody.innerHTML = "";

    try {
        const results = await fetchData(`${BASE_URL}/api/admin/results-list/`);
        if (!results || results.length === 0) {
            if (loadingEl) loadingEl.style.display = "none";
            if (noResultsEl) noResultsEl.style.display = "block";
            return;
        }

        results.forEach(r => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${r.username || "—"}</td>
                <td>${r.email || "—"}</td>
                <td>${r.quiz || "—"}</td>
                <td>${r.score} / ${r.total_questions}</td>
                <td>${r.percentage}%</td>
                <td>${new Date(r.created_at).toLocaleString()}</td>
            `;
            tableBody.appendChild(row);
        });

        if (loadingEl) loadingEl.style.display = "none";
        if (resultsContainer) resultsContainer.style.display = "block";
    } catch (err) {
        console.error("Error loading results:", err);
        if (loadingEl) loadingEl.style.display = "none";
        if (errorEl) {
            errorEl.querySelector("p").textContent = "Failed to load data. Please try again.";
            errorEl.style.display = "block";
        }
    }
}

// --- Auto-refresh after deletion ---
document.addEventListener('click', async function(event) {
    if (event.target.matches('.delete-btn')) {
        const id = event.target.dataset.id;
        const row = event.target.closest('tr');
        let url;

        if (window.location.pathname.includes('manage-users.html')) {
            url = `${BASE_URL}/api/users/${id}/`;
        } else if (window.location.pathname.includes('manage-quiz.html')) {
            url = `${BASE_URL}/api/question/${id}/`;
        }

        if (url && confirm('Are you sure you want to delete this item?')) {
            try {
                await fetchData(url, { method: 'DELETE' });
                row.remove();
                console.log(`Item ${id} deleted successfully.`);
                if (window.location.pathname.includes('manage-users.html')) loadUsers();
                if (window.location.pathname.includes('manage-quiz.html')) loadQuestions();
            } catch (error) {
                alert(`Failed to delete item: ${error.message}`);
            }
        }
    }
});

// --- Logout ---
document.getElementById("logout")?.addEventListener("click", () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("isAdmin");
    window.location.href = "login.html";
});

// --- Add new question ---
document.getElementById("addQuestionForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
        question_text: formData.get("question"),
        option_a: formData.get("optionA"),
        option_b: formData.get("optionB"),
        option_c: formData.get("optionC"),
        option_d: formData.get("optionD"),
        correct_answer: formData.get("correctAnswer"),
        category: formData.get("category")
    };

    try {
        await fetchData(`${BASE_URL}/api/questions/`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
        e.target.reset();
        loadQuestions(); // Refresh the list
        alert("Question added successfully!");
    } catch (error) {
        alert(`Failed to add question: ${error.message}`);
    }
});

// --- Auto-detect page and load data ---
document.addEventListener("DOMContentLoaded", () => {
    const path = window.location.pathname;
    if (path.includes("admin-dashboard.html")) loadDashboardCounts();
    if (path.includes("manage-users.html")) loadUsers();
    if (path.includes("manage-quiz.html")) loadQuestions();
    if (path.includes("admin-results.html")) loadResults();
});
