
from flask import send_from_directory

from flask import Flask, render_template, request, jsonify
import sqlite3
from datetime import datetime


def detect_anomalies(reading):

    alerts = []

    if reading["energy"] > 450:
        alerts.append({
            "type": "Energy",
            "message": "High energy consumption detected!",
            "level": "Warning"
        })

    if reading["water"] > 1300:
        alerts.append({
            "type": "Water",
            "message": "Possible excessive water usage detected!",
            "level": "Warning"
        })

    if reading["temperature"] > 30:
        alerts.append({
            "type": "Temperature",
            "message": "High temperature detected!",
            "level": "Warning"
        })

    return alerts


app = Flask(__name__)

DATABASE = "nexus_twin.db"


def init_db():
    conn = sqlite3.connect(DATABASE)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS readings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT,
            energy REAL,
            water REAL,
            occupancy INTEGER,
            temperature REAL
        )
    """)

    conn.commit()
    conn.close()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/readings", methods=["POST"])
def save_reading():
    data = request.get_json()

    conn = sqlite3.connect(DATABASE)

    conn.execute("""
        INSERT INTO readings
        (timestamp, energy, water, occupancy, temperature)
        VALUES (?, ?, ?, ?, ?)
    """, (
        datetime.now().strftime("%H:%M:%S"),
        data["energy"],
        data["water"],
        data["occupancy"],
        data["temperature"]
    ))

    conn.commit()
    conn.close()

    return jsonify({"message": "Reading saved successfully"})


@app.route("/api/readings", methods=["GET"])
def get_readings():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row

    rows = conn.execute("""
        SELECT * FROM readings
        ORDER BY id DESC
        LIMIT 10
    """).fetchall()

    conn.close()

    return jsonify([dict(row) for row in reversed(rows)])


@app.route("/api/anomalies")
def get_anomalies():

    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row

    row = conn.execute("""
        SELECT * FROM readings
        ORDER BY id DESC
        LIMIT 1
    """).fetchone()

    conn.close()

    if row is None:
        return jsonify([])

    reading = dict(row)
    alerts = detect_anomalies(reading)

    return jsonify(alerts)

@app.route("/api/forecast")
def get_forecast():

    conn = sqlite3.connect(DATABASE)

    row = conn.execute("""
        SELECT
            AVG(energy),
            AVG(water)
        FROM (
            SELECT energy, water
            FROM readings
            ORDER BY id DESC
            LIMIT 10
        )
    """).fetchone()

    conn.close()

    if row[0] is None:
        return jsonify({
            "energy_forecast": 0,
            "water_forecast": 0
        })

    return jsonify({
        "energy_forecast": round(row[0], 2),
        "water_forecast": round(row[1], 2)
    })


@app.route("/api/recommendations")
def get_recommendations():

    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row

    row = conn.execute("""
        SELECT energy, water, occupancy, temperature
        FROM readings
        ORDER BY id DESC
        LIMIT 1
    """).fetchone()

    conn.close()

    recommendations = []

    if row is None:
        return jsonify(["Waiting for campus readings."])

    if row["energy"] > 450:
        recommendations.append(
            "Energy usage is high. Switch off unused lights, fans and AC units."
        )

    if row["water"] > 1300:
        recommendations.append(
            "Water usage is high. Inspect pipelines and taps for possible leakage."
        )

    if row["temperature"] > 30:
        recommendations.append(
            "Temperature is high. Check ventilation and cooling systems."
        )

    if row["occupancy"] < 80 and row["energy"] > 300:
        recommendations.append(
            "Occupancy is low but energy usage is high. Review electricity usage in empty rooms."
        )

    if not recommendations:
        recommendations.append(
            "Resource usage is within configured limits. Continue monitoring energy and water consumption."
        )

    return jsonify(recommendations)
# Initialize database when the application starts
init_db()

@app.route("/service-worker.js")
def service_worker():
    response = send_from_directory(
        "static",
        "service-worker.js",
        mimetype="application/javascript"
    )
    response.headers["Service-Worker-Allowed"] = "/"
    response.headers["Cache-Control"] = "no-cache"
    return response

if __name__ == "__main__":
    app.run(debug=True)
