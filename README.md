# VBSPU BCA – Discrete Mathematics (NBC 202)

**Live Site:** https://rg100152.github.io/vbspu-bca-discrete-mathematics/

A free, frontend-only educational website for VBSPU BCA students to study Discrete Mathematics.

## File Structure
```text
VBSPU-BCA-Discrete-Mathematics/
├── index.html
├── style.css
├── script.js
├── data/           # syllabus.json + unit1..unit5.json
├── assets/         # logo.svg, venn-diagram.svg, graph-basic.svg, truth-table.svg
├── visuals/        # additional SVG diagrams
└── README.md
```

## Features
- 100% Free and Open Source
- No Backend Required (Pure HTML/CSS/JS)
- Dark Mode Support
- Math Formula Rendering (KaTeX)
- Mobile Responsive
- Progress tracking, global search (Ctrl+K), MCQ quizzes

## How to Run Locally
1. Clone this repository.
2. Open `index.html` directly in your browser (works offline via embedded data), or serve with a local server.
3. If you edit files in `data/`, regenerate `data.js`:
   `python3 -c "import json; d={'syllabus':json.load(open('data/syllabus.json')),'units':{}}; [d['units'].update({'unit%d'%i:json.load(open('data/unit%d.json'%i))}) for i in range(1,6)]; open('data.js','w').write('window.__DATA__ = '+json.dumps(d,ensure_ascii=False)+';')"`

## Deployment on GitHub Pages
1. Push this repository to GitHub.
2. Go to Settings > Pages.
3. Select `main` branch and `/root` folder.
4. Click Save. Your site is live!
