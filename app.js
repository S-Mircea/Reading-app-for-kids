// Reading Adventure App - JavaScript

// State Management
let currentScreen = 'welcome';
let points = 1250;
let currentQuizQuestion = 1;
let quizScore = 0;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Start button handler
    const startBtn = document.getElementById('start-btn');
    if (startBtn) {
        startBtn.addEventListener('click', function() {
            navigateToScreen('home');
            document.getElementById('navbar').style.display = 'block';
        });
    }

    // Navigation button handlers
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const screen = this.dataset.screen;
            navigateToScreen(screen);

            // Update active nav button
            navBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Filter tab handlers
    const filterTabs = document.querySelectorAll('.filter-tab');
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            filterTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            // Add animation effect
            animateBooks();
        });
    });

    // Quiz option handlers
    const quizOptions = document.querySelectorAll('.quiz-option');
    quizOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove selected from all options
            quizOptions.forEach(opt => opt.classList.remove('quiz-option-selected'));
            // Add selected to clicked option
            this.classList.add('quiz-option-selected');
        });
    });

    // Quiz submit handler
    const quizSubmit = document.querySelector('.quiz-submit');
    if (quizSubmit) {
        quizSubmit.addEventListener('click', submitQuizAnswer);
    }

    // Interactive word handlers
    const interactiveWords = document.querySelectorAll('.interactive-word');
    interactiveWords.forEach(word => {
        word.addEventListener('click', function() {
            const definition = this.dataset.definition;
            showDefinitionPopup(definition);
        });
    });

    // Choice button handlers
    const choiceBtns = document.querySelectorAll('.choice-btn');
    choiceBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            choiceBtns.forEach(b => b.classList.remove('choice-selected'));
            this.classList.add('choice-selected');

            // Show feedback
            showChoiceFeedback();
        });
    });

    // Toggle handlers for settings
    const toggleInputs = document.querySelectorAll('.toggle input');
    toggleInputs.forEach(input => {
        input.addEventListener('change', function() {
            playSound('toggle');
        });
    });

    // Book card hover effects
    addBookCardEffects();

    // Animate elements on load
    animateOnLoad();

    // Start button data-screen handlers
    const screenBtns = document.querySelectorAll('[data-screen]');
    screenBtns.forEach(btn => {
        if (!btn.classList.contains('nav-btn')) {
            btn.addEventListener('click', function() {
                const screen = this.dataset.screen;
                navigateToScreen(screen);
            });
        }
    });
}

// Navigation
function navigateToScreen(screenName) {
    // Hide all screens
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        screen.classList.remove('active');
    });

    // Show selected screen
    const targetScreen = document.getElementById(screenName + '-screen');
    if (targetScreen) {
        targetScreen.classList.add('active');
        currentScreen = screenName;

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Play transition sound
        playSound('transition');

        // Add entrance animation
        targetScreen.style.animation = 'none';
        setTimeout(() => {
            targetScreen.style.animation = 'fadeIn 0.5s ease';
        }, 10);
    }
}

// Quiz Functions
function submitQuizAnswer() {
    const selectedOption = document.querySelector('.quiz-option-selected');

    if (!selectedOption) {
        showNotification('Please select an answer!', 'warning');
        return;
    }

    // Check if answer is correct (option B is correct in this example)
    const isCorrect = selectedOption.querySelector('.option-letter').textContent === 'B';

    if (isCorrect) {
        selectedOption.style.background = 'linear-gradient(135deg, #00cc66, #00ff88)';
        selectedOption.style.borderColor = '#00cc66';
        showNotification('Correct! Great job! 🎉', 'success');
        quizScore += 20;
        addPoints(20);
    } else {
        selectedOption.style.background = 'linear-gradient(135deg, #ff4444, #ff6666)';
        selectedOption.style.borderColor = '#ff4444';
        showNotification('Not quite! Try again! 💪', 'error');
    }

    // Disable all options after answer
    const quizOptions = document.querySelectorAll('.quiz-option');
    quizOptions.forEach(option => {
        option.style.pointerEvents = 'none';
    });

    // Move to next question after delay
    setTimeout(() => {
        if (currentQuizQuestion < 5) {
            currentQuizQuestion++;
            // In a real app, load next question here
            showNotification('Loading next question...', 'info');
            setTimeout(() => {
                // Reset for demo
                quizOptions.forEach(option => {
                    option.classList.remove('quiz-option-selected');
                    option.style.background = '';
                    option.style.borderColor = '';
                    option.style.pointerEvents = '';
                });
                updateQuizProgress();
            }, 1500);
        } else {
            // Quiz complete
            setTimeout(() => {
                showQuizResults();
            }, 1500);
        }
    }, 2000);
}

function updateQuizProgress() {
    const progressBar = document.querySelector('.quiz-progress-fill');
    const progress = (currentQuizQuestion / 5) * 100;
    if (progressBar) {
        progressBar.style.width = progress + '%';
    }

    const questionText = document.querySelector('.quiz-questions');
    if (questionText) {
        questionText.textContent = `Question ${currentQuizQuestion} of 5`;
    }
}

function showQuizResults() {
    const quizActive = document.getElementById('quiz-active');
    const quizResult = document.getElementById('quiz-result');

    if (quizActive && quizResult) {
        quizActive.style.display = 'none';
        quizResult.style.display = 'block';
        playSound('success');
        createConfetti();
    }
}

// Points System
function addPoints(amount) {
    points += amount;
    const pointsDisplay = document.getElementById('total-points');
    if (pointsDisplay) {
        // Animate points increase
        animateNumber(pointsDisplay, points - amount, points, 1000);
    }
    playSound('points');
}

function animateNumber(element, start, end, duration) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, 16);
}

// Notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = 'notification notification-' + type;
    notification.textContent = message;

    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#00cc66' : type === 'error' ? '#ff4444' : type === 'warning' ? '#ffaa00' : '#667eea'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 15px;
        font-weight: bold;
        z-index: 10000;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        animation: slideInRight 0.5s ease, slideOutRight 0.5s ease 2.5s;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Definition Popup
function showDefinitionPopup(definition) {
    const popup = document.createElement('div');
    popup.className = 'definition-popup';
    popup.innerHTML = `
        <div class="definition-content">
            <h3>Definition</h3>
            <p>${definition}</p>
            <button class="btn btn-primary btn-small" onclick="this.parentElement.parentElement.remove()">Got it!</button>
        </div>
    `;

    popup.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        animation: fadeIn 0.3s ease;
    `;

    const content = popup.querySelector('.definition-content');
    content.style.cssText = `
        background: white;
        padding: 2rem;
        border-radius: 20px;
        max-width: 400px;
        text-align: center;
        animation: pop 0.5s ease;
    `;

    document.body.appendChild(popup);
    playSound('popup');

    popup.addEventListener('click', function(e) {
        if (e.target === popup) {
            popup.remove();
        }
    });
}

// Choice Feedback
function showChoiceFeedback() {
    showNotification('Great choice! The story continues...', 'success');
    playSound('choice');
}

// Book Card Effects
function addBookCardEffects() {
    const bookCards = document.querySelectorAll('.book-card');
    bookCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Animate Books
function animateBooks() {
    const bookCards = document.querySelectorAll('.book-card');
    bookCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';

        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Animate On Load
function animateOnLoad() {
    // Animate feature cards
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';

        setTimeout(() => {
            card.style.transition = 'all 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 500 + (index * 150));
    });
}

// Sound Effects (placeholder - visual feedback instead)
function playSound(type) {
    // In a real app, this would play actual sounds
    // For now, we'll just add a visual pulse effect to give feedback

    switch(type) {
        case 'transition':
            console.log('🎵 Transition sound');
            break;
        case 'points':
            console.log('⭐ Points sound');
            animatePointsDisplay();
            break;
        case 'success':
            console.log('🎉 Success sound');
            break;
        case 'popup':
            console.log('💬 Popup sound');
            break;
        case 'choice':
            console.log('✅ Choice sound');
            break;
        case 'toggle':
            console.log('🔘 Toggle sound');
            break;
        default:
            console.log('🔊 Generic sound');
    }
}

function animatePointsDisplay() {
    const pointsDisplay = document.querySelector('.points-display');
    if (pointsDisplay) {
        pointsDisplay.style.animation = 'none';
        setTimeout(() => {
            pointsDisplay.style.animation = 'pulse 0.5s ease';
        }, 10);
    }
}

// Confetti Effect
function createConfetti() {
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe', '#43e97b', '#38f9d7'];
    const confettiCount = 50;

    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            top: -10px;
            left: ${Math.random() * 100}%;
            opacity: 1;
            transform: rotate(${Math.random() * 360}deg);
            z-index: 10001;
            pointer-events: none;
        `;

        document.body.appendChild(confetti);

        const duration = 2000 + Math.random() * 1000;
        const fallDistance = window.innerHeight + 100;
        const sway = (Math.random() - 0.5) * 200;

        confetti.animate([
            {
                transform: `translateY(0) translateX(0) rotate(0deg)`,
                opacity: 1
            },
            {
                transform: `translateY(${fallDistance}px) translateX(${sway}px) rotate(${Math.random() * 720}deg)`,
                opacity: 0
            }
        ], {
            duration: duration,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        });

        setTimeout(() => {
            confetti.remove();
        }, duration);
    }
}

// Reading Time Tracker
let readingStartTime = null;
let totalReadingTime = 0;

function startReadingTimer() {
    readingStartTime = Date.now();
}

function stopReadingTimer() {
    if (readingStartTime) {
        const sessionTime = Math.floor((Date.now() - readingStartTime) / 1000);
        totalReadingTime += sessionTime;
        readingStartTime = null;

        // Update UI if needed
        updateReadingStats();
    }
}

function updateReadingStats() {
    const minutes = Math.floor(totalReadingTime / 60);
    console.log(`Total reading time: ${minutes} minutes`);
    // Update any reading time displays in the UI
}

// Auto-save Progress
function saveProgress() {
    const progressData = {
        points: points,
        currentScreen: currentScreen,
        totalReadingTime: totalReadingTime,
        timestamp: Date.now()
    };

    // In a real app, this would save to localStorage or a backend
    localStorage.setItem('readingAdventureProgress', JSON.stringify(progressData));
    console.log('Progress saved!', progressData);
}

// Load Progress
function loadProgress() {
    const savedData = localStorage.getItem('readingAdventureProgress');
    if (savedData) {
        const progressData = JSON.parse(savedData);
        points = progressData.points || 1250;
        totalReadingTime = progressData.totalReadingTime || 0;

        const pointsDisplay = document.getElementById('total-points');
        if (pointsDisplay) {
            pointsDisplay.textContent = points;
        }

        console.log('Progress loaded!', progressData);
    }
}

// Auto-save every 30 seconds
setInterval(saveProgress, 30000);

// Load progress on startup
window.addEventListener('load', loadProgress);

// Additional Interactive Features

// Search functionality
const searchInput = document.querySelector('.search-input');
if (searchInput) {
    searchInput.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        filterBooks(searchTerm);
    });
}

function filterBooks(searchTerm) {
    const bookCards = document.querySelectorAll('.book-card');
    bookCards.forEach(card => {
        const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
        const author = card.querySelector('.book-author')?.textContent.toLowerCase() || '';

        if (title.includes(searchTerm) || author.includes(searchTerm)) {
            card.style.display = 'block';
            card.style.animation = 'fadeIn 0.5s ease';
        } else {
            card.style.display = 'none';
        }
    });
}

// Streak Counter
function updateStreak() {
    const today = new Date().toDateString();
    const lastVisit = localStorage.getItem('lastVisitDate');

    if (lastVisit !== today) {
        localStorage.setItem('lastVisitDate', today);
        // In a real app, update streak counter
        showNotification('Daily streak updated! 🔥', 'success');
    }
}

updateStreak();

// Achievement Unlocks
function checkAchievements() {
    // Check for various achievements
    if (points >= 1000 && !localStorage.getItem('achievement_1000_points')) {
        unlockAchievement('Star Collector', 'Earned 1000 points!', '⭐');
        localStorage.setItem('achievement_1000_points', 'true');
    }
}

function unlockAchievement(name, description, icon) {
    const achievement = document.createElement('div');
    achievement.className = 'achievement-popup';
    achievement.innerHTML = `
        <div class="achievement-content">
            <div class="achievement-icon">${icon}</div>
            <h3>Achievement Unlocked!</h3>
            <h2>${name}</h2>
            <p>${description}</p>
        </div>
    `;

    achievement.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 3rem;
        border-radius: 30px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        z-index: 10000;
        text-align: center;
        animation: pop 0.5s ease;
    `;

    document.body.appendChild(achievement);
    playSound('success');
    createConfetti();

    setTimeout(() => {
        achievement.style.animation = 'fadeOut 0.5s ease';
        setTimeout(() => {
            achievement.remove();
        }, 500);
    }, 3000);
}

// Check achievements periodically
setInterval(checkAchievements, 5000);

// Keyboard Navigation
document.addEventListener('keydown', function(e) {
    // Left arrow - previous
    if (e.key === 'ArrowLeft') {
        const prevBtn = document.querySelector('.story-controls .btn-secondary:first-child');
        if (prevBtn && !prevBtn.disabled) {
            prevBtn.click();
        }
    }

    // Right arrow - next
    if (e.key === 'ArrowRight') {
        const nextBtn = document.querySelector('.story-controls .btn-primary:last-child');
        if (nextBtn) {
            nextBtn.click();
        }
    }

    // Escape - close popups
    if (e.key === 'Escape') {
        const popup = document.querySelector('.definition-popup');
        if (popup) {
            popup.remove();
        }
    }
});

// Add CSS for animations that aren't in the stylesheet
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }

    @keyframes fadeOut {
        from {
            opacity: 1;
        }
        to {
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

console.log('📚 Reading Adventure App initialized! Happy reading! ✨');
