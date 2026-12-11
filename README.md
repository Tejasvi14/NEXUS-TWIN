# NEXUS-TWIN
## An Agentic Digital Twin for Intelligent Campus Sustainability

### 1. Project Overview

NEXUS-TWIN is a smart campus sustainability monitoring prototype designed to monitor and analyze important campus resources such as electricity, water, occupancy, and temperature.

The application provides a web-based dashboard with simulated campus readings, resource consumption charts, anomaly alerts, forecasting estimates, and sustainability recommendations.

### 2. Project Objectives

- Monitor campus energy and water consumption.
- Display occupancy and temperature readings.
- Store monitoring data using SQLite.
- Identify unusual resource consumption using threshold-based anomaly detection.
- Estimate resource usage using recent historical averages.
- Generate sustainability recommendations.

### 3. Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web application and APIs |
| HTML | Dashboard structure |
| CSS | Dashboard styling |
| JavaScript | Dynamic dashboard updates |
| Chart.js | Resource consumption charts |
| SQLite | Reading storage |

### 4. Project Modules

1. **Campus Monitoring Module:** Displays energy, water, occupancy, and temperature readings.
2. **Resource Analytics Module:** Displays energy and water consumption charts.
3. **Anomaly Detection Module:** Checks readings against configured thresholds and generates warnings.
4. **Forecasting Module:** Calculates average energy and water usage from the latest 10 stored readings.
5. **Recommendation Module:** Generates sustainability suggestions based on current readings.

### 5. Project Folder Structure

```text
NEXUS-TWIN/
│
├── app.py
├── nexus_twin.db
├── requirements.txt
├── README.md
│
├── templates/
│   └── index.html
│
├── static/
│   ├── style.css
│   └── script.js
│
└── venv/
```

Note: The database file is generated automatically when the application starts. The `venv` folder is created during environment setup.

### 6. Installation and Execution

**Prerequisites**
- Python installed
- Visual Studio Code
- Internet connection for loading Chart.js from its CDN

**Step 1: Open the project folder**

Open the NEXUS-TWIN folder in Visual Studio Code.

**Step 2: Create a virtual environment**

```bash
python -m venv venv
```

**Step 3: Activate the environment on Windows PowerShell**

```powershell
.\venv\Scripts\Activate.ps1
```

**Step 4: Install dependencies**

```bash
pip install -r requirements.txt
```

**Step 5: Start the application**

```bash
python app.py
```

**Step 6: Open the dashboard**

Visit:

http://127.0.0.1:5000

### 7. API Endpoints

| Endpoint | Function |
|---|---|
| `/` | Displays the dashboard |
| `/api/readings` | Retrieves or stores readings |
| `/api/anomalies` | Checks the latest reading for anomalies |
| `/api/forecast` | Returns recent-reading averages |
| `/api/recommendations` | Generates sustainability suggestions |

### 8. Database

The application uses SQLite to store campus readings in the `readings` table.

Stored fields include:
- Reading ID
- Timestamp
- Energy consumption
- Water consumption
- Occupancy
- Temperature

### 9. Implementation Notes and Limitations

- The current prototype uses simulated campus readings, not physical IoT sensor data.
- Anomaly detection uses configured threshold rules.
- Forecasting uses the average of the latest 10 stored readings.
- Sustainability recommendations are generated using predefined rules.
- The current modules are separate software components; they are not yet autonomous AI agents.
- No real campus resource savings or prediction accuracy measurements have been established.

### 10. Future Enhancements

- Integration with real IoT sensors.
- Machine-learning-based anomaly detection.
- Advanced time-series forecasting.
- Autonomous agent coordination.
- Campus building-wise resource monitoring.
- Actual resource-saving analysis.

### 11. Conclusion

NEXUS-TWIN demonstrates how a digital-twin-inspired software prototype can support campus sustainability monitoring through resource visualization, data storage, anomaly alerts, forecasting estimates, and recommendations.