let dietChart, exerciseChart, progressChart;
alert('Welcome to the Health Analyzer! Please enter your diet and exercise details to get started.');
alert('Ensure to take your medicine daily.');
let history = JSON.parse(localStorage.getItem('healthHistory')) || [];

function analyzeHealth() {
    // Get inputs
    const userName = document.getElementById('userName').value || 'User';
    const calories = parseFloat(document.getElementById('calories').value) || 0;
    const carbs = parseFloat(document.getElementById('carbs').value) || 0;
    const protein = parseFloat(document.getElementById('protein').value) || 0;
    const fat = parseFloat(document.getElementById('fat').value) || 0;
    const exerciseType = document.getElementById('exerciseType').value;
    const duration = parseFloat(document.getElementById('duration').value) || 0;
    const intensity = document.getElementById('intensity').value;
    const frequency = parseFloat(document.getElementById('frequency').value) || 0;

    // Validate
    if (calories <= 0 || carbs < 0 || protein < 0 || fat < 0 || duration < 0 || frequency < 0) {
        alert('Please enter valid positive numbers.');
        return;
    }

    // Diet Logic
    const macroCalories = (carbs * 4) + (protein * 4) + (fat * 9);
    const carbPercent = (carbs * 4 / macroCalories) * 100 || 0;
    const proteinPercent = (protein * 4 / macroCalories) * 100 || 0;
    const fatPercent = (fat * 9 / macroCalories) * 100 || 0;
    let dietStatus = 'Balanced';
    if (carbPercent > 65) dietStatus = 'High Carb';
    else if (proteinPercent > 35) dietStatus = 'High Protein';
    else if (fatPercent > 35) dietStatus = 'High Fat';

    // Exercise Logic
    const metValues = { cardio: { low: 6, medium: 8, high: 10 }, strength: { low: 3, medium: 5, high: 7 }, flexibility: { low: 2, medium: 4, high: 6 } };
    const met = metValues[exerciseType]?.[intensity] || 0;
    const burnedCalories = met * duration * 0.0175 * 70; // Approx for 70kg person
    const weeklyMins = duration * frequency;
    let exerciseStatus = 'Good';
    if (weeklyMins < 150 || !exerciseType) exerciseStatus = 'Needs Improvement';

    // Health Score (0-100)
    let score = 50;
    if (dietStatus === 'Balanced') score += 25;
    if (exerciseStatus === 'Good') score += 25;
    score += Math.min(calories / 20, 25); // Bonus for higher calories if balanced

    // Summary
    const summary = `<p>Hello ${userName}! Your health score: <strong>${score.toFixed(0)}/100</strong></p>
                    <p>Diet: ${dietStatus} (Carbs: ${carbPercent.toFixed(1)}%, Protein: ${proteinPercent.toFixed(1)}%, Fat: ${fatPercent.toFixed(1)}%)</p>
                    <p>Exercise: ${exerciseStatus} (Burned ~${burnedCalories.toFixed(0)} kcal, Weekly: ${weeklyMins} mins)</p>`;

    // Alerts
    let alerts = '';
    if (dietStatus !== 'Balanced') alerts += `<div class="alert alert-warning">Diet Alert: ${dietStatus}. Try balancing macros for better health.</div>`;
    if (exerciseStatus !== 'Good') alerts += `<div class="alert alert-danger">Exercise Alert: Aim for 150+ mins/week of moderate activity.</div>`;

    // Tips
    const tips = [
        'Aim for 45-65% carbs, 10-35% protein, 20-35% fat.',
        'Include cardio 3-5 days/week for heart health.',
        'Track water intake: 8 glasses/day.',
        'Get 7-9 hours of sleep nightly.'
    ];
    document.getElementById('tips').innerHTML = tips.map(tip => `<li class="list-group-item">${tip}</li>`).join('');

    // Update UI
    document.getElementById('summary').innerHTML = summary;
    document.getElementById('alerts').innerHTML = alerts;
    document.getElementById('results').classList.remove('d-none');

    // Charts
    updateCharts(carbPercent, proteinPercent, fatPercent, exerciseType, score);

    // Save to History
    const today = new Date().toLocaleDateString();
    history.push({ date: today, score, calories, exerciseMins: duration });
    if (history.length > 7) history.shift();
    localStorage.setItem('healthHistory', JSON.stringify(history));
    updateHistoryTable();
}

function updateCharts(carbPercent, proteinPercent, fatPercent, exerciseType, score) {
    // Diet Bar Chart
    if (dietChart) dietChart.destroy();
    const dietCtx = document.getElementById('dietChart').getContext('2d');
    dietChart = new Chart(dietCtx, {
        type: 'bar',
        data: {
            labels: ['Carbs (%)', 'Protein (%)', 'Fat (%)'],
            datasets: [{
                data: [carbPercent, proteinPercent, fatPercent],
                backgroundColor: ['#ff7675', '#74b9ff', '#fdcb6e']
            }]
        },
        options: { responsive: true, plugins: { legend: { display: false } } }
    });

    // Exercise Doughnut Chart
    if (exerciseChart) exerciseChart.destroy();
    const exerciseCtx = document.getElementById('exerciseChart').getContext('2d');
    exerciseChart = new Chart(exerciseCtx, {
        type: 'doughnut',
        data: {
            labels: ['Cardio', 'Strength', 'Flexibility'],
            datasets: [{
                data: [exerciseType === 'cardio' ? 1 : 0, exerciseType === 'strength' ? 1 : 0, exerciseType === 'flexibility' ? 1 : 0],
                backgroundColor: ['#00b894', '#e17055', '#a29bfe']
            }]
        },
        options: { responsive: true }
    });

    // Progress Line Chart
    if (progressChart) progressChart.destroy();
    const progressCtx = document.getElementById('progressChart').getContext('2d');
    progressChart = new Chart(progressCtx, {
        type: 'line',
        data: {
            labels: history.map(h => h.date),
            datasets: [{
                label: 'Health Score',
                data: history.map(h => h.score),
                borderColor: '#00b894',
                fill: false
            }]
        },
        options: { responsive: true }
    });
}

function updateHistoryTable() {
    const tbody = document.querySelector('#historyTable tbody');
    tbody.innerHTML = history.map(h => `<tr><td>${h.date}</td><td>${h.score.toFixed(0)}</td><td>${h.calories}</td><td>${h.exerciseMins}</td></tr>`).join('');
}

function resetData() {
    document.querySelectorAll('input, select').forEach(el => el.value = '');
    document.getElementById('results').classList.add('d-none');
    if (dietChart) dietChart.destroy();
    if (exerciseChart) exerciseChart.destroy();
    if (progressChart) progressChart.destroy();
}

// Load history on page load
updateHistoryTable();