let totalProduction = 12450;
let okParts = 12100;
let nokParts = 350;
let isLoggedIn = false;

let labels = [];
let data = [];

let productionChart;

let shiftStart = new Date();
let shiftDuration = 8 * 60 * 60 * 1000;

function updateKPIs() {

    if (!isLoggedIn) return;

    let newParts = Math.floor(Math.random() * 5) + 1;
    let defectChance = Math.random();

    shiftData[currentShift].production += newParts;

    if (defectChance > 0.85) {
        shiftData[currentShift].nok += 1;
    } else {
        shiftData[currentShift].ok += newParts;
    }

    let total = shiftData[currentShift].production;
    let ok = shiftData[currentShift].ok;
    let nok = shiftData[currentShift].nok;

    let oee = total > 0 ? ((ok / total) * 100).toFixed(1) : 0;

    document.getElementById("totalProduction").innerText = total;
    document.getElementById("okParts").innerText = ok;
    document.getElementById("nokParts").innerText = nok;
    document.getElementById("oee").innerText = oee + "%";
}

function updateShiftTimer() {
    let now = new Date();
    let elapsed = now - shiftStart;

    let remaining = shiftDuration - elapsed;

    if (remaining <= 0) {
        // Reset shift (new shift starts)
        shiftStart = new Date();
        remaining = shiftDuration;
    }

    let hours = Math.floor(remaining / (1000 * 60 * 60));
    let minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    let seconds = Math.floor((remaining % (1000 * 60)) / 1000);

    document.getElementById("shiftTimer").innerText =
        `Shift Time Left: ${hours.toString().padStart(2,'0')}:` +
        `${minutes.toString().padStart(2,'0')}:` +
        `${seconds.toString().padStart(2,'0')}`;
}

setInterval(updateShiftTimer, 1000);
let shiftData = {
    A: { production: 0, ok: 0, nok: 0 },
    B: { production: 0, ok: 0, nok: 0 },
    C: { production: 0, ok: 0, nok: 0 }
};

let currentShift = "A";
let currentOperator = "";
function loginOperator() {
    const name = document.getElementById("operatorName").value;

    if (!name) {
        alert("Enter operator name");
        return;
    }

    currentOperator = name;
    isLoggedIn = true;

    document.getElementById("currentOperator").innerText =
        `Operator: ${name} (Shift ${currentShift})`;
}
function shiftEndingAlert() {
    let now = new Date();
    let minutes = now.getMinutes();

    // simple simulation: alert every 55+ minute
    if (minutes >= 55) {
        console.log("⚠ Shift ending soon!");

        document.body.style.border = "3px solid red";

        alert("⚠ Shift ending in few minutes!");
    }
}

setInterval(shiftEndingAlert, 60000);
function updateComparison() {
    document.getElementById("shiftA").innerText = shiftData.A.production;
    document.getElementById("shiftB").innerText = shiftData.B.production;
    document.getElementById("shiftC").innerText = shiftData.C.production;
}

setInterval(updateComparison, 2000);
function updateChart() {

    if (!isLoggedIn) return;

    const now = new Date();
    const time = now.getHours() + ":" + now.getMinutes();

    let newValue = Math.floor(Math.random() * 30) + 130;

    labels.push(time);
    data.push(newValue);

    if (labels.length > 10) {
        labels.shift();
        data.shift();
    }

    productionChart.update();
}
window.onload = function () {

    const ctx = document.getElementById("productionChart").getContext("2d");

    productionChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Production",
                data: data,
                borderColor: "#3b82f6",
                backgroundColor: "rgba(59,130,246,0.2)",
                fill: true,
                tension: 0.4
            }]
        }
    });

    setInterval(mainLoop, 2000);
};
function mainLoop() {
    if (!isLoggedIn) return;

    updateKPIs();
    updateChart();
    updateComparison();
}
function exportShiftReport(shift) {

    let data = shiftData[shift];

    if (!data) {
        alert("No data found for shift " + shift);
        return;
    }

    let oee = data.production > 0
        ? ((data.ok / data.production) * 100).toFixed(2)
        : 0;

    // CSV content
    let csvContent =
        "Shift,Production,OK,NOK,OEE%\n" +
        `${shift},${data.production},${data.ok},${data.nok},${oee}`;

    // Create file
    let blob = new Blob([csvContent], { type: "text/csv" });
    let url = URL.createObjectURL(blob);

    // Download
    let a = document.createElement("a");
    a.href = url;
    a.download = `Shift_${shift}_Report.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}