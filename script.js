document.addEventListener('DOMContentLoaded', function() {
    const proceedBtn = document.getElementById('proceedBtn');
    const signupBtn = document.getElementById('signupBtn');
    const welcomeContainer = document.querySelector('.welcome-container');
    const mainTitle = document.getElementById('mainTitle');
    const tagline = document.querySelector('.tagline');
    const aboutBtn = document.getElementById('aboutBtn');
    const contactBtn = document.getElementById('contactBtn');

    const fullText = "Welcome to the Interactive"
    <br>
    "Online Quiz Platform";
    let index = 0;

    // Typing animation function
    function typeText() {
        if (index <= fullText.length) {
            mainTitle.innerHTML = fullText.slice(0, index);
            index++;
            setTimeout(typeText, 100); // Typing speed: 100ms per character
        } else {
            // After typing is complete, show tagline
            setTimeout(() => {
                tagline.style.opacity = '1';
            }, 500);
        }
    }

    // Start typing animation after a short delay
    setTimeout(typeText, 500);

    // Add click event listener to the proceed button
    proceedBtn.addEventListener('click', function() {
        // Add fade-out class to trigger animation
        welcomeContainer.classList.add('fade-out');

        // Wait for animation to complete, then redirect
        setTimeout(function() {
            window.location.href = 'login.html';
        }, 1000); // Match the animation duration (1s)
    });

    // Add some interactive effects
    proceedBtn.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px) scale(1.05)';
    });

    proceedBtn.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });

    // Add click event listener to the signup button
    signupBtn.addEventListener('click', function() {
        // Add fade-out class to trigger animation
        welcomeContainer.classList.add('fade-out');

        // Wait for animation to complete, then redirect
        setTimeout(function() {
            window.location.href = 'signup.html';
        }, 1000); // Match the animation duration (1s)
    });

    // Add some interactive effects for signup button
    signupBtn.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px) scale(1.05)';
    });

    signupBtn.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });

    // Optional: Add keyboard support
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            proceedBtn.click();
        }
    });

    // Navigation button event listeners
    aboutBtn.addEventListener('click', function() {
        // Add fade-out class to trigger animation
        welcomeContainer.classList.add('fade-out');

        // Wait for animation to complete, then show alert
        setTimeout(function() {
            alert('About Us:\n\nWelcome to the Interactive Online Quiz Platform!\n\nOur platform offers engaging quizzes across various categories including General Knowledge, Mathematics, and Science. Test your knowledge and track your progress!\n\nFeatures:\n- Multiple quiz categories\n- Real-time scoring\n- Progress tracking\n- Admin dashboard for quiz management');
            // Remove fade-out class to reset
            welcomeContainer.classList.remove('fade-out');
        }, 1000); // Match the animation duration (1s)
    });

    contactBtn.addEventListener('click', function() {
        // Add fade-out class to trigger animation
        welcomeContainer.classList.add('fade-out');

        // Wait for animation to complete, then show alert
        setTimeout(function() {
            alert('Contact Us:\n\nEmail: support@quizplatform.com\nPhone: +1 (555) 123-4567\n\nWe\'re here to help! Reach out to us for any questions, feedback, or technical support.');
            // Remove fade-out class to reset
            welcomeContainer.classList.remove('fade-out');
        }, 1000); // Match the animation duration (1s)
    });
});
