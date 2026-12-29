# 韓文學習網站（TOPIK 1–3）

Kevin 的韓文自學網站，純靜態 HTML/CSS/JS，可直接放在 GitHub Pages。

## 第一批（已完成）

- `index.html` — 首頁：學習計畫（字母→TOPIK 1→2→3）、TOPIK 1–3 級能力說明、各頁入口
- `alphabet.html` — 40 個字母（基本子音 14、雙子音 5、基本母音 10、複合母音 11）：SVG 筆順動畫（編號＋重播）、名稱、羅馬拼音、發音說明、例字（中英對照）
- `syllables.html` — 音節組合、收音 7 個代表音、連音／鼻音化／ㅎ 弱化／緊音化／ㄹ 唸法，附例字與拼讀練習
- `vocabulary.html` — TOPIK 1 核心單字 341 個，8 個主題，每字韓／中／英＋發音，每主題 3 句例句
- `grammar.html` — TOPIK 1 核心文法 28 條，每條用法說明＋2 句例句（韓／中／英）
- `practice.html` — 仿 TOPIK I 小測驗 18 題（聽力 8 題用 TTS 唸題、閱讀 10 題），即時判分＋解析
- `style.css` / `app.js` — 共用樣式與發音函式 `speak(text)`（speechSynthesis，ko-KR，按鈕觸發）

## 第二批待補

- TOPIK 2 級：單字擴充至約 1,500 字、文法（-(으)ㄹ게요、-네요、-아/어 보다、間接引語入門等）、聽力／閱讀練習加量
- TOPIK 3 級：單字約 2,500 字、TOPIK II 入門文法、寫作句型、長篇閱讀與聽力
- 進度勾選（localStorage）與單字閃卡複習

## 上線方式

在 GitHub 建立 repo `korean-study`，上傳本資料夾全部檔案，Settings → Pages → Deploy from branch → main → /(root) → Save。
