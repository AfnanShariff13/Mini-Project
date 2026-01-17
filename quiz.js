// quiz.js - One question at a time quiz with timer and feedback
(function() {
  // DOM elements
  const categorySelect = document.getElementById('categorySelect');
  const loadBtn = document.getElementById('loadBtn');
  const timerContainer = document.getElementById('timerContainer');
  const timerFill = document.getElementById('timerFill');
  const timeLeftSpan = document.getElementById('timeLeft');
  const questionDisplay = document.getElementById('questionDisplay');
  const currentQNum = document.getElementById('currentQNum');
  const totalQNum = document.getElementById('totalQNum');
  const singleQuestion = document.getElementById('singleQuestion');
  const feedbackBox = document.getElementById('feedbackBox');
  const feedbackText = document.getElementById('feedbackText');
  const finalResults = document.getElementById('finalResults');
  const finalScore = document.getElementById('finalScore');
  const restartBtn = document.getElementById('restartBtn');
  const initialState = document.getElementById('initialState');

  // Quiz state variables
  let questions = [];
  let currentQuestionIndex = 0;
  let score = 0;
  let timerInterval = null;
  let timeLeft = 30;

  // Helper function to make authenticated fetch requests
  async function authenticatedFetch(url, options = {}) {
    const accessToken = localStorage.getItem('accessToken');
    const headers = { ...options.headers };
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    let response = await fetch(url, { ...options, headers });

    // If 401 Unauthorized, try to refresh token
    if (response.status === 401) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const refreshResponse = await fetch('http://127.0.0.1:8000/api/token/refresh/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh: refreshToken })
          });

          if (refreshResponse.ok) {
            const refreshData = await refreshResponse.json();
            localStorage.setItem('accessToken', refreshData.access);

            // Retry the original request with new token
            headers['Authorization'] = `Bearer ${refreshData.access}`;
            response = await fetch(url, { ...options, headers });
          } else {
            // Refresh failed, redirect to login
            window.location.href = 'login.html';
            return;
          }
        } catch (e) {
          console.error('Token refresh failed', e);
          window.location.href = 'login.html';
          return;
        }
      } else {
        // No refresh token, redirect to login
        window.location.href = 'login.html';
        return;
      }
    }

    return response;
  }

  // Fetch categories from backend
  async function fetchCategories() {
    try {
      const resp = await authenticatedFetch('http://127.0.0.1:8000/api/categories/');
      const data = resp.ok ? await resp.json() : [];
      categorySelect.innerHTML = '<option value="">Choose a category</option>' + data.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    } catch (e) {
      console.error('Failed to fetch categories', e);
      categorySelect.innerHTML = '<option value="">Failed to load</option>';
    }
  }

  // Load questions for selected category
  async function loadQuestionsForCategory(categoryId) {
    if (!categoryId) return;

    try {
      const resp = await authenticatedFetch(`http://127.0.0.1:8000/api/questions/${categoryId}/`);
      questions = resp.ok ? await resp.json() : [];

      if (!questions || questions.length === 0) {
        alert('No questions found for this category.');
        return;
      }

      // Initialize quiz state
      currentQuestionIndex = 0;
      score = 0;
      timeLeft = 30;

      // Hide initial state and show quiz
      initialState.style.display = 'none';
      timerContainer.style.display = 'block';
      questionDisplay.style.display = 'block';
      feedbackBox.style.display = 'none';
      finalResults.style.display = 'none';

      // Update total questions display
      totalQNum.textContent = questions.length;

      // Start the quiz with first question
      showCurrentQuestion();
      startTimer();

    } catch (e) {
      console.error('Failed to load questions', e);
      alert('Error loading questions.');
    }
  }

  // Display the current question
  function showCurrentQuestion() {
    const q = questions[currentQuestionIndex];
    currentQNum.textContent = currentQuestionIndex + 1;

    // Build question HTML
    const text = q.question_text || q.question || '';
    const options = {
      A: q.option_a || (q.options && q.options.A) || '',
      B: q.option_b || (q.options && q.options.B) || '',
      C: q.option_c || (q.options && q.options.C) || '',
      D: q.option_d || (q.options && q.options.D) || ''
    };

    singleQuestion.innerHTML = `
      <div class="question-text">${text}</div>
      <div class="options">
        <label><input type="radio" name="answer" value="A"> A. ${options.A}</label>
        <label><input type="radio" name="answer" value="B"> B. ${options.B}</label>
        <label><input type="radio" name="answer" value="C"> C. ${options.C}</label>
        <label><input type="radio" name="answer" value="D"> D. ${options.D}</label>
      </div>
    `;

    // Add event listeners to options
    const optionInputs = singleQuestion.querySelectorAll('input[name="answer"]');
    optionInputs.forEach(input => {
      input.addEventListener('change', handleAnswerSelection);
    });
  }

  // Handle when user selects an answer
  function handleAnswerSelection(event) {
    const selectedValue = event.target.value;
    const q = questions[currentQuestionIndex];
    const correctAnswer = q.correct_answer || q.correctAnswer || '';

    // Check if answer is correct
    if (selectedValue.toLowerCase() === correctAnswer.toLowerCase()) {
      // Correct answer - proceed to next question
      score++;
      nextQuestion();
    } else {
      // Wrong answer - show correct answer and proceed
      const options = {
        A: q.option_a || (q.options && q.options.A) || '',
        B: q.option_b || (q.options && q.options.B) || '',
        C: q.option_c || (q.options && q.options.C) || '',
        D: q.option_d || (q.options && q.options.D) || ''
      };
      const correctOption = options[correctAnswer.toUpperCase()] || 'Unknown';
      feedbackText.textContent = `❌ Wrong! The correct answer is: ${correctAnswer.toUpperCase()}. ${correctOption}`;
      feedbackBox.style.display = 'block';

      // Proceed to next question after showing correct answer
      setTimeout(() => {
        feedbackBox.style.display = 'none';
        nextQuestion();
      }, 3000);
    }
  }

  // Move to next question or end quiz
  function nextQuestion() {
    currentQuestionIndex++;

    if (currentQuestionIndex < questions.length) {
      // Reset timer and show next question
      resetTimer();
      showCurrentQuestion();
    } else {
      // Quiz complete
      endQuiz();
    }
  }

  // Start the 30-second timer
  function startTimer() {
    timeLeft = 30;
    updateTimerDisplay();

    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimerDisplay();

      if (timeLeft <= 0) {
        // Time's up - move to next question
        clearInterval(timerInterval);
        nextQuestion();
      }
    }, 1000);
  }

  // Reset timer for next question
  function resetTimer() {
    clearInterval(timerInterval);
    timeLeft = 30;
    updateTimerDisplay();
    startTimer();
  }

  // Update timer display and progress bar
  function updateTimerDisplay() {
    timeLeftSpan.textContent = timeLeft;
    const circumference = 2 * Math.PI * 30; // radius is 30
    const offset = circumference - (timeLeft / 30) * circumference;
    timerFill.style.strokeDashoffset = offset;
  }

  // End the quiz and show results
  function endQuiz() {
    clearInterval(timerInterval);

    // Hide quiz elements
    timerContainer.style.display = 'none';
    questionDisplay.style.display = 'none';
    feedbackBox.style.display = 'none';

    // Show final results
    const total = questions.length;
    const percent = Math.round((score / total) * 100);
    finalScore.textContent = `Your score: ${score}/${total} (${percent}%)`;
    finalResults.style.display = 'block';

    // Send result to backend
    sendResultToBackend(score, total);
  }

  // Send quiz result to backend
  async function sendResultToBackend(score, total) {
    const accessToken = localStorage.getItem('accessToken');
    try {
      const payload = { score, total_questions: total, quiz_id: categorySelect.value };
      const headers = { 'Content-Type': 'application/json' };
      if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;
      const resp = await fetch('http://127.0.0.1:8000/api/results/', { method: 'POST', headers, body: JSON.stringify(payload) });
      if (!resp.ok) console.warn('Failed to save result to server', await resp.text());
    } catch (e) {
      console.error('Failed to send result', e);
    }
  }

  // Event listeners
  loadBtn.addEventListener('click', function() {
    const cat = categorySelect.value;
    loadQuestionsForCategory(cat);
  });

  restartBtn.addEventListener('click', function() {
    // Reset to initial state
    finalResults.style.display = 'none';
    initialState.style.display = 'block';
    categorySelect.value = '';
  });

  // Initial load
  fetchCategories();
})();
