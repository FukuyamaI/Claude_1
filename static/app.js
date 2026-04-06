// Tab switching
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${tab}`).classList.add("active");
    if (tab === "history") loadHistory();
  });
});

// Set today's date as default
document.getElementById("input-date").value = new Date().toISOString().slice(0, 10);

// Rating buttons
function setupRating(groupId, hiddenId) {
  const group = document.getElementById(groupId);
  group.querySelectorAll(".rating-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      group.querySelectorAll(".rating-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(hiddenId).value = btn.dataset.value;
    });
  });
}

setupRating("diet-rating", "diet-score");
setupRating("stress-rating", "stress-level");

// Save routine
document.getElementById("routine-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("save-message");

  const data = {
    date: document.getElementById("input-date").value,
    desk_work_hours: parseFloat(document.getElementById("desk-work").value) || 0,
    sleep_hours: parseFloat(document.getElementById("sleep").value) || 0,
    exercise_minutes: parseInt(document.getElementById("exercise").value) || 0,
    sns_hours: parseFloat(document.getElementById("sns").value) || 0,
    diet_score: parseInt(document.getElementById("diet-score").value) || 3,
    stress_level: parseInt(document.getElementById("stress-level").value) || 3,
    smoking: parseInt(document.getElementById("smoking").value) || 0,
    alcohol_days: parseInt(document.getElementById("alcohol").value) || 0,
    notes: document.getElementById("notes").value,
  };

  try {
    const res = await fetch("/api/routines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      msgEl.textContent = "✅ 記録しました！";
      msgEl.className = "message success";
      msgEl.classList.remove("hidden");
      setTimeout(() => msgEl.classList.add("hidden"), 3000);
    } else {
      throw new Error("保存に失敗しました");
    }
  } catch (err) {
    msgEl.textContent = "❌ " + err.message;
    msgEl.className = "message error";
    msgEl.classList.remove("hidden");
  }
});

// Predict
document.getElementById("predict-btn").addEventListener("click", async () => {
  const loadingEl = document.getElementById("predict-loading");
  const errorEl = document.getElementById("predict-error");
  const resultEl = document.getElementById("prediction-result");
  const btn = document.getElementById("predict-btn");

  loadingEl.classList.remove("hidden");
  errorEl.classList.add("hidden");
  resultEl.classList.add("hidden");
  btn.disabled = true;

  try {
    const res = await fetch("/api/predict", { method: "POST" });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "予測に失敗しました");
    }

    renderPrediction(data);
    resultEl.classList.remove("hidden");
    resultEl.scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    errorEl.textContent = "❌ " + err.message;
    errorEl.classList.remove("hidden");
  } finally {
    loadingEl.classList.add("hidden");
    btn.disabled = false;
  }
});

function scoreClass(score) {
  if (score >= 70) return "good";
  if (score >= 40) return "medium";
  return "bad";
}

function renderPrediction(data) {
  document.getElementById("routine-analysis").textContent = data.routine_analysis;

  ["1y", "5y", "10y"].forEach((period) => {
    const pred = data[`prediction_${period}`];
    document.getElementById(`title-${period}`).textContent = pred.title;
    document.getElementById(`body-${period}`).textContent = pred.body;

    const scoreEl = document.getElementById(`score-${period}`);
    scoreEl.textContent = pred.score;
    scoreEl.className = `score-value ${scoreClass(pred.score)}`;

    const risksEl = document.getElementById(`risks-${period}`);
    risksEl.innerHTML = pred.risks.map((r) => `<span class="tag">⚠️ ${r}</span>`).join("");

    const posEl = document.getElementById(`positives-${period}`);
    posEl.innerHTML = (pred.positives || []).map((p) => `<span class="tag">✓ ${p}</span>`).join("");
  });

  const adviceList = document.getElementById("advice-list");
  adviceList.innerHTML = (data.advice || []).map((a) => `<li>${a}</li>`).join("");
}

// Load history
async function loadHistory() {
  const container = document.getElementById("history-list");
  container.innerHTML = '<p class="empty-msg">読み込み中...</p>';

  try {
    const res = await fetch("/api/routines");
    const rows = await res.json();

    if (rows.length === 0) {
      container.innerHTML = '<p class="empty-msg">まだ記録がありません</p>';
      return;
    }

    const dietLabels = ["", "最悪", "悪い", "普通", "良い", "完璧"];
    const stressLabels = ["", "なし", "少し", "普通", "高め", "限界"];

    container.innerHTML = rows.map((r) => `
      <div class="history-entry">
        <div class="history-date">📅 ${r.date}</div>
        <div class="history-stats">
          <div class="stat-item">💻 デスクワーク: <strong>${r.desk_work_hours}h</strong></div>
          <div class="stat-item">😴 睡眠: <strong>${r.sleep_hours}h</strong></div>
          <div class="stat-item">🏃 運動: <strong>${r.exercise_minutes}分</strong></div>
          <div class="stat-item">📱 SNS: <strong>${r.sns_hours}h</strong></div>
          <div class="stat-item">🥗 食事: <strong>${dietLabels[r.diet_score] || r.diet_score}</strong></div>
          <div class="stat-item">😤 ストレス: <strong>${stressLabels[r.stress_level] || r.stress_level}</strong></div>
          ${r.smoking > 0 ? `<div class="stat-item">🚬 喫煙: <strong>${r.smoking}日/週</strong></div>` : ""}
          ${r.alcohol_days > 0 ? `<div class="stat-item">🍺 飲酒: <strong>${r.alcohol_days}日/週</strong></div>` : ""}
          ${r.notes ? `<div class="stat-item" style="grid-column:1/-1">📝 ${r.notes}</div>` : ""}
        </div>
      </div>
    `).join("");
  } catch (err) {
    container.innerHTML = `<p class="empty-msg">読み込みに失敗しました: ${err.message}</p>`;
  }
}
