// History page JavaScript functionality

const historyScreen = document.getElementById('historyScreen');
const historyList = document.getElementById('historyList');
const messageToast = document.getElementById('messageToast');

const analysisTabHistory = document.getElementById('analysisTabHistory');
const historyTabHistory = document.getElementById('historyTabHistory');
const profileTabHistory = document.getElementById('profileTabHistory');

document.addEventListener('DOMContentLoaded', function() {
    checkLoginAndLoadHistory();
    setupHistoryEventListeners();
    addInteractiveEffects();
});

function checkLoginAndLoadHistory() {
    $.ajax({
        url: 'http://127.0.0.1:8888/fake-review-detector-plugin/fake-review-detector-plugin/php/get_profile.php',
        method: 'GET',
        xhrFields: { withCredentials: true },
        success: function(data) {
            if (data.success) {
                chrome.storage.local.get(['analysisHistory'], function(result) {
                    const history = result.analysisHistory || [];
                    loadHistoryData(history);
                });
            } else {
                showMessage('Please log in to view history', 'error');
                setTimeout(function() {
                    window.location.href = 'popup.html';
                }, 2000);
            }
        },
        error: function() {
            showMessage('Server error', 'error');
            setTimeout(function() {
                window.location.href = 'popup.html';
            }, 2000);
        }
    });
}

function setupHistoryEventListeners() {
    if (analysisTabHistory) {
        analysisTabHistory.addEventListener('click', () => navigateToTab('analysis'));
    }
    if (historyTabHistory) {
        historyTabHistory.addEventListener('click', () => navigateToTab('history'));
    }
    if (profileTabHistory) {
        profileTabHistory.addEventListener('click', () => navigateToTab('profile'));
    }
}

function loadHistoryData(history) {
    if (!historyList) return;

    historyList.innerHTML = '';

    if (history.length === 0) {
        const noDataMsg = document.createElement('p');
        noDataMsg.textContent = 'No past analysis found.';
        noDataMsg.style.textAlign = 'center';
        noDataMsg.style.marginTop = '20px';
        noDataMsg.style.color = 'Red';
        noDataMsg.style.fontSize = '20px';
        historyList.appendChild(noDataMsg);
    } else {
        history.forEach(function(item, index) {
            const historyItem = createHistoryItem(item, index);
            historyList.appendChild(historyItem);
        });

        const items = historyList.querySelectorAll('.history-item');
        items.forEach(function(item, index) {
            item.style.animationDelay = (index * 0.1) + 's';
            item.classList.add('fade-in-item');
        });
    }
}

function createHistoryItem(item, index) {
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';

    const date = new Date(item.timestamp || item.date);
    const formattedDate = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    let resultClass = 'genuine-medium';
    if (item.genuine >= 70) {
        resultClass = 'genuine-high';
    } else if (item.genuine < 50) {
        resultClass = 'genuine-low';
    }

    historyItem.innerHTML = `
        <div class="history-item-header">
            <div class="hotel-name-history">${item.hotelName}</div>
            <div class="history-date">${formattedDate}</div>
        </div>
        <div class="history-item-content">
            <div class="result-summary ${resultClass}">
                <div class="result-circle">
                    <span class="result-percentage">${item.genuine}%</span>
                </div>
                <div class="result-details">
                    <div class="genuine-text">${item.genuine}% Genuine</div>
                    <div class="fake-text">${item.fake}% Fake</div>
                </div>
            </div>
        </div>
    `;

    historyItem.addEventListener('click', function(e) {
        if (!e.target.closest('.view-details-btn')) {
            openHistoryResult(item.analysisId || index);
        }
    });

    return historyItem;
}

function openHistoryResult(analysisId) {
    chrome.storage.local.get(['analysisHistory'], function(result) {
        const history = result.analysisHistory || [];
        let item = null;

        if (typeof analysisId === 'string' && analysisId.startsWith('analysis_')) {
            item = history.find(h => h.analysisId === analysisId);
        } else {
            item = history[parseInt(analysisId)];
        }

        if (item) {
            const analysisData = generateAnalysisDataFromHistory(item);
            openResultsPageWithLoading(analysisData);
            showMessage('Opening analysis results...', 'success');
        } else {
            showMessage('Analysis not found', 'error');
        }
    });
}

function generateAnalysisDataFromHistory(historyItem) {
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
        hotelName: historyItem.hotelName,
        genuinePercentage: historyItem.genuine,
        fakePercentage: historyItem.fake,
        wordCloud: sampleWordClouds[randomIndex],
        frequentReviewers: sampleReviewers[randomIndex],
        individualReviews: sampleReviews[randomIndex],
        analysisId: historyItem.analysisId || generateAnalysisId(),
        timestamp: historyItem.timestamp || new Date().toISOString()
    };
}

function addInteractiveEffects() {
    document.addEventListener('mouseover', function(e) {
        if (e.target.closest('.history-item')) {
            const item = e.target.closest('.history-item');
            item.style.transform = 'translateY(-2px) scale(1.02)';
        }
    });

    document.addEventListener('mouseout', function(e) {
        if (e.target.closest('.history-item')) {
            const item = e.target.closest('.history-item');
            item.style.transform = 'translateY(0) scale(1)';
        }
    });

    document.addEventListener('click', function(e) {});
}
