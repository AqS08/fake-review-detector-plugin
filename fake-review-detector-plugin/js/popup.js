// popup.js for popup.html

const SAMPLE_HOTELS = [
    { name: "Grand Palace Hotel", genuine: 72, fake: 28 },
    { name: "Oceanview Resort", genuine: 85, fake: 15 },
    { name: "City Center Inn", genuine: 45, fake: 55 },
    { name: "Mountain Lodge", genuine: 91, fake: 9 },
    { name: "Beach Paradise", genuine: 38, fake: 62 },
    { name: "Sunset Villa", genuine: 67, fake: 33 },
    { name: "Royal Gardens Hotel", genuine: 89, fake: 11 },
    { name: "Downtown Express", genuine: 42, fake: 58 },
    { name: "Coastal Breeze Resort", genuine: 76, fake: 24 },
    { name: "Alpine Retreat", genuine: 93, fake: 7 }
];

const landingScreen = document.getElementById('landingScreen');
const loginScreen = document.getElementById('loginScreen');
const dashboardScreen = document.getElementById('dashboardScreen');
const messageToast = document.getElementById('messageToast');

const loginBtnLanding = document.getElementById('loginBtnLanding');
const hotelNameLanding = document.getElementById('hotelNameLanding');
const pieChartLanding = document.getElementById('pieChartLanding');
const percentageTextLanding = document.getElementById('percentageTextLanding');
const genuinePercentageLanding = document.getElementById('genuinePercentageLanding');
const fakePercentageLanding = document.getElementById('fakePercentageLanding');
const displayResultBtnLanding = document.getElementById('displayResultBtnLanding');
const historyTabLanding = document.getElementById('historyTabLanding');
const profileTabLanding = document.getElementById('profileTabLanding');

const welcomeUser = document.getElementById('welcomeUser');
const logoutBtn = document.getElementById('logoutBtn');
const hotelName = document.getElementById('hotelName');
const pieChart = document.getElementById('pieChart');
const percentageText = document.getElementById('percentageText');
const genuinePercentage = document.getElementById('genuinePercentage');
const fakePercentage = document.getElementById('fakePercentage');
const displayResultBtn = document.getElementById('displayResultBtn');

const backBtn = document.getElementById('backBtn');
const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

const analysisTab = document.getElementById('analysisTab');
const historyTab = document.getElementById('historyTab');
const profileTab = document.getElementById('profileTab');

let currentHotel = SAMPLE_HOTELS[0];

document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    setupEventListeners();
    loadRandomHotelLanding();
});

function checkLoginStatus() {
    chrome.storage.local.get(['isLoggedIn', 'userName', 'userEmail'], function(result) {
        if (result.isLoggedIn) {
            showDashboard(result.userName || result.userEmail);
        } else {
            showLandingScreen();
        }
    });
}

function setupEventListeners() {
    loginBtnLanding?.addEventListener('click', showLoginScreen);
    displayResultBtnLanding?.addEventListener('click', displayResultLanding);
    historyTabLanding?.addEventListener('click', () => {
        chrome.storage.local.get(['isLoggedIn'], function(result) {
            if (result.isLoggedIn) {
                navigateToTab('history');
            } else {
                showMessage('Please log in to access this feature', 'error');
            }
        });
    });
    profileTabLanding?.addEventListener('click', () => {
        chrome.storage.local.get(['isLoggedIn'], function(result) {
            if (result.isLoggedIn) {
                window.location.href = 'profile.html';
            } else {
                showMessage('Please log in to access this feature', 'error');
            }
        });
    });

    backBtn?.addEventListener('click', showLandingScreen);
    document.querySelectorAll('#signupForm .back-btn-bottom').forEach(btn => {
        btn.addEventListener('click', showLandingScreen);
    });
    loginTab?.addEventListener('click', switchToLogin);
    signupTab?.addEventListener('click', switchToSignup);

    logoutBtn?.addEventListener('click', handleLogout);
    displayResultBtn?.addEventListener('click', displayResult);
    analysisTab?.addEventListener('click', () => navigateToTab('analysis'));
    historyTab?.addEventListener('click', () => navigateToTab('history'));
    profileTab?.addEventListener('click', () => navigateToTab('profile'));

    setupPasswordToggle('password', 'loginPasswordToggle', 'loginPasswordToggleIcon');
    setupPasswordToggle('signupPassword', 'signupPasswordToggle', 'signupPasswordToggleIcon');
    setupPasswordToggle('confirmPassword', 'confirmPasswordToggle', 'confirmPasswordToggleIcon');
}

function showLandingScreen() {
    landingScreen.style.display = 'block';
    loginScreen.style.display = 'none';
    dashboardScreen.style.display = 'none';
    landingScreen.classList.add('fade-in');
    loadRandomHotelLanding();
}

function showLoginScreen() {
    landingScreen.style.display = 'none';
    loginScreen.style.display = 'block';
    dashboardScreen.style.display = 'none';
    loginScreen.classList.add('fade-in');
    setTimeout(() => {
        const emailInput = document.getElementById('email');
        if (emailInput) emailInput.focus();
    }, 100);
}

function showDashboard(userName) {
    landingScreen.style.display = 'none';
    loginScreen.style.display = 'none';
    dashboardScreen.style.display = 'block';
    dashboardScreen.classList.add('fade-in');
    if (welcomeUser) {
        welcomeUser.textContent = `Welcome back, ${userName}!`;
    }
    loadRandomHotel();
}

function switchToLogin() {
    loginTab?.classList.add('active');
    signupTab?.classList.remove('active');
    if (loginForm) loginForm.style.display = 'block';
    if (signupForm) signupForm.style.display = 'none';
    const emailInput = document.getElementById('email');
    if (emailInput) emailInput.focus();
}

function switchToSignup() {
    signupTab?.classList.add('active');
    loginTab?.classList.remove('active');
    if (signupForm) signupForm.style.display = 'block';
    if (loginForm) loginForm.style.display = 'none';
    const signupNameInput = document.getElementById('signupName');
    if (signupNameInput) signupNameInput.focus();
}

function loadRandomHotelLanding() {
    const randomIndex = Math.floor(Math.random() * SAMPLE_HOTELS.length);
    currentHotel = SAMPLE_HOTELS[randomIndex];
    updateDisplayLanding();
}

function updateDisplayLanding() {
    if (hotelNameLanding) hotelNameLanding.textContent = currentHotel.name;
    updatePieChartLanding(currentHotel.genuine);
    if (percentageTextLanding) percentageTextLanding.textContent = `${currentHotel.genuine}%`;
    if (genuinePercentageLanding) genuinePercentageLanding.textContent = `${currentHotel.genuine}%`;
    if (fakePercentageLanding) fakePercentageLanding.textContent = `${currentHotel.fake}%`;
}

function updatePieChartLanding(genuinePercent) {
    if (!pieChartLanding) return;
    const genuineDegrees = (genuinePercent / 100) * 360;
    const gradient = `conic-gradient(#28a745 0deg ${genuineDegrees}deg, #e9ecef ${genuineDegrees}deg 360deg)`;
    pieChartLanding.style.background = gradient;
    pieChartLanding.style.transform = 'scale(0.95)';
    setTimeout(() => {
        pieChartLanding.style.transform = 'scale(1)';
    }, 150);
}

function displayResultLanding() {
    const analysisData = generateSampleAnalysisData(currentHotel);
    const encodedData = encodeURIComponent(JSON.stringify(analysisData));
    const loadingUrl = chrome.runtime.getURL(`html/loading.html?data=${encodedData}`);
    window.open(loadingUrl, '_blank');
}

function loadRandomHotel() {
    const randomIndex = Math.floor(Math.random() * SAMPLE_HOTELS.length);
    currentHotel = SAMPLE_HOTELS[randomIndex];
    updateDisplay();
}

function updateDisplay() {
    if (hotelName) hotelName.textContent = currentHotel.name;
    updatePieChart(currentHotel.genuine);
    if (percentageText) percentageText.textContent = `${currentHotel.genuine}%`;
    if (genuinePercentage) genuinePercentage.textContent = `${currentHotel.genuine}%`;
    if (fakePercentage) fakePercentage.textContent = `${currentHotel.fake}%`;
}

function updatePieChart(genuinePercent) {
    if (!pieChart) return;
    const genuineDegrees = (genuinePercent / 100) * 360;
    const gradient = `conic-gradient(#28a745 0deg ${genuineDegrees}deg, #e9ecef ${genuineDegrees}deg 360deg)`;
    pieChart.style.background = gradient;
    pieChart.style.transform = 'scale(0.95)';
    setTimeout(() => {
        pieChart.style.transform = 'scale(1)';
    }, 150);
}

function displayResult() {
    if (!displayResultBtn) return;
    const analysisData = generateSampleAnalysisData(currentHotel);
    chrome.storage.local.get(['analysisHistory'], function(result) {
        const history = result.analysisHistory || [];
        const today = new Date().toLocaleDateString();
        const alreadyExists = history.some(entry =>
            entry.hotelName === currentHotel.name && entry.date === today
        );
        if (!alreadyExists) {
            const historyEntry = {
                hotelName: currentHotel.name,
                genuine: currentHotel.genuine,
                fake: currentHotel.fake,
                timestamp: new Date().toISOString(),
                date: today,
                analysisId: generateAnalysisId()
            };
            history.unshift(historyEntry);
            if (history.length > 50) history.splice(50);
            chrome.storage.local.set({ analysisHistory: history });
        }
    });
    const encodedData = encodeURIComponent(JSON.stringify(analysisData));
    const loadingUrl = chrome.runtime.getURL(`html/loading.html?data=${encodedData}`);
    window.open(loadingUrl, '_blank');
}

function generateSampleAnalysisData(hotel) {
    const sampleWordClouds = [
        [
            { word: "excellent", size: 32 }, { word: "service", size: 28 }, { word: "clean", size: 24 },
            { word: "staff", size: 22 }, { word: "location", size: 20 }, { word: "room", size: 18 },
            { word: "comfortable", size: 16 }, { word: "recommend", size: 14 }, { word: "value", size: 12 }
        ],
        [
            { word: "amazing", size: 30 }, { word: "beautiful", size: 26 }, { word: "perfect", size: 22 },
            { word: "friendly", size: 20 }, { word: "helpful", size: 18 }, { word: "breakfast", size: 16 },
            { word: "pool", size: 14 }, { word: "view", size: 12 }, { word: "relaxing", size: 10 }
        ]
    ];

    const sampleReviewers = [
        [
            { name: "TravelGuru", reviewCount: 12 },
            { name: "SarahGoe", reviewCount: 10 },
            { name: "MaySmith", reviewCount: 20 }
        ],
        [
            { name: "HotelExpert", reviewCount: 15 },
            { name: "VacationLover", reviewCount: 8 },
            { name: "BusinessTraveler", reviewCount: 25 }
        ]
    ];

    const sampleReviews = [
        [
            { reviewer: "TravelGuru", reviewText: "Nice place! High five!", classification: "genuine", percentage: 85 },
            { reviewer: "SarahGoe", reviewText: "Place too bad", classification: "genuine", percentage: 34 },
            { reviewer: "MaySmith", reviewText: "Nice food", classification: "fake", percentage: 72 }
        ],
        [
            { reviewer: "HotelExpert", reviewText: "Absolutely wonderful experience", classification: "genuine", percentage: 92 },
            { reviewer: "VacationLover", reviewText: "Worst hotel ever", classification: "fake", percentage: 68 },
            { reviewer: "BusinessTraveler", reviewText: "Perfect for business trips", classification: "genuine", percentage: 78 }
        ]
    ];

    const randomIndex = Math.floor(Math.random() * 2);

    return {
        hotelName: hotel.name,
        genuinePercentage: hotel.genuine,
        fakePercentage: hotel.fake,
        wordCloud: sampleWordClouds[randomIndex],
        frequentReviewers: sampleReviewers[randomIndex],
        individualReviews: sampleReviews[randomIndex],
        analysisId: generateAnalysisId(),
        timestamp: new Date().toISOString()
    };
}

function handleLogout() {
    chrome.storage.local.remove(['isLoggedIn', 'userName', 'userEmail', 'loginTime', 'analysisHistory'], function() {
        showMessage('You have been logged out', 'success');
        setTimeout(() => {
            showLandingScreen();
        }, 500);
    });
}
