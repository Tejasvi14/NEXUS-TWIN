
const labels = [];
const energyData = [];
const waterData = [];



// NEXUS-TWIN notification management

let previousAlertKeys = new Set();

let notificationsEnabled =
    localStorage.getItem("nexusNotificationsEnabled") === "true";

const notificationButton =
    document.getElementById("enable-notifications");

const disableButton =
    document.getElementById("disable-notifications");

const notificationStatus =
    document.getElementById("notification-status");

function updateNotificationStatus() {
    if (!notificationStatus) return;

    notificationStatus.textContent = notificationsEnabled
        ? "Notifications are enabled."
        : "Notifications are disabled.";
}

// Enable notifications
if (notificationButton) {
    notificationButton.addEventListener("click", async () => {

        if (!("Notification" in window)) {
            notificationStatus.textContent =
                "Notifications are not supported by this browser.";
            return;
        }

        const permission = await Notification.requestPermission();

        if (permission === "granted") {
            notificationsEnabled = true;

            localStorage.setItem(
                "nexusNotificationsEnabled",
                "true"
            );

            previousAlertKeys = new Set();

            updateNotificationStatus();

        } else {
            notificationsEnabled = false;

            localStorage.setItem(
                "nexusNotificationsEnabled",
                "false"
            );

            updateNotificationStatus();
        }
    });
}

// Disable notifications
if (disableButton) {
    disableButton.addEventListener("click", () => {

        notificationsEnabled = false;

        localStorage.setItem(
            "nexusNotificationsEnabled",
            "false"
        );

        updateNotificationStatus();
    });
}

// Display notifications for new anomalies
async function notifyNewAlerts(alerts) {

    if (!notificationsEnabled) return;

    if (!("Notification" in window)) return;

    if (Notification.permission !== "granted") return;

    const currentAlertKeys = new Set();

    for (const alert of alerts) {

        const key = `${alert.type}-${alert.message}`;

        currentAlertKeys.add(key);

        if (!previousAlertKeys.has(key)) {

            try {
                const registration =
                    await navigator.serviceWorker.ready;

                await registration.showNotification(
                    `NEXUS-TWIN: ${alert.type} Warning`,
                    {
                        body: alert.message,
                        icon: "/static/icons/nexus-icon.svg",
                        tag: `nexus-${alert.type}`
                    }
                );

            } catch (error) {
                console.error("Notification error:", error);
            }
        }
    }

    previousAlertKeys = currentAlertKeys;
}

// Restore saved notification preference
updateNotificationStatus();


const energyChart = new Chart(
    document.getElementById("energyChart"),
    {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Energy (kWh)",
                data: energyData,
                borderColor: "#15803d",
                backgroundColor: "rgba(21,128,61,0.1)",
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true
        }
    }
);

const waterChart = new Chart(
    document.getElementById("waterChart"),
    {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Water (Litres)",
                data: waterData,
                backgroundColor: "#38a3d1"
            }]
        },
        options: {
            responsive: true
        }
    }
);


async function updateDashboard() {

    const reading = {
        energy: Math.floor(Math.random() * 500) + 100,
        water: Math.floor(Math.random() * 1000) + 500,
        occupancy: Math.floor(Math.random() * 300) + 50,
        temperature: Number((Math.random() * 10 + 20).toFixed(1))
    };

    // Update dashboard cards
    document.getElementById("energy").innerText =
        reading.energy + " kWh";

    document.getElementById("water").innerText =
        reading.water + " Litres";

    document.getElementById("occupancy").innerText =
        reading.occupancy + " People";

    document.getElementById("temperature").innerText =
        reading.temperature + " °C";

    try {
        // Save reading to Flask database
        await fetch("/api/readings", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(reading)
        });


const anomalyResponse = await fetch("/api/anomalies");
const alerts = await anomalyResponse.json();
await notifyNewAlerts(alerts);

const alertBox = document.getElementById("alerts");

if (alerts.length === 0) {
    alertBox.innerHTML =
        '<div class="no-alert">No anomalies detected. Campus readings are within the configured limits.</div>';
} else {
    alertBox.innerHTML = alerts.map(alert => `
        <div class="alert">
            <strong>${alert.type} - ${alert.level}</strong>
            <p>${alert.message}</p>
        </div>
    `).join("");
}


        // Get latest readings from database
        const response = await fetch("/api/readings");
        const history = await response.json();

        labels.length = 0;
        energyData.length = 0;
        waterData.length = 0;

        history.forEach(item => {
            labels.push(item.timestamp);
            energyData.push(item.energy);
            waterData.push(item.water);
        });

        energyChart.update();
        waterChart.update();

    } catch (error) {
        console.error("Database error:", error);
    }
}

updateDashboard();
setInterval(updateDashboard, 3000);


async function updateForecast() {

    try {
        const response = await fetch("/api/forecast");
        const forecast = await response.json();

        document.getElementById("energyForecast").innerText =
            forecast.energy_forecast + " kWh";

        document.getElementById("waterForecast").innerText =
            forecast.water_forecast + " Litres";

    } catch (error) {
        console.error("Forecast error:", error);
    }
}

updateForecast();
setInterval(updateForecast, 10000);


async function updateRecommendations() {

    try {
        const response = await fetch("/api/recommendations");
        const recommendations = await response.json();

        const box = document.getElementById("recommendations");

        box.innerHTML = recommendations.map(item => `
            <div class="recommendation">
                <strong>Recommendation</strong>
                <p>${item}</p>
            </div>
        `).join("");

    } catch (error) {
        console.error("Recommendation error:", error);
    }
}

updateRecommendations();
setInterval(updateRecommendations, 10000);



// Register NEXUS-TWIN service worker
if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
        try {
            const registration =
                await navigator.serviceWorker.register(
                    "/service-worker.js"
                );

            console.log(
                "NEXUS-TWIN Service Worker registered:",
                registration.scope
            );

        } catch (error) {
            console.error(
                "Service Worker registration failed:",
                error
            );
        }
    });
}

// NEXUS-TWIN splash screen
document.addEventListener("DOMContentLoaded", () => {

    const splash = document.getElementById("app-splash");

    if (!splash) return;

    const isInstalledApp =
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true;

    if (isInstalledApp) {
        setTimeout(() => {
            splash.classList.add("hide");

            setTimeout(() => {
                splash.remove();
            }, 450);

        }, 1500);
    }
});