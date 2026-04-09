import os
import json
import sqlite3
from datetime import datetime, date
from flask import Flask, render_template, request, jsonify
import anthropic

app = Flask(__name__)
DB_PATH = "routines.db"


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS routines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            desk_work_hours REAL,
            sleep_hours REAL,
            exercise_minutes INTEGER,
            sns_hours REAL,
            diet_score INTEGER,
            stress_level INTEGER,
            smoking INTEGER,
            alcohol_days INTEGER,
            notes TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            generated_at TEXT NOT NULL,
            routine_summary TEXT,
            prediction_1y TEXT,
            prediction_5y TEXT,
            prediction_10y TEXT
        )
    """)
    conn.commit()
    conn.close()


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/enma")
def enma():
    return render_template("enma.html")


@app.route("/api/routines", methods=["GET"])
def get_routines():
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM routines ORDER BY date DESC LIMIT 30"
    ).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])


@app.route("/api/routines", methods=["POST"])
def save_routine():
    data = request.json
    conn = get_db()
    conn.execute(
        """INSERT OR REPLACE INTO routines
           (date, desk_work_hours, sleep_hours, exercise_minutes,
            sns_hours, diet_score, stress_level, smoking, alcohol_days, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            data.get("date", str(date.today())),
            data.get("desk_work_hours", 0),
            data.get("sleep_hours", 0),
            data.get("exercise_minutes", 0),
            data.get("sns_hours", 0),
            data.get("diet_score", 3),
            data.get("stress_level", 3),
            data.get("smoking", 0),
            data.get("alcohol_days", 0),
            data.get("notes", ""),
        ),
    )
    conn.commit()
    conn.close()
    return jsonify({"status": "ok"})


@app.route("/api/predict", methods=["POST"])
def predict():
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM routines ORDER BY date DESC LIMIT 30"
    ).fetchall()
    conn.close()

    if not rows:
        return jsonify({"error": "記録がありません。まずルーティンを記録してください。"}), 400

    routines = [dict(r) for r in rows]
    count = len(routines)

    avg = {
        "desk_work_hours": sum(r["desk_work_hours"] or 0 for r in routines) / count,
        "sleep_hours": sum(r["sleep_hours"] or 0 for r in routines) / count,
        "exercise_minutes": sum(r["exercise_minutes"] or 0 for r in routines) / count,
        "sns_hours": sum(r["sns_hours"] or 0 for r in routines) / count,
        "diet_score": sum(r["diet_score"] or 3 for r in routines) / count,
        "stress_level": sum(r["stress_level"] or 3 for r in routines) / count,
        "smoking": sum(r["smoking"] or 0 for r in routines) / count,
        "alcohol_days": sum(r["alcohol_days"] or 0 for r in routines) / count,
    }

    notes_list = [r["notes"] for r in routines if r["notes"]]

    summary = f"""直近{count}日間の平均ルーティン:
- デスクワーク: {avg['desk_work_hours']:.1f}時間/日
- 睡眠: {avg['sleep_hours']:.1f}時間/日
- 運動: {avg['exercise_minutes']:.0f}分/日
- SNS利用: {avg['sns_hours']:.1f}時間/日
- 食事の質(1-5): {avg['diet_score']:.1f}
- ストレスレベル(1-5): {avg['stress_level']:.1f}
- 喫煙(日/週): {avg['smoking']:.1f}
- 飲酒(日/週): {avg['alcohol_days']:.1f}
"""
    if notes_list:
        summary += f"\nメモ: {'; '.join(notes_list[:5])}"

    client = anthropic.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

    prompt = f"""あなたは健康・ライフスタイル予測の専門家です。
以下のユーザーの日常ルーティンデータを分析し、このまま続けた場合の将来予測を行ってください。

{summary}

以下のJSON形式で回答してください（他のテキストは不要）:
{{
  "routine_analysis": "現在のルーティンの分析（2-3文）",
  "prediction_1y": {{
    "title": "1年後の姿",
    "body": "具体的な予測（3-4文）",
    "risks": ["リスク1", "リスク2"],
    "positives": ["良い点1", "良い点2"],
    "score": 健康スコア1-100の数値
  }},
  "prediction_5y": {{
    "title": "5年後の姿",
    "body": "具体的な予測（3-4文）",
    "risks": ["リスク1", "リスク2", "リスク3"],
    "positives": ["良い点1"],
    "score": 健康スコア1-100の数値
  }},
  "prediction_10y": {{
    "title": "10年後の姿",
    "body": "具体的な予測（3-4文）",
    "risks": ["リスク1", "リスク2", "リスク3"],
    "positives": ["良い点1"],
    "score": 健康スコア1-100の数値
  }},
  "advice": ["改善アドバイス1", "改善アドバイス2", "改善アドバイス3"]
}}

予測は科学的根拠に基づき、リアルかつ具体的に記述してください。"""

    response = client.messages.create(
        model="claude-opus-4-6",
        max_tokens=2000,
        thinking={"type": "adaptive"},
        messages=[{"role": "user", "content": prompt}],
    )

    text = next(b.text for b in response.content if b.type == "text")

    # Strip markdown code fences if present
    text = text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        text = "\n".join(lines[1:-1] if lines[-1] == "```" else lines[1:])

    result = json.loads(text)
    result["routine_summary"] = summary

    conn = get_db()
    conn.execute(
        """INSERT INTO predictions
           (generated_at, routine_summary, prediction_1y, prediction_5y, prediction_10y)
           VALUES (?, ?, ?, ?, ?)""",
        (
            datetime.now().isoformat(),
            summary,
            json.dumps(result["prediction_1y"], ensure_ascii=False),
            json.dumps(result["prediction_5y"], ensure_ascii=False),
            json.dumps(result["prediction_10y"], ensure_ascii=False),
        ),
    )
    conn.commit()
    conn.close()

    return jsonify(result)


@app.route("/api/predictions/history", methods=["GET"])
def prediction_history():
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM predictions ORDER BY generated_at DESC LIMIT 10"
    ).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])


if __name__ == "__main__":
    init_db()
    app.run(debug=True, host="0.0.0.0", port=5000)
