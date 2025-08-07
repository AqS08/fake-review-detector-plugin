// utils.js

function showMessage(text, type = 'info') {
    const toast = document.getElementById('messageToast') || document.createElement('div');
    toast.id = 'messageToast';
    toast.className = `message-toast ${type}`;
    toast.textContent = text;

    if (!document.body.contains(toast)) {
        document.body.appendChild(toast);
    }

    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function setButtonLoading(button, loading) {
    if (!button) return;
    const btnText = button.querySelector('.btn-text');
    const btnSpinner = button.querySelector('.btn-spinner');
    button.disabled = loading;
    if (btnText && btnSpinner) {
        btnText.style.display = loading ? 'none' : 'inline';
        btnSpinner.style.display = loading ? 'inline' : 'none';
    }
}

function navigateToTab(tabName) {
    switch(tabName) {
        case 'analysis':
            window.location.href = 'popup.html';
            break;
        case 'history':
            window.location.href = 'history.html';
            break;
        case 'profile':
            window.location.href = 'profile.html';
            break;
        default:
            showMessage('Navigation not available', 'error');
    }
}

function setupPasswordToggle(inputId, toggleId, iconId) {
    const input = document.getElementById(inputId);
    const toggle = document.getElementById(toggleId);
    const icon = document.getElementById(iconId);
    let isVisible = false;

    if (!input || !toggle || !icon) return;

    toggle.addEventListener('click', () => {
        toggle.classList.add('password-toggle-animate');
        setTimeout(() => toggle.classList.remove('password-toggle-animate'), 300);
        isVisible = !isVisible;
        input.type = isVisible ? 'text' : 'password';
        icon.className = isVisible ? 'fas fa-eye-slash' : 'fas fa-eye';
    });

    toggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle.click();
        }
    });

    toggle.setAttribute('tabindex', '0');
    toggle.setAttribute('role', 'button');
    toggle.setAttribute('aria-label', 'Toggle password visibility');
}

function generateAnalysisId() {
    return 'analysis_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function openResultsPageWithLoading(analysisData) {
    try {
        const encodedData = encodeURIComponent(JSON.stringify(analysisData));
        const resultsUrl = chrome.runtime.getURL(`html/results.html?data=${encodedData}&loading=true`);
        chrome.tabs.create({ url: resultsUrl, active: true });
    } catch (error) {
        console.error('Error opening results page:', error);
        showMessage('Error opening results page', 'error');
    }
}

function generateAnalysisData({ hotelName, genuine, fake, analysisId = null, timestamp = null }) {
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

    const randomIndex = Math.floor(Math.random() * sampleWordClouds.length);

    return {
        hotelName: hotelName,
        genuinePercentage: genuine,
        fakePercentage: fake,
        wordCloud: sampleWordClouds[randomIndex],
        frequentReviewers: sampleReviewers[randomIndex],
        individualReviews: sampleReviews[randomIndex],
        analysisId: analysisId || generateAnalysisId(),
        timestamp: timestamp || new Date().toISOString()
    };
}
