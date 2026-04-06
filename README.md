# 🔮 ルーティン未来予測アプリ

日々のルーティンを記録して、AIがこのまま続けた場合の1年後・5年後・10年後を予測するアプリです。

## セットアップ

```bash
pip install -r requirements.txt
cp .env.example .env
# .env に ANTHROPIC_API_KEY を設定
```

## 起動

```bash
python app.py
```

ブラウザで http://localhost:5000 を開く

## 機能

- **記録する**: デスクワーク・睡眠・運動・SNS利用・食事・ストレスなどを日々記録
- **未来を予測**: AIが記録を分析し、1年後・5年後・10年後の健康状態を予測
- **記録一覧**: 過去の記録を確認

## 技術スタック

- Backend: Python / Flask
- AI: Claude API (claude-opus-4-6) with adaptive thinking
- DB: SQLite
- Frontend: Vanilla HTML/CSS/JS
