// Results page JavaScript functionality

const hotelNameElement = document.getElementById('hotelName');
const pieChart = document.getElementById('pieChart');
const fakePercentage = document.getElementById('fakePercentage');
const genuinePercentage = document.getElementById('genuinePercentage');
const fakePercent = document.getElementById('fakePercent');
const genuinePercent = document.getElementById('genuinePercent');
const wordCloudContainer = document.getElementById('wordCloudContainer');
const frequentReviewersList = document.getElementById('frequentReviewersList');
const individualReviewsList = document.getElementById('individualReviewsList');
const downloadBtn = document.getElementById('downloadBtn');
const backBtn = document.getElementById('backBtn');
const loadingOverlay = document.getElementById('loadingOverlay');

let analysisData = {
    hotelName: "Grand Palace Hotel",
    genuinePercentage: 65,
    fakePercentage: 35,
    wordCloud: [],
    frequentReviewers: [],
    individualReviews: []
};

document.addEventListener('DOMContentLoaded', function () {
    initializeResultsPage();
    setupEventListeners();
    initializeErrorBoundary();
});

function initializeResultsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const dataFromUrl = urlParams.get('data');

    if (dataFromUrl) {
        try {
            analysisData = JSON.parse(decodeURIComponent(dataFromUrl));
        } catch (e) {
            console.error('Error parsing URL data:', e);
        }
    }

    loadAnalysisData();
    hideLoading();
}

function setupEventListeners() {
    downloadBtn?.addEventListener('click', handleDownload);

    backBtn?.addEventListener('click', handleBack);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            handleBack();
        }
    });
}

function loadAnalysisData() {
    try {
        updateHotelName();
        updatePieChart();
        updateWordCloud();
        updateFrequentReviewers();
        updateIndividualReviews();
    } catch (error) {
        console.error('Error loading analysis data:', error);
    }
}

function updateHotelName() {
    if (hotelNameElement && analysisData.hotelName) {
        hotelNameElement.textContent = analysisData.hotelName;
        document.title = `${analysisData.hotelName} - Review Analysis Results`;
    }
}

function updatePieChart() {
    const genuine = analysisData.genuinePercentage || 65;
    const fake = analysisData.fakePercentage || 35;

    if (fakePercentage) fakePercentage.textContent = `${fake}%`;
    if (genuinePercentage) genuinePercentage.textContent = `${genuine}%`;
    if (fakePercent) fakePercent.textContent = `${fake}%`;
    if (genuinePercent) genuinePercent.textContent = `${genuine}%`;

    if (pieChart) {
        const genuineDegrees = (genuine / 100) * 360;
        const gradient = `conic-gradient(
            #28a745 0deg ${genuineDegrees}deg,
            #e9ecef ${genuineDegrees}deg 360deg
        )`;
        pieChart.style.background = gradient;

        pieChart.style.transform = 'scale(0)';
        setTimeout(() => {
            pieChart.style.transition = 'transform 0.6s ease-out';
            pieChart.style.transform = 'scale(1)';
        }, 100);
    }
}

function updateWordCloud() {
    if (!analysisData.wordCloud) return;

    const container = document.getElementById('wordCloudContainer');
    const svg = document.getElementById('wordCloudSvg');

    if (!container || !svg) return;

    d3.select(svg).selectAll("*").remove();

    const containerRect = container.getBoundingClientRect();
    const width = Math.min(containerRect.width - 40, 800);
    const height = 400;

    svg.setAttribute('width', width);
    svg.setAttribute('height', height);

    const words = analysisData.wordCloud.map(d => ({
        text: d.word,
        size: Math.max(12, Math.min(60, d.size * 1.5))
    }));

    const colors = ['#2c3e50', '#3498db', '#e74c3c', '#f39c12', '#27ae60', '#9b59b6', '#1abc9c', '#34495e'];
    const colorScale = d3.scaleOrdinal(colors);

    const layout = d3.layout.cloud()
        .size([width, height])
        .words(words)
        .padding(8)
        .rotate(() => (Math.random() - 0.5) * 60)
        .font("Arial, sans-serif")
        .fontSize(d => d.size)
        .spiral("archimedean")
        .on("end", draw);

    layout.start();

    function draw(words) {
        const svgElement = d3.select(svg);
        const g = svgElement.append("g")
            .attr("transform", `translate(${width / 2},${height / 2})`);

        const text = g.selectAll("text")
            .data(words)
            .enter().append("text")
            .style("font-size", d => `${d.size}px`)
            .style("font-family", "Arial, sans-serif")
            .style("font-weight", "600")
            .style("fill", (d, i) => colorScale(i))
            .attr("text-anchor", "middle")
            .attr("class", "word-cloud-word")
            .attr("transform", d => `translate(${d.x},${d.y})rotate(${d.rotate})`)
            .text(d => d.text);

        text.on("mouseover", function (event, d) {
            d3.select(this)
                .transition()
                .duration(200)
                .style("fill", "#007bff")
                .style("font-size", `${d.size * 1.1}px`);
        })
            .on("mouseout", function (event, d) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .style("fill", colorScale(words.indexOf(d)))
                    .style("font-size", `${d.size}px`);
            });

        text.style("opacity", 0)
            .transition()
            .duration(1000)
            .delay((d, i) => i * 100)
            .style("opacity", 1);
    }
}

function updateFrequentReviewers() {
    if (!frequentReviewersList || !analysisData.frequentReviewers) return;

    frequentReviewersList.innerHTML = '';

    analysisData.frequentReviewers.forEach((reviewer, index) => {
        const reviewerElement = document.createElement('div');
        reviewerElement.className = 'reviewer-item';

        reviewerElement.innerHTML = `
            <span class="reviewer-name">${reviewer.name}</span>
            <span class="review-count">[${reviewer.reviewCount} reviews]</span>
        `;

        reviewerElement.style.opacity = '0';
        reviewerElement.style.transform = 'translateX(-20px)';
        setTimeout(() => {
            reviewerElement.style.transition = 'all 0.5s ease-out';
            reviewerElement.style.opacity = '1';
            reviewerElement.style.transform = 'translateX(0)';
        }, index * 150);

        frequentReviewersList.appendChild(reviewerElement);
    });
}

function updateIndividualReviews() {
    if (!individualReviewsList || !analysisData.individualReviews) return;

    individualReviewsList.innerHTML = '';

    analysisData.individualReviews.forEach((review, index) => {
        const reviewElement = document.createElement('div');
        reviewElement.className = 'review-item';

        const isGenuine = review.classification === 'genuine';
        const classificationClass = isGenuine ? 'genuine' : 'fake';
        const icon = isGenuine ? '+' : '-';
        const label = isGenuine ? 'Genuine' : 'Fake';

        reviewElement.innerHTML = `
            <div class="reviewer-name-review">${review.reviewer}</div>
            <div class="review-content">
                <span class="review-text">• ${review.reviewText}</span>
                <div class="review-classification ${classificationClass}">
                    <div class="classification-icon">${icon}</div>
                    <span>${label} ${review.percentage}%</span>
                </div>
            </div>
        `;

        reviewElement.style.opacity = '0';
        reviewElement.style.transform = 'translateY(20px)';
        setTimeout(() => {
            reviewElement.style.transition = 'all 0.5s ease-out';
            reviewElement.style.opacity = '1';
            reviewElement.style.transform = 'translateY(0)';
        }, index * 200);

        individualReviewsList.appendChild(reviewElement);
    });
}

function handleDownload() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    try {
        const now = new Date();
        const timestamp = now.toLocaleString();

        doc.setFontSize(16);
        doc.text("Hotel Review Analysis Report", 10, 20);

        doc.setFontSize(12);
        doc.text(`Hotel name: ${analysisData.hotelName}`, 10, 30);
        doc.text(`Date: ${timestamp}`, 10, 38);
        doc.text(`Overall percentage reviews are genuine: ${analysisData.genuinePercentage}%`, 10, 46);
        doc.text(`Overall percentage reviews are fake: ${analysisData.fakePercentage}%`, 10, 54);

        doc.setFont(undefined, 'bold');
        doc.text("Word cloud (frequent words):", 10, 68);
        doc.setFont(undefined, 'normal');
        let y = 76;
        analysisData.wordCloud.forEach(word => {
            doc.text(`- ${word.word}`, 10, y);
            y += 8;
        });

        doc.setFont(undefined, 'bold');
        doc.text("Frequent Reviewers:", 10, y + 6);
        doc.setFont(undefined, 'normal');
        y += 14;
        analysisData.frequentReviewers.forEach(reviewer => {
            doc.text(`- ${reviewer.name}: ${reviewer.reviewCount} reviews`, 10, y);
            y += 8;
        });

        doc.setFont(undefined, 'bold');
        doc.text("Reviews Result:", 10, y + 6);
        doc.setFont(undefined, 'normal');
        y += 14;
        analysisData.individualReviews.forEach((review, index) => {
            doc.text(
                `${index + 1}. ${review.reviewer}: [${review.classification.toUpperCase()} - ${review.percentage}%] ${review.reviewText}`,
                10,
                y
            );
            y += 8;
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
        });

        const safeHotelName = analysisData.hotelName.replace(/\s+/g, '_');
        doc.save(`${safeHotelName}_Analysis Result.pdf`);
    } catch (error) {
        console.error("Error generating PDF:", error);
        alert("Failed to generate styled PDF.");
    }
}

function handleBack() {
    if (window.history.length > 1) {
        window.history.back();
    } else {
        window.close();
        setTimeout(() => {
            showMessage('Please close this tab manually', 'info');
        }, 500);
    }
}

function hideLoading() {
    if (loadingOverlay) {
        loadingOverlay.classList.add('hidden');
    }
}

function initializeErrorBoundary() {
    window.addEventListener('error', (event) => {
        console.error('Global error:', event.error);
        showMessage('An unexpected error occurred. Please refresh the page.', 'error');
    });

    window.addEventListener('unhandledrejection', (event) => {
        console.error('Unhandled promise rejection:', event.reason);
        showMessage('An error occurred while processing your request.', 'error');
    });
}
