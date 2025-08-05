document.addEventListener('DOMContentLoaded', () => {
    const progressCircle = document.querySelector('.progress-ring__circle');
    const progressText = document.querySelector('.progress-text');
    const radius = 50;
    const circumference = 2 * Math.PI * radius;

    progressCircle.style.strokeDasharray = `${circumference}`;
    progressCircle.style.strokeDashoffset = `${circumference}`;

    const urlParams = new URLSearchParams(window.location.search);
    const data = urlParams.get("data");

    if (!data) {
        alert("No data received.");
        return;
    }

    let progress = 0;
    const interval = setInterval(() => {
        progress += 1;
        if (progress > 100) progress = 100;

        const offset = circumference - (progress / 100) * circumference;
        progressCircle.style.strokeDashoffset = offset;
        progressText.textContent = `${progress}%`;

        if (progress === 100) {
            clearInterval(interval);
            const data = new URLSearchParams(window.location.search).get("data");
            window.location.href = `results.html?data=${data}`;
        }
    }, 50); // Now it's 5 seconds total (100 * 50ms)

});
