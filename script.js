document.addEventListener('DOMContentLoaded', () => {
    // --- Audio Context for Gamified Sounds ---
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    function playSound(type) {
        if (!audioCtx) return;     
        try {
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.01);

            if (type === 'correct') {
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
            } else if (type === 'wrong') {
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(164.81, audioCtx.currentTime); // E3
            } else if (type === 'achievement') {
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(261.63, audioCtx.currentTime); // C4
                setTimeout(() => oscillator.frequency.setValueAtTime(329.63, audioCtx.currentTime + 0.1), 100);
                setTimeout(() => oscillator.frequency.setValueAtTime(392.00, audioCtx.currentTime + 0.2), 200);
            }
            gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.5);
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.5);
        } catch (error) {
            console.log("Could not play sound:", error);
        }
    }

    // --- Elements ---
    const pages = document.querySelectorAll('.page');
    const navUl = document.getElementById('nav-ul');
    const logo = document.querySelector('.logo');
    const header = document.querySelector('header');
    const hamburgerMenu = document.getElementById('hamburger-menu');
    const quizModal = document.getElementById('quiz-modal');
    const editProfileModal = document.getElementById('edit-profile-modal');
    const analyticsModal = document.getElementById('analytics-modal');
    const createQuizBtn = document.getElementById('create-quiz-btn');
    const closeModalBtns = document.querySelectorAll('.close-modal');
    const loginError = document.getElementById('login-error');
    const signupError = document.getElementById('signup-error');
    
    // --- App State & Data ---
    let users = [
        { "username": "player", "password": "player", "accountType": "player", "name": "Alex Ryder", "bio": "Just trying to be a bit more green!", "sex": "Male", "profilePicture": "https://placehold.co/120x120/00C49A/1E2D2B?text=A", "xp": 750, "ecoCoins": 1200, "loginStreak": 3, "lastActivityDate": "2025-08-31", "badges": ["Recycling Rookie", "E-Waste Expert"], "achievements": ["firstQuiz", "perfectScore", "ecoCollector"], "makerAchievements": [], "friends": ["greenwarrior"], "quizzesPlayed": [{title: 'q1', percentage: 100, season: 1, score: 5}, {title: 'q2', percentage: 100, season: 2, score: 1}, {title: 'q4', percentage: 90, season: 2, score: 1}], "lastLogin": null, reports: 0 },
        { "username": "quizmaster", "password": "quizmaster", "accountType": "maker", "name": "Dr. Wattson", "bio": "Creating quizzes to spark change.", "sex": "Prefer not to say", "profilePicture": "https://placehold.co/120x120/6A1B9A/FFFFFF?text=Q", "xp": 0, "ecoCoins": 0, "loginStreak": 0, "lastActivityDate": null, "badges": [], "achievements": [], "makerAchievements": ["firstCreation"], "friends": [], "quizzesPlayed": [], "lastLogin": null, reports: 0 },
        { "username": "greenwarrior", "password": "password", "accountType": "player", "name": "Greta", "bio": "Eco-warrior in training.", "sex": "Female", "profilePicture": "https://placehold.co/120x120/FFC107/1E2D2B?text=G", "xp": 180, "ecoCoins": 300, "loginStreak": 5, "lastActivityDate": "2025-09-01", "badges": ["Recycling Rookie"], "achievements": ["firstQuiz", "loginStreak5"], "makerAchievements": [], "friends": ["player"], "quizzesPlayed": [{title: 'q1', percentage: 50, season: 1, score: 2}], "lastLogin": null, reports: 1 },
        { "username": "ecofriend", "password": "password", "accountType": "player", "name": "Sam", "bio": "", "sex": "Prefer not to say", "profilePicture": "", "xp": 2500, "ecoCoins": 550, "loginStreak": 0, "lastActivityDate": "2025-08-20", "badges": ["Recycling Rookie"], "achievements": ["firstQuiz", "ecoWarrior"], "makerAchievements": [], "friends": [], "quizzesPlayed": [{title: 'q1', percentage: 80, season: 3, score: 4}, {title: 'q5', percentage: 100, season: 3, score: 1}], "lastLogin": null, reports: 0 },
        { "username": "recyclepro", "password": "password", "accountType": "maker", "name": "Isla Verde", "bio": "Turning trash into trivia.", "sex": "Female", "profilePicture": "https://placehold.co/120x120/D84315/FFFFFF?text=I", "xp": 0, "ecoCoins": 0, "loginStreak": 0, "lastActivityDate": null, "badges": [], "achievements": [], "makerAchievements": [], "friends": [], "quizzesPlayed": [], "lastLogin": null, reports: 0 }
    ];
    let quizzes = [
        { 
            id: "q1", author: "quizmaster", title: "The Basics of E-Waste", category: "General Knowledge", isWeeklyChallenge: true, plays: [{user: 'player', percentage: 100}, {user: 'greenwarrior', percentage: 50}], ratings: [], comments: [], 
            questions: [
                { question: "Which of these is NOT considered e-waste?", options: ["Smartphone", "Plastic Bottle", "Laptop", "Television"], answer: "Plastic Bottle", explanation: "Plastic bottles are common recyclables but don't contain electronic components, so they aren't classified as e-waste." },
                { question: "What toxic substance can be found in old CRT monitors?", options: ["Mercury", "Lead", "Arsenic", "Cadmium"], answer: "Lead", explanation: "Older CRT (cathode ray tube) monitors and televisions can contain several pounds of lead, which is highly toxic." },
                { question: "E-waste is the world's fastest-growing domestic waste stream. True or False?", options: ["True", "False"], answer: "True", explanation: "Due to rapid technological advancement and consumer demand, e-waste grows significantly faster than other types of municipal waste." },
                { question: "What does the term 'urban mining' refer to?", options: ["Mining for coal under cities", "A new video game", "Recovering precious metals from e-waste", "Digging for old artifacts in landfills"], answer: "Recovering precious metals from e-waste", explanation: "'Urban mining' is the process of reclaiming valuable raw materials from used products, buildings, and waste, including precious metals from electronics." },
                { question: "Which continent is often a destination for illegal e-waste dumping?", options: ["Antarctica", "Europe", "Africa", "Australia"], answer: "Africa", explanation: "Unfortunately, large quantities of e-waste are illegally exported to countries in Africa and Asia, leading to severe environmental and health problems." }
            ] 
        },
        { id: "q2", author: "recyclepro", title: "Recycling Old Phones", category: "Recycling Facts", isWeeklyChallenge: false, plays: [{user: 'player', percentage: 100}], ratings: [], comments: [], questions: [ { question: "What valuable metal is commonly recovered from mobile phones?", options: ["Gold", "Silver", "Platinum", "All of the above"], answer: "All of the above", explanation: "Mobile phones contain small amounts of precious metals like gold, silver, platinum, and palladium, making them valuable to recycle." } ] },
        { id: "q3", author: "recyclepro", title: "Battery Disposal 101", category: "Safety", isSpecial: false, isWeeklyChallenge: false, plays: [], ratings: [], comments: [], questions: [ { question: "Why shouldn't you throw lithium-ion batteries in the regular trash?", options: ["They are biodegradable", "They can cause fires", "They are not valuable", "They are too heavy"], answer: "They can cause fires", explanation: "Lithium-ion batteries can short-circuit and ignite if damaged in trash compactors, causing dangerous fires at waste facilities." } ] },
        { id: "q4", author: "quizmaster", title: "Understanding E-Waste Labels", category: "General Knowledge", isWeeklyChallenge: false, plays: [{user: 'player', percentage: 90}], ratings: [], comments: [], questions: [ { question: "What does the 'WEEE' symbol (a crossed-out wheeled bin) indicate?", options: ["Do not incinerate", "Do not dispose of in regular trash", "Contains recyclable plastic", "Handle with care"], answer: "Do not dispose of in regular trash", explanation: "The WEEE (Waste Electrical and Electronic Equipment) directive symbol indicates that the item should be disposed of separately from household waste for proper treatment and recycling." } ] },
        { id: "q5", author: "recyclepro", title: "Global E-Waste Stats", category: "Recycling Facts", isWeeklyChallenge: false, plays: [], ratings: [], comments: [], questions: [ { question: "Approximately what percentage of global e-waste is properly recycled?", options: ["Less than 20%", "Around 40%", "Around 60%", "More than 80%"], answer: "Less than 20%", explanation: "Sadly, only about 17.4% of the world's e-waste is documented as being collected and properly recycled, highlighting a major environmental challenge." } ] },
        { 
            id: "q6", author: "quizmaster", title: "Pinoy E-Waste Focus", category: "Local Laws & Recycling", isWeeklyChallenge: false, plays: [], ratings: [], comments: [],
            questions: [
                { question: "What is the official title of the Philippine law RA 9003?", options: ["Clean Air Act", "Toxic Substances Control Act", "Ecological Solid Waste Management Act", "Renewable Energy Act"], answer: "Ecological Solid Waste Management Act", explanation: "RA 9003, or the Ecological Solid Waste Management Act of 2000, is the key legal framework for waste management in the Philippines." }, 
                { question: "In the Philippines, which of these is a common household item classified as e-waste?", options: ["Used cooking oil", "Fluorescent light bulbs", "Glass jars", "Old newspapers"], answer: "Fluorescent light bulbs", explanation: "Fluorescent and CFL bulbs contain small amounts of mercury, a hazardous substance, classifying them as special hazardous waste, often managed under e-waste programs." },
                { question: "What is the primary goal of RA 9003 regarding waste?", options: ["To ship all waste overseas", "To burn all collected waste", "To encourage waste reduction and recycling", "To privatize all landfills"], answer: "To encourage waste reduction and recycling", explanation: "The law emphasizes the '3Rs' (Reduce, Reuse, Recycle) to significantly decrease the amount of waste that ends up in landfills." }
            ] 
        }
    ];
    const socialFeedData = [
        "<strong>greenwarrior</strong> unlocked the 'Consistent Recycler' achievement! 🏆",
        "<strong>player</strong> just scored a perfect 100% on the 'Recycling Old Phones' quiz! ⭐",
        "<strong>ecofriend</strong> became an 'Eco-Hero'! Congratulations! 🛡️",
        "A new Weekly Challenge is now available! Play now for 3x XP!"
    ];
    const funFacts = [
        "Only 17.4% of global e-waste is documented to be collected and properly recycled.",
        "E-waste is the fastest-growing domestic waste stream in the world.",
        "Recycling one million laptops saves the energy equivalent to the electricity used by 3,657 US homes in a year.",
        "There is 100 times more gold in a tonne of e-waste than in a tonne of gold ore.",
        "Improper e-waste disposal can release harmful toxins like lead and mercury into the environment."
    ];
    const levelTiers = { 0: "Eco-Beginner", 1: "Eco-Novice", 2: "Eco-Advocate", 3: "Eco-Champion", 4: "Eco-Hero" };
    
    const badgesData = {
        "Recycling Rookie": { name: "Recycling Rookie", icon: "recycling" },
        "E-Waste Expert": { name: "E-Waste Expert", icon: "lightbulb" }
    };
    
    const playerAchievementsData = {
        'firstQuiz': { name: 'Eco-Initiate', description: 'Played your first quiz.', icon: 'play_arrow' },
        'perfectScore': { name: 'Perfecto', description: 'Achieved a 100% score on a quiz.', icon: 'star' },
        'quizStreak': { name: 'Quiz Whiz', description: 'Played 5 quizzes in total.', icon: 'bolt' },
        'loginStreak5': { name: 'Consistent Recycler', description: 'Logged in 5 days in a row.', icon: 'calendar_month' },
        'ecoCollector': { name: 'Coin Collector', description: 'Earned a total of 1000 Eco-Coins.', icon: 'savings' },
        'knowledgeSeeker': { name: 'Knowledge Seeker', description: 'Played a quiz in 3 different categories.', icon: 'psychology' },
        'ecoWarrior': { name: 'Eco-Hero', description: 'Reached Eco-Hero status (Level 5).', icon: 'shield' }
    };
    
    const makerAchievementsData = {
        'firstCreation': { name: 'Quiz Architect', description: 'Created your first quiz.', icon: 'edit' },
        'fiveCreations': { name: 'Content Champion', description: 'Created 5 different quizzes.', icon: 'library_add' },
        'popularQuiz': { name: 'Community Favorite', description: 'One of your quizzes reached 10 plays.', icon: 'groups' }
    };
    
    let currentUser = null;
    let currentQuiz = null;
    let userAnswers = [];
    let currentQuestionIndex = 0;
    let score = 0;
    let currentDashboard = 'player-home';
    let questionTimer;
    let marathonInterval;
    let marathonQuestions = [];
    const seasonEndDate = new Date('2025-10-01T00:00:00');
    
    // --- FUNCTIONS ---

    const showNotification = (message, isAchievement = false) => {
        const container = document.getElementById('notification-container');
        const toast = document.createElement('div');
        toast.className = 'notification-toast';
        toast.innerHTML = message;
        container.appendChild(toast);
        if (isAchievement) playSound('achievement');
        setTimeout(() => { toast.remove(); }, 4000);
    };

    const checkPlayerAchievements = () => {
        if (!currentUser || currentUser.accountType !== 'player') return;
        const grantAchievement = (id) => {
            if (!currentUser.achievements.includes(id)) {
                currentUser.achievements.push(id);
                const achievement = playerAchievementsData[id];
                showNotification(`🏆 Achievement Unlocked: ${achievement.name}!`, true);
            }
        };
        if (currentUser.quizzesPlayed.length >= 1) grantAchievement('firstQuiz');
        if (currentUser.quizzesPlayed.some(q => q.percentage === 100)) grantAchievement('perfectScore');
        if (currentUser.quizzesPlayed.length >= 5) grantAchievement('quizStreak');
        if (currentUser.loginStreak >= 5) grantAchievement('loginStreak5');
        if (currentUser.ecoCoins >= 1000) grantAchievement('ecoCollector');
        const playedQuizIds = currentUser.quizzesPlayed.map(q => q.title);
        const playedCategories = new Set(quizzes.filter(q => playedQuizIds.includes(q.id)).map(q => q.category));
        if (playedCategories.size >= 3) grantAchievement('knowledgeSeeker');
        const level = Math.floor(currentUser.xp / 500);
        if (level >= 4) grantAchievement('ecoWarrior');
    };

    const checkMakerAchievements = () => {
        if (!currentUser || currentUser.accountType !== 'maker') return;
        const grantMakerAchievement = (id) => {
            if (!currentUser.makerAchievements.includes(id)) {
                currentUser.makerAchievements.push(id);
                const achievement = makerAchievementsData[id];
                showNotification(`🏆 Achievement Unlocked: ${achievement.name}!`, true);
            }
        };
        const createdQuizzes = quizzes.filter(q => q.author === currentUser.username);
        if (createdQuizzes.length >= 1) grantMakerAchievement('firstCreation');
        if (createdQuizzes.length >= 5) grantMakerAchievement('fiveCreations');
        if (createdQuizzes.some(q => q.plays.length >= 10)) grantMakerAchievement('popularQuiz');
    };

    const populateProfile = () => {
        if (currentUser && currentUser.accountType === 'player') {
            const levelXp = 500;
            const level = Math.floor(currentUser.xp / levelXp);
            const currentLevelBaseXp = level * levelXp;
            const xpIntoLevel = currentUser.xp - currentLevelBaseXp;
            const xpPercentage = (xpIntoLevel / levelXp) * 100;
            const levelName = levelTiers[level] || `Eco-Master (Lvl ${level+1})`;
            document.getElementById('dashboard-profile-name').textContent = `${currentUser.name || currentUser.username}`;
            document.getElementById('player-level').textContent = levelName;
            document.getElementById('profile-xp').textContent = currentUser.xp;
            document.getElementById('xp-next-level').textContent = currentLevelBaseXp + levelXp;
            document.getElementById('xp-bar').style.width = `${xpPercentage}%`;
            document.querySelector('#eco-coins-display p').textContent = currentUser.ecoCoins;
            document.querySelector('#login-streak-display p').textContent = currentUser.loginStreak;
            
            const badgesContainer = document.querySelector('#profile-badges .badges-container');
            const profileBadgesTitle = document.querySelector('#profile-badges h3');
            badgesContainer.innerHTML = '';
            profileBadgesTitle.textContent = "Recent Achievements";
            
            if (currentUser.achievements && currentUser.achievements.length > 0) {
                currentUser.achievements.slice(-2).reverse().forEach(achId => {
                    const achInfo = playerAchievementsData[achId];
                    if(achInfo) {
                        const badgeEl = document.createElement('div');
                        badgeEl.className = 'badge';
                        badgeEl.innerHTML = `<span class="material-symbols-outlined">${achInfo.icon}</span><p>${achInfo.name}</p>`;
                        badgesContainer.appendChild(badgeEl);
                    }
                });
            } else { badgesContainer.innerHTML = '<p>No achievements yet!</p>'; }
        }
    };

    const populateProfilePage = () => {
         if (!currentUser) return;
         const levelXp = 500;
         const level = Math.floor(currentUser.xp / levelXp);
         const levelName = levelTiers[level] || `Eco-Master (Lvl ${level+1})`;
         const profilePic = document.getElementById('profile-page-picture');
         profilePic.src = currentUser.profilePicture || `https://placehold.co/120x120/1E2D2B/F0F3F5?text=${(currentUser.name || currentUser.username).charAt(0)}`;
         profilePic.onerror = () => { profilePic.src = `https://placehold.co/120x120/1E2D2B/F0F3F5?text=${(currentUser.name || currentUser.username).charAt(0)}`; };
         document.getElementById('profile-page-name').textContent = currentUser.name || currentUser.username;
         document.getElementById('profile-page-bio').textContent = currentUser.bio || 'No bio yet.';
         document.getElementById('profile-page-level').textContent = levelName;
         
         const statsContainer = document.getElementById('profile-stats-card-content');
         const achievementsTab = document.querySelector('.profile-tab[data-tab="achievements"]');
         const historyTab = document.querySelector('.profile-tab[data-tab="history"]');
         
         if (currentUser.accountType === 'player') {
            achievementsTab.style.display = 'block';
            historyTab.style.display = 'block';
            const quizzesPlayed = currentUser.quizzesPlayed.length;
            const totalScore = currentUser.quizzesPlayed.reduce((sum, result) => sum + (result.percentage || 0), 0);
            const averageScore = quizzesPlayed > 0 ? Math.round(totalScore / quizzesPlayed) : 0;
            statsContainer.innerHTML = `
                <div class="card-header"><h2>My Stats</h2></div>
                <div class="stats-grid">
                    <div class="stat-item"><h3>${quizzesPlayed}</h3><p>Quizzes Played</p></div>
                    <div class="stat-item"><h3>${averageScore}%</h3><p>Average Score</p></div>
                </div>`;
         } else {
            achievementsTab.style.display = 'block';
            historyTab.style.display = 'none';
            const createdQuizzes = quizzes.filter(q => q.author === currentUser.username).length;
            statsContainer.innerHTML = `
                <div class="card-header"><h2>My Stats</h2></div>
                <div class="stats-grid">
                    <div class="stat-item"><h3>${createdQuizzes}</h3><p>Quizzes Created</p></div>
                </div>`;
         }
         populateAchievementsTab();
         populateQuizHistoryTab();
         populateFriendsTab();
         showPage('profile-page');
    };
    
    const populateAchievementsTab = () => {
        const achievementsContainer = document.getElementById('tab-achievements');
        achievementsContainer.innerHTML = '<h2>Achievements</h2>';
        const achievementsSource = currentUser.accountType === 'player' ? playerAchievementsData : makerAchievementsData;
        const userAchievements = currentUser.accountType === 'player' ? currentUser.achievements : currentUser.makerAchievements;

        if(userAchievements && userAchievements.length > 0) {
           userAchievements.forEach(achId => {
               const ach = achievementsSource[achId];
               if(ach) {
                   achievementsContainer.innerHTML += `<div class="achievement"><span class="material-symbols-outlined">${ach.icon}</span><div><h3>${ach.name}</h3><p>${ach.description}</p></div></div>`;
               }
           });
        } else {
           achievementsContainer.innerHTML += '<p>No achievements unlocked yet.</p>';
        }
    };
    
    const populateQuizHistoryTab = () => {
        const historyContainer = document.getElementById('tab-history');
        historyContainer.innerHTML = '<h2>Quiz History</h2> <ul class="quiz-history-list"></ul>';
        const list = historyContainer.querySelector('.quiz-history-list');
        if (currentUser.quizzesPlayed && currentUser.quizzesPlayed.length > 0) {
            [...currentUser.quizzesPlayed].reverse().forEach(play => {
                const quizData = quizzes.find(q => q.id === play.title);
                const listItem = document.createElement('li');
                listItem.className = 'quiz-history-item';
                listItem.innerHTML = `
                    <div>
                        <strong>${quizData ? quizData.title : 'Unknown Quiz'}</strong>
                        <small style="display: block; opacity: 0.7;">Season ${play.season || 'N/A'}</small>
                    </div>
                    <span class="quiz-history-item-score">${play.percentage}%</span>
                `;
                list.appendChild(listItem);
            });
        } else {
            list.innerHTML = '<li><p>You have not played any quizzes yet.</p></li>';
        }
    };

    const populateFriendsTab = () => {
        const friendsContainer = document.getElementById('friends-list');
        friendsContainer.innerHTML = '';
        if (currentUser.friends && currentUser.friends.length > 0) {
            currentUser.friends.forEach(friendUsername => {
                const friend = users.find(u => u.username === friendUsername);
                if(friend) {
                    const friendPic = friend.profilePicture || `https://placehold.co/40x40/1E2D2B/F0F3F5?text=${(friend.name || friend.username).charAt(0)}`;
                    friendsContainer.innerHTML += `<div class="friend-item"><img src="${friendPic}"><span>${friend.name || friend.username}</span></div>`;
                }
            });
        } else {
            friendsContainer.innerHTML = '<p>You have not added any friends yet.</p>';
        }
    };

    const startQuiz = (quiz, season = 1) => {
        currentQuiz = { ...quiz, season: season };
        userAnswers = []; currentQuestionIndex = 0; score = 0;
        document.getElementById('quiz-title-display').textContent = currentQuiz.title;
        document.querySelector('#quiz-play-area .question-header').style.display = 'flex';
        document.getElementById('question-container').style.display = 'block';
        document.getElementById('results-container').style.display = 'none';
        document.getElementById('rating-section').style.display = 'none';
        showPage('quiz-play'); displayQuestion();
    };

    const displayQuestion = () => {
        clearInterval(questionTimer);
        const timerDisplay = document.getElementById('question-timer');
        let timeLeft = 15;
        timerDisplay.textContent = timeLeft;
        questionTimer = setInterval(() => {
            timeLeft--;
            timerDisplay.textContent = timeLeft;
            if (timeLeft <= 5) timerDisplay.style.color = '#EF5350';
            if (timeLeft <= 0) { clearInterval(questionTimer); selectAnswer(null, 'timeout'); }
        }, 1000);
        timerDisplay.style.color = '#00B2CA';
        const progress = ((currentQuestionIndex) / currentQuiz.questions.length) * 100;
        document.getElementById('quiz-progress-bar').style.width = `${progress}%`;
        const question = currentQuiz.questions[currentQuestionIndex];
        document.getElementById('question-text').textContent = question.question;
        const optionsContainer = document.getElementById('options-container');
        optionsContainer.innerHTML = '';
        document.getElementById('feedback-text').textContent = '';
        question.options.forEach(option => {
            const button = document.createElement('button');
            button.textContent = option;
            button.classList.add('btn', 'option-btn');
            button.addEventListener('click', () => selectAnswer(button, option));
            optionsContainer.appendChild(button);
        });
    };

    const selectAnswer = (button, selectedOption) => {
        clearInterval(questionTimer);
        const correctAnswer = currentQuiz.questions[currentQuestionIndex].answer;
        userAnswers.push(selectedOption || 'timeout');
        document.querySelectorAll('#quiz-play .option-btn').forEach(opt => opt.disabled = true);
        if (selectedOption === correctAnswer) {
            score++;
            if(button) button.classList.add('correct');
            document.getElementById('feedback-text').textContent = "Correct!";
            document.getElementById('feedback-text').style.color = '#66BB6A';
            playSound('correct');
        } else {
            if(button) button.classList.add('wrong');
            document.getElementById('feedback-text').textContent = `Incorrect!`;
            document.getElementById('feedback-text').style.color = '#EF5350';
            playSound('wrong');
        }
        setTimeout(() => {
            currentQuestionIndex++;
            if (currentQuestionIndex < currentQuiz.questions.length) { displayQuestion(); } 
            else { showResults(); }
        }, 1500);
    };
    
    const showResults = () => {
        clearInterval(questionTimer);
        document.querySelector('#quiz-play-area .question-header').style.display = 'none';
        document.getElementById('question-container').style.display = 'none';
        const resultsContainer = document.getElementById('results-container');
        resultsContainer.style.display = 'block';
        const percentage = currentQuiz.questions.length > 0 ? Math.round((score / currentQuiz.questions.length) * 100) : 0;
        document.getElementById('score-text').textContent = `${percentage}% (${score}/${currentQuiz.questions.length})`;
        let xpMultiplier = 1;
        if (currentQuiz.isWeeklyChallenge) xpMultiplier = 3;
        const xpAwarded = (50 * score) * xpMultiplier;
        const coinsAwarded = Math.round(score * 5 * (percentage / 100));
        document.getElementById('xp-awarded-text').textContent = `+${xpAwarded} XP Awarded!`;
        document.getElementById('coins-awarded-text').textContent = `+${coinsAwarded} Eco-Coins!`;
        const dynamicMessageEl = document.getElementById('dynamic-message');
        if(percentage === 100) {
            dynamicMessageEl.textContent = "Perfect Score! Excellent Work, Eco-Hero!";
            dynamicMessageEl.style.color = '#FFC107';
        } else if (percentage >= 75) {
            dynamicMessageEl.textContent = "Great Job! You really know your stuff.";
            dynamicMessageEl.style.color = '#66BB6A';
        } else {
            dynamicMessageEl.textContent = "Good effort! Review the answers to learn more.";
            dynamicMessageEl.style.color = '#F0F3F5';
        }
        if (currentUser) {
            const oldLevel = Math.floor(currentUser.xp / 500);
            currentUser.xp += xpAwarded;
            currentUser.ecoCoins += coinsAwarded;
            currentUser.quizzesPlayed.push({ title: currentQuiz.id, score, total: currentQuiz.questions.length, percentage, season: currentQuiz.season });
            const quizInDb = quizzes.find(q => q.id === currentQuiz.id);
            if(quizInDb) {
                quizInDb.plays.push({ user: currentUser.username, percentage: percentage });
            }
            const newLevel = Math.floor(currentUser.xp / 500);
            populateProfile();
            showNotification(`+${xpAwarded} XP & +${coinsAwarded} Eco-Coins!`);
            if(newLevel > oldLevel) { setTimeout(() => showNotification(`Level Up! You're now ${levelTiers[newLevel] || `Eco-Master (Lvl ${newLevel+1})`}!`), 500); }
            checkPlayerAchievements();
        }
        document.getElementById('rating-section').style.display = 'block';
    };

    const populateReviewPage = () => {
        document.getElementById('review-title').textContent = `Review: ${currentQuiz.title}`;
        const reviewContainer = document.getElementById('review-container');
        reviewContainer.innerHTML = '';
        currentQuiz.questions.forEach((q, index) => {
            const userAnswer = userAnswers[index];
            const card = document.createElement('div');
            card.className = 'review-card';
            let optionsHTML = '<ul class="review-options">';
            q.options.forEach(opt => {
                let classes = '', indicator = '';
                if (opt === q.answer) { classes += 'correct-answer '; indicator = '✔️'; }
                if (opt === userAnswer) { classes += 'user-answer '; indicator = (userAnswer === q.answer) ? '✔️' : '❌'; }
                if (opt === userAnswer && userAnswer !== q.answer) { classes += 'wrong-answer'; }
                optionsHTML += `<li class="${classes}"><div>${opt}</div><span>${indicator}</span></li>`;
            });
            optionsHTML += '</ul>';
            card.innerHTML = `<h3>Q${index + 1}: ${q.question}</h3>${optionsHTML}<div class="explanation"><strong>Learn More:</strong> ${q.explanation}</div>`;
            reviewContainer.appendChild(card);
        });
        showPage('review-page');
    };

    const showPage = (pageId) => { 
        pages.forEach(page => page.style.display = 'none'); 
        const pageToShow = document.getElementById(pageId);
        if (pageToShow) {
            pageToShow.style.display = 'block';
            if(pageId === 'player-home' || pageId === 'maker-home') displayRandomFact();
        }
        window.scrollTo(0, 0); 
        if (navUl.classList.contains('nav-active')) { 
            navUl.classList.remove('nav-active'); hamburgerMenu.classList.remove('active'); 
        } 
    };
    
    const populateQuizzesPage = () => {
        const listContainer = document.getElementById('all-quizzes-list');
        listContainer.innerHTML = '';
        const headerColors = ['#00A878', '#00B2CA', '#D84315', '#6A1B9A'];

        quizzes.forEach((quiz, index) => {
            const authorUser = users.find(u => u.username === quiz.author);
            const authorName = authorUser ? authorUser.name : quiz.author;

            const card = document.createElement('div');
            card.className = 'quiz-grid-card';
            const header = document.createElement('div');
            header.className = 'quiz-card-header';
            header.style.backgroundColor = headerColors[index % headerColors.length];
            const titleLink = document.createElement('a');
            titleLink.href = '#';
            titleLink.textContent = quiz.title;
            titleLink.addEventListener('click', (e) => { e.preventDefault(); startQuiz(quiz, 1); });
            const title = document.createElement('h3');
            title.appendChild(titleLink);
            const category = document.createElement('p');
            category.textContent = quiz.category;
            header.appendChild(title);
            header.appendChild(category);
            card.innerHTML = `
                <div class="quiz-card-body">
                    <p class="quiz-author">by ${authorName}</p>
                    <p class="quiz-meta">${quiz.questions.length} questions</p>
                </div>
                <div class="quiz-card-footer">
                    <a href="#" class="btn btn-secondary">Play Now</a>
                </div>
            `;
            card.prepend(header);
            card.querySelector('.quiz-card-footer a').addEventListener('click', (e) => { e.preventDefault(); startQuiz(quiz, 1); });
            listContainer.appendChild(card);
        });
        showPage('quizzes-page');
    };
    
    const populateAchievementsPage = () => {
        const gridContainer = document.getElementById('achievements-grid');
        gridContainer.innerHTML = '';
        if (!currentUser) return;

        const achievementsSource = currentUser.accountType === 'player' ? playerAchievementsData : makerAchievementsData;
        const userAchievements = currentUser.accountType === 'player' ? currentUser.achievements : currentUser.makerAchievements;

        Object.keys(achievementsSource).forEach(achId => {
            const ach = achievementsSource[achId];
            const isUnlocked = userAchievements.includes(achId);
            const card = document.createElement('div');
            card.className = 'achievement-card';
            if (isUnlocked) card.classList.add('unlocked');
            card.innerHTML = `<span class="material-symbols-outlined">${ach.icon}</span><h3>${ach.name}</h3><p>${ach.description}</p>`;
            gridContainer.appendChild(card);
        });
        showPage('achievements-page');
    };

    const updateHeader = () => { 
        let navContent; 
        if (currentUser) { 
            let links = '';
            if (currentUser.accountType === 'player') {
                links = `
                    <li><a id="quizzes-link">Quizzes</a></li>
                    <li><a id="achievements-link">Achievements</a></li>
                    <li><a id="profile-link">My Profile</a></li>`;
            } else {
                links = `
                    <li><a id="my-quizzes-link">My Quizzes</a></li>
                    <li><a id="achievements-link">Achievements</a></li>
                    <li><a id="profile-link">My Profile</a></li>`;
            }
            navContent = `
                ${links}
                <li><a id="learn-link">Eco-Library</a></li>
                <li><a id="leaderboard-link">Leaderboard</a></li>
                <li>Welcome, ${currentUser.name || currentUser.username}!</li>
                <li><a id="logout-link" class="btn btn-primary">Logout</a></li>`; 
        } else { 
            navContent = `
                <li><a id="login-link">Login</a></li>
                <li><a id="signup-link" class="btn btn-primary">Sign Up</a></li>`; 
        } 
        navUl.innerHTML = navContent; 
        addHeaderListeners(); 
    };

    const addHeaderListeners = () => { 
        const loginLink = document.getElementById('login-link');
        const signupLink = document.getElementById('signup-link');
        const logoutLink = document.getElementById('logout-link');
        const leaderboardLink = document.getElementById('leaderboard-link');
        const learnLink = document.getElementById('learn-link');
        const profileLink = document.getElementById('profile-link');
        const quizzesLink = document.getElementById('quizzes-link');
        const achievementsLink = document.getElementById('achievements-link');
        const myQuizzesLink = document.getElementById('my-quizzes-link');

        if (loginLink) loginLink.addEventListener('click', () => showPage('login-page')); 
        if (signupLink) signupLink.addEventListener('click', () => showPage('signup-page')); 
        if (logoutLink) logoutLink.addEventListener('click', () => { currentUser = null; updateHeader(); showPage('landing-page'); }); 
        if (leaderboardLink) leaderboardLink.addEventListener('click', () => { populateLeaderboard(1); showPage('leaderboard-page'); }); 
        if (learnLink) learnLink.addEventListener('click', () => showPage('learn-page')); 
        if (profileLink) profileLink.addEventListener('click', populateProfilePage);
        if (quizzesLink) quizzesLink.addEventListener('click', populateQuizzesPage);
        if (achievementsLink) achievementsLink.addEventListener('click', populateAchievementsPage);
        if (myQuizzesLink) myQuizzesLink.addEventListener('click', populateMakerQuizListPage);
    };

    const populateLeaderboard = (filter) => { 
        const leaderboardList = document.getElementById('leaderboard-list');
        leaderboardList.innerHTML = '';

        let playerScores = users
            .filter(u => u.accountType === 'player')
            .map(user => {
                let filteredXP = 0;
                if(filter === 'all') {
                    filteredXP = user.xp;
                } else {
                    const seasonPlays = user.quizzesPlayed.filter(p => p.season === filter);
                    filteredXP = seasonPlays.reduce((sum, play) => {
                        const quiz = quizzes.find(q => q.id === play.title);
                        let xpMultiplier = 1;
                        if (quiz && quiz.isWeeklyChallenge) xpMultiplier = 3;
                        const score = play.score || 0;
                        return sum + (50 * score) * xpMultiplier;
                    }, 0);
                }
                return { ...user, displayXP: filteredXP };
            });

        let sortedUsers = playerScores.sort((a, b) => b.displayXP - a.displayXP);
        
        if (filter === 'all') {
            sortedUsers = sortedUsers.slice(0, 3);
            document.querySelector('.season-header h3').textContent = 'All Time Top 3';
        } else {
            document.querySelector('.season-header h3').textContent = `Season ${filter} Standings`;
        }

        if (sortedUsers.length === 0 || sortedUsers.every(u => u.displayXP === 0)) {
            leaderboardList.innerHTML = '<li><p style="text-align: center;">No data for this season yet.</p></li>';
            return;
        }

        sortedUsers.forEach((user, index) => { 
            const item = document.createElement('li'); item.className = 'leaderboard-item'; 
            if (currentUser && user.username === currentUser.username) item.classList.add('current-user');
            const profilePicSrc = user.profilePicture || `https://placehold.co/40x40/1E2D2B/F0F3F5?text=${(user.name || user.username).charAt(0)}`;
            const badgesHTML = user.badges.map(badgeKey => { 
                const badgeInfo = badgesData[badgeKey]; 
                return badgeInfo ? `<span class="material-symbols-outlined" title="${badgeInfo.name}">${badgeInfo.icon}</span>` : ''; 
            }).join('');
            item.innerHTML = `
                <div class="leaderboard-rank">${index + 1}</div>
                <img src="${profilePicSrc}" alt="Profile Pic" class="leaderboard-profile-pic">
                <div class="leaderboard-details">
                    <h3>${user.name || user.username}</h3>
                    <div class="badges-container">${badgesHTML}</div>
                </div>
                <div class="leaderboard-xp">${user.displayXP} XP</div>`; 
            leaderboardList.appendChild(item); 
        }); 
    };
    
    const setupGameModes = () => {
        document.getElementById('daily-dash-card').addEventListener('click', () => {
            const allQuestions = quizzes.flatMap(q => q.questions);
            allQuestions.sort(() => 0.5 - Math.random());
            const dailyQuestions = allQuestions.slice(0, 5);

            const dailyQuizObject = {
                id: 'dailyDash',
                title: 'Daily Dash',
                category: 'Mixed',
                questions: dailyQuestions
            };
            startQuiz(dailyQuizObject, 1);
        });
        document.getElementById('weekly-challenge-card').addEventListener('click', () => {
            const weeklyQuiz = quizzes.find(q => q.isWeeklyChallenge);
            if(weeklyQuiz) startQuiz(weeklyQuiz, 1);
            else showNotification("No weekly challenge available right now!");
        });
        document.getElementById('marathon-mode-card').addEventListener('click', startMarathonMode);
        document.getElementById('pinoy-focus-card').addEventListener('click', () => {
            const pinoyQuiz = quizzes.find(q => q.id === 'q6');
            if (pinoyQuiz) startQuiz(pinoyQuiz, 1);
            else showNotification("The Pinoy Focus quiz is currently unavailable.");
        });
    };

    const startMarathonMode = () => {
        marathonQuestions = quizzes.flatMap(q => q.questions).sort(() => 0.5 - Math.random());
        currentQuestionIndex = 0; score = 0; marathonLives = 3;
        showPage('marathon-mode-page');
        document.getElementById('marathon-question-container').style.display = 'block';
        document.getElementById('marathon-results-container').style.display = 'none';
        updateMarathonLives(marathonLives);
        document.getElementById('marathon-score').textContent = score;
        let timeLeft = 180;
        const timerDisplay = document.getElementById('marathon-timer');
        timerDisplay.textContent = '3:00';
        marathonInterval = setInterval(() => {
            timeLeft--;
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            if (timeLeft <= 0) showMarathonResults();
        }, 1000);
        displayMarathonQuestion();
    };
    const displayMarathonQuestion = () => {
        if (currentQuestionIndex >= marathonQuestions.length) {
            currentQuestionIndex = 0;
            marathonQuestions.sort(() => 0.5 - Math.random());
        }
        const question = marathonQuestions[currentQuestionIndex];
        document.getElementById('marathon-question-text').textContent = question.question;
        const optionsContainer = document.getElementById('marathon-options-container');
        optionsContainer.innerHTML = '';
        question.options.forEach(option => {
            const button = document.createElement('button');
            button.textContent = option;
            button.className = 'btn option-btn';
            button.onclick = (e) => selectMarathonAnswer(e.target, option);
            optionsContainer.appendChild(button);
        });
    };
    const selectMarathonAnswer = (button, selectedOption) => {
        document.querySelectorAll('#marathon-mode-page .option-btn').forEach(opt => opt.disabled = true);
        const correctAnswer = marathonQuestions[currentQuestionIndex].answer;
        if (selectedOption === correctAnswer) { 
            score++; 
            playSound('correct');
            if (button) button.classList.add('correct');
        } else { 
            marathonLives--; 
            updateMarathonLives(marathonLives); 
            playSound('wrong'); 
            if (button) button.classList.add('wrong');
            if (marathonLives <= 0) { 
                setTimeout(showMarathonResults, 1000);
                return; 
            }
        }
        
        setTimeout(() => {
            document.getElementById('marathon-score').textContent = score;
            currentQuestionIndex++;
            displayMarathonQuestion();
        }, 1000);
    };
    const updateMarathonLives = (lives) => {
        const livesContainer = document.getElementById('marathon-lives');
        livesContainer.innerHTML = '';
        for (let i = 0; i < lives; i++) livesContainer.innerHTML += `<span class="material-symbols-outlined">favorite</span>`;
    };
    const showMarathonResults = () => {
        clearInterval(marathonInterval);
        document.getElementById('marathon-question-container').style.display = 'none';
        document.getElementById('marathon-results-container').style.display = 'block';
        document.getElementById('marathon-final-score').textContent = score;
        const xpAwarded = score * 5;
        document.getElementById('marathon-xp-awarded').textContent = `+${xpAwarded} XP Awarded!`;
        if (currentUser) { currentUser.xp += xpAwarded; populateProfile(); }
    };

    const populateMakerDashboard = () => {
        const statsGrid = document.getElementById('maker-stats-grid');
        const createdQuizzes = quizzes.filter(q => q.author === currentUser.username);
        const totalPlays = createdQuizzes.reduce((sum, q) => sum + q.plays.length, 0);
        statsGrid.innerHTML = `
            <div class="stat-item"><h3>${createdQuizzes.length}</h3><p>Quizzes Created</p></div>
            <div class="stat-item"><h3>${totalPlays}</h3><p>Total Plays</p></div>`;
        document.getElementById('maker-dashboard-profile-name').textContent = `${currentUser.name || currentUser.username}`;
        
        const badgesContainer = document.getElementById('maker-badges-container');
        badgesContainer.innerHTML = '';
        if (currentUser.makerAchievements && currentUser.makerAchievements.length > 0) {
            currentUser.makerAchievements.slice(-2).reverse().forEach(achId => {
                 const achInfo = makerAchievementsData[achId];
                 if(achInfo) {
                     const badgeEl = document.createElement('div');
                     badgeEl.className = 'badge';
                     badgeEl.innerHTML = `<span class="material-symbols-outlined">${achInfo.icon}</span><p>${achInfo.name}</p>`;
                     badgesContainer.appendChild(badgeEl);
                 }
            });
        } else {
            badgesContainer.innerHTML = '<p>No achievements yet. Create a quiz!</p>';
        }
        
        const recentQuizzesContainer = document.getElementById('maker-recent-quizzes');
        recentQuizzesContainer.innerHTML = '';
        if (createdQuizzes.length > 0) {
            createdQuizzes.slice(-3).reverse().forEach(quiz => {
                const quizEl = document.createElement('div');
                quizEl.className = 'quiz-history-item';
                quizEl.innerHTML = `<span>${quiz.title}</span> <span class="quiz-history-item-score">${quiz.plays.length} Plays</span>`;
                recentQuizzesContainer.appendChild(quizEl);
            });
        } else {
            recentQuizzesContainer.innerHTML = '<p>You have not created any quizzes yet.</p>';
        }
    };
    const populateMakerQuizListPage = () => {
        const makerList = document.getElementById('maker-quiz-list');
        makerList.innerHTML = '';
        const createdQuizzes = quizzes.filter(q => q.author === currentUser.username);
        if (createdQuizzes.length > 0) {
            createdQuizzes.forEach((quiz, index) => {
                const headerColors = ['#00A878', '#00B2CA', '#D84315', '#6A1B9A'];
                const card = document.createElement('div');
                card.className = 'quiz-grid-card';
                card.innerHTML = `
                    <div class="quiz-card-header" style="background-color: ${headerColors[index % headerColors.length]}">
                        <h3><a>${quiz.title}</a></h3>
                        <p>${quiz.category}</p>
                    </div>
                    <div class="quiz-card-body">
                        <p class="quiz-author">${quiz.plays.length} plays</p>
                        <p class="quiz-meta">${quiz.questions.length} questions</p>
                    </div>
                    <div class="quiz-card-footer">
                        <a href="#" class="btn btn-tertiary">Analytics</a>
                        <a href="#" class="btn btn-primary">Edit</a>
                        <a href="#" class="btn btn-danger">Delete</a>
                    </div>`;
                card.querySelector('.btn-tertiary').addEventListener('click', (e) => { e.preventDefault(); showAnalytics(quiz); });
                card.querySelector('.btn-primary').addEventListener('click', (e) => { e.preventDefault(); openEditQuizModal(quiz); });
                card.querySelector('.btn-danger').addEventListener('click', (e) => { e.preventDefault(); deleteQuiz(quiz.id); });
                makerList.appendChild(card);
            });
        } else {
            makerList.innerHTML = `<p>You haven't created any quizzes yet.</p>`;
        }
        showPage('maker-quiz-list-page');
    };
    const showAnalytics = (quiz) => {
        document.getElementById('analytics-title').textContent = `Analytics for "${quiz.title}"`;
        const content = document.getElementById('analytics-content');
        if(quiz.plays.length === 0) {
            content.innerHTML = '<p>This quiz has not been played yet.</p>';
        } else {
            let playerRows = '';
            quiz.plays.forEach(play => { playerRows += `<tr><td>${play.user}</td><td>${play.percentage}%</td></tr>`; });
            content.innerHTML = `<table class="analytics-table"><thead><tr><th>Player</th><th>Score</th></tr></thead><tbody>${playerRows}</tbody></table>`;
        }
        analyticsModal.style.display = 'flex';
    };
    const openEditQuizModal = (quiz) => {
        resetQuizModal();
        quizModal.dataset.editingId = quiz.id;
        document.querySelector('#quiz-modal h1').textContent = 'Edit Quiz';
        document.querySelector('#quiz-modal button[type="submit"]').textContent = 'Update Quiz';
        document.getElementById('quiz-title-input').value = quiz.title;
        document.getElementById('quiz-category-input').value = quiz.category;
        quiz.questions.forEach(q => addQuestionToModal(q));
        quizModal.style.display = 'flex';
    };
    const deleteQuiz = (quizId) => {
        if (confirm("Are you sure you want to delete this quiz? This cannot be undone.")) {
            const quizIndex = quizzes.findIndex(q => q.id === quizId);
            if (quizIndex > -1) {
                quizzes.splice(quizIndex, 1);
                showNotification("Quiz deleted successfully.");
                populateMakerQuizListPage();
            }
        }
    };
    const resetQuizModal = () => {
        document.getElementById('create-quiz-form').reset();
        document.getElementById('new-question-container').innerHTML = '';
        document.querySelector('#quiz-modal h1').textContent = 'Create New Quiz';
        document.querySelector('#quiz-modal button[type="submit"]').textContent = 'Save Quiz';
        delete quizModal.dataset.editingId;
    };
    const addQuestionToModal = (data = null) => {
        const container = document.getElementById('new-question-container');
        const questionIndex = container.children.length;
        const newQuestion = document.createElement('div');
        newQuestion.className = 'form-group';
        newQuestion.innerHTML = `
            <label for="q-${questionIndex}-text">Question ${questionIndex + 1}</label>
            <textarea id="q-${questionIndex}-text" placeholder="What is...?" required></textarea>
            <label for="q-${questionIndex}-opt1">Option A</label><input type="text" id="q-${questionIndex}-opt1" required>
            <label for="q-${questionIndex}-opt2">Option B</label><input type="text" id="q-${questionIndex}-opt2" required>
            <label for="q-${questionIndex}-opt3">Option C</label><input type="text" id="q-${questionIndex}-opt3" required>
            <label for="q-${questionIndex}-opt4">Option D</label><input type="text" id="q-${questionIndex}-opt4" required>
            <label for="q-${questionIndex}-ans">Correct Answer</label>
            <select id="q-${questionIndex}-ans">
                <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option>
            </select>
        `;
        container.appendChild(newQuestion);

        if (data) {
            document.getElementById(`q-${questionIndex}-text`).value = data.question;
            document.getElementById(`q-${questionIndex}-opt1`).value = data.options[0];
            document.getElementById(`q-${questionIndex}-opt2`).value = data.options[1];
            document.getElementById(`q-${questionIndex}-opt3`).value = data.options[2];
            document.getElementById(`q-${questionIndex}-opt4`).value = data.options[3];
            const correctIndex = data.options.indexOf(data.answer);
            if (correctIndex !== -1) {
                document.getElementById(`q-${questionIndex}-ans`).selectedIndex = correctIndex;
            }
        }
    };
    const displayRandomFact = () => {
        const factText = document.getElementById('fun-fact-text');
        const makerFactText = document.getElementById('maker-fun-fact-text');
        const randomIndex = Math.floor(Math.random() * funFacts.length);
        if(factText) factText.textContent = funFacts[randomIndex];
        if(makerFactText) makerFactText.textContent = funFacts[randomIndex];
    };
    const populateSocialFeed = () => {
        const feedContainer = document.getElementById('social-feed-container');
        feedContainer.innerHTML = '';
        socialFeedData.forEach(activity => {
            feedContainer.innerHTML += `<p>⚡ ${activity}</p>`;
        });
    };

    // --- Initial Setup ---
    const init = () => {
        updateHeader();
        logo.addEventListener('click', () => {
            if (currentUser) {
                const homePage = currentUser.accountType === 'player' ? 'player-home' : 'maker-home';
                if (homePage === 'maker-home') populateMakerDashboard();
                showPage(homePage);
            } else {
                showPage('landing-page');
            }
        });
        document.getElementById('get-started-btn').addEventListener('click', () => showPage('signup-page'));
        document.getElementById('signup-from-login').addEventListener('click', () => showPage('signup-page'));
        document.getElementById('login-from-signup').addEventListener('click', () => showPage('login-page'));
        document.querySelectorAll('.back-to-dashboard-btn-new').forEach(btn => {
            btn.addEventListener('click', (e) => { e.preventDefault(); showPage(currentDashboard); });
        });
        document.getElementById('back-to-dashboard-btn').addEventListener('click', (e) => { e.preventDefault(); showPage(currentDashboard); });
        document.getElementById('review-answers-btn').addEventListener('click', (e) => { e.preventDefault(); populateReviewPage(); });
        document.getElementById('forfeit-quiz-btn').addEventListener('click', (e) => {
            e.preventDefault();
            score = 0;
            showResults();
        });
        document.getElementById('forfeit-marathon-btn').addEventListener('click', (e) => {
            e.preventDefault();
            showMarathonResults();
        });
        hamburgerMenu.addEventListener('click', () => {
            hamburgerMenu.classList.toggle('active');
            navUl.classList.toggle('nav-active');
        });
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        });
        if (createQuizBtn) createQuizBtn.addEventListener('click', (e) => { e.preventDefault(); resetQuizModal(); addQuestionToModal(); quizModal.style.display = 'flex'; });
        const viewMyQuizzesBtn = document.getElementById('view-my-quizzes-btn');
        if(viewMyQuizzesBtn) viewMyQuizzesBtn.addEventListener('click', (e) => { e.preventDefault(); populateMakerQuizListPage(); });
        document.getElementById('create-new-quiz-from-list').addEventListener('click', (e) => { e.preventDefault(); resetQuizModal(); addQuestionToModal(); quizModal.style.display = 'flex'; });
        
        closeModalBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                quizModal.style.display = 'none';
                editProfileModal.style.display = 'none';
                analyticsModal.style.display = 'none';
            });
        });
        
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const username = e.target.elements['login-username'].value;
            const password = e.target.elements['login-password'].value;
            const user = users.find(u => u.username === username && u.password === password);
            if (user) {
                currentUser = user;
                currentDashboard = currentUser.accountType === 'player' ? 'player-home' : 'maker-home';
                updateHeader();
                if (currentUser.accountType === 'player') {
                    populateProfile(); 
                    populateSocialFeed(); 
                    checkPlayerAchievements();
                } else {
                    populateMakerDashboard(); 
                    checkMakerAchievements();
                }
                showPage(currentDashboard);
            } else {
                loginError.textContent = 'Invalid username or password.';
                loginError.style.display = 'block';
            }
        });
        
        document.getElementById('signup-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const username = e.target.elements['signup-username'].value;
            const password = e.target.elements['signup-password'].value;
            const accountType = e.target.elements['account-type'].value;
            signupError.style.display = 'none';
            if (!username || !password) {
                signupError.textContent = 'Username and password cannot be empty.';
                signupError.style.display = 'block';
                return;
            }
            if (users.some(u => u.username === username)) {
                signupError.textContent = 'Username already exists.';
                signupError.style.display = 'block';
                return;
            }
            const newUser = {
                "username": username, "password": password, "accountType": accountType,
                "name": username, "bio": "", "sex": "Prefer not to say", "profilePicture": "",
                "xp": 0, "ecoCoins": 0, "loginStreak": 0, "lastActivityDate": null,
                "badges": [], "achievements": [], "makerAchievements": [], "friends": [], "quizzesPlayed": [],
                "lastLogin": null, "reports": 0
            };
            users.push(newUser);
            e.target.reset();
            showNotification("Account created successfully! Please log in.");
            showPage('login-page');
        });

        document.getElementById('create-quiz-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const editingId = quizModal.dataset.editingId;
            const title = document.getElementById('quiz-title-input').value;
            const category = document.getElementById('quiz-category-input').value;
            const newQuestions = [];
            const questionContainers = document.querySelectorAll('#new-question-container .form-group');

            for (let i = 0; i < questionContainers.length; i++) {
                const questionText = document.getElementById(`q-${i}-text`).value;
                const options = [
                    document.getElementById(`q-${i}-opt1`).value,
                    document.getElementById(`q-${i}-opt2`).value,
                    document.getElementById(`q-${i}-opt3`).value,
                    document.getElementById(`q-${i}-opt4`).value,
                ];
                const correctLetter = document.getElementById(`q-${i}-ans`).value;
                const answer = options[['A', 'B', 'C', 'D'].indexOf(correctLetter)];
                newQuestions.push({ question: questionText, options, answer, explanation: "This is a custom quiz question." });
            }

            if (editingId) {
                const quizToUpdate = quizzes.find(q => q.id === editingId);
                if (quizToUpdate) {
                    quizToUpdate.title = title;
                    quizToUpdate.category = category;
                    quizToUpdate.questions = newQuestions;
                    showNotification("Quiz updated successfully!");
                }
            } else {
                const newQuiz = {
                    id: `q${quizzes.length + 1}`, author: currentUser.username, title, category,
                    isWeeklyChallenge: false, plays: [], ratings: [], comments: [], questions: newQuestions
                };
                quizzes.push(newQuiz);
                showNotification("Quiz created successfully!");
            }
            
            quizModal.style.display = 'none';
            checkMakerAchievements();
            populateMakerQuizListPage();
        });
        
        document.getElementById('edit-profile-form').addEventListener('submit', (e) => {
            e.preventDefault();
            if (!currentUser) return;
            currentUser.name = document.getElementById('edit-name').value;
            currentUser.profilePicture = document.getElementById('edit-picture').value;
            currentUser.bio = document.getElementById('edit-bio').value;
            currentUser.sex = document.getElementById('edit-sex').value;
            const userInDb = users.find(u => u.username === currentUser.username);
            if(userInDb) Object.assign(userInDb, currentUser);
            showNotification("Profile updated successfully!");
            editProfileModal.style.display = 'none';
            if(currentUser.accountType === 'player') populateProfile();
            else populateMakerDashboard();
            populateProfilePage();
            updateHeader();
        });
        document.getElementById('change-password-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const newPassword = document.getElementById('new-password').value;
            if (newPassword.trim() === '') {
                showNotification("Password cannot be blank.");
                return;
            }
            showNotification("Password updated successfully!");
            e.target.reset();
        });
        document.getElementById('add-friend-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const friendUsername = document.getElementById('add-friend-input').value;
            if (friendUsername.trim() === '') {
                showNotification("Username cannot be blank.");
                return;
            }
            showNotification("Friend request sent!");
            e.target.reset();
        });
        document.getElementById('comment-form').addEventListener('submit', (e) => {
            e.preventDefault();
            showNotification("Feedback submitted successfully!");
            showPage(currentDashboard);
        });

        document.querySelectorAll('.accordion-header').forEach(header => {
            header.addEventListener('click', () => {
                const content = header.nextElementSibling;
                header.classList.toggle('active');
                if (content.style.maxHeight) content.style.maxHeight = null;
                else content.style.maxHeight = content.scrollHeight + "px";
            });
        });
        document.querySelectorAll('.view-profile-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if(currentUser) populateProfilePage();
            });
        });
        document.querySelector('.profile-tabs').addEventListener('click', (e) => {
            if (e.target.classList.contains('profile-tab')) {
                const tabName = e.target.dataset.tab;
                document.querySelectorAll('.profile-tab').forEach(tab => tab.classList.remove('active'));
                e.target.classList.add('active');
                document.querySelectorAll('.profile-tab-content').forEach(content => content.classList.remove('active'));
                document.getElementById(`tab-${tabName}`).classList.add('active');
            }
        });
        const starRatingContainer = document.getElementById('star-rating');
        let currentRating = 0;
        starRatingContainer.addEventListener('mouseover', (e) => {
            if (e.target.classList.contains('star')) {
                const value = e.target.dataset.value;
                document.querySelectorAll('.star').forEach(star => {
                    star.style.color = star.dataset.value <= value ? '#FFC107' : '#555';
                });
            }
        });
        starRatingContainer.addEventListener('mouseout', () => {
            document.querySelectorAll('.star').forEach(star => {
                star.style.color = star.dataset.value <= currentRating ? '#FFC107' : '#555';
            });
        });
        starRatingContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('star')) {
                currentRating = e.target.dataset.value;
                 document.querySelectorAll('.star').forEach(star => {
                    star.classList.add('selected');
                    star.style.color = star.dataset.value <= currentRating ? '#FFC107' : '#555';
                });
            }
        });
        document.getElementById('leaderboard-filters').addEventListener('click', (e) => {
            if(e.target.tagName === 'BUTTON') {
                document.querySelectorAll('#leaderboard-filters .btn').forEach(btn => btn.classList.remove('active'));
                e.target.classList.add('active');
                const season = e.target.dataset.season === 'all' ? 'all' : parseInt(e.target.dataset.season);
                populateLeaderboard(season);
            }
        });

        setupGameModes();
        document.getElementById('add-question-btn').addEventListener('click', (e) => {
            e.preventDefault();
            addQuestionToModal();
        });
        document.getElementById('edit-profile-btn').addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('edit-name').value = currentUser.name || '';
            document.getElementById('edit-picture').value = currentUser.profilePicture || '';
            document.getElementById('edit-bio').value = currentUser.bio || '';
            document.getElementById('edit-sex').value = currentUser.sex || 'Prefer not to say';
            editProfileModal.style.display = 'flex';
        });
    };

    init(); // Run the application
});