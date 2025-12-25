Loan Affordability Electron + React (Hackathon)

Quick start

1. Install dependencies:

```bash
npm install
```

2. Run dev server and Electron (two terminals):

Terminal 1 (Vite dev server):
```bash
npm run dev
```

Terminal 2 (Electron):
```bash
npm run start
```

Files of interest
- `src/utils/csvParser.js`: CSV parsing and normalization.
- `src/utils/finance.js`: Income detection, expense analysis, EMI, affordability logic.
- `src/utils/aiPrompt.js`: Builds the prompt to send to an LLM using calculated numbers.
- `src/renderer/ui`: React components with Upload → Analysis → Loan Inputs → Result flow.
- `samples/sample_statement.csv`: example CSV for testing.

Notes
- The AI prompt is built to include only computed facts; integrate your LLM client (OpenAI, etc.) and pass the prompt verbatim to get a natural-language explanation.
- The app currently stores data in-memory; add SQLite persistence (e.g., `better-sqlite3`) if persistent storage is needed.
