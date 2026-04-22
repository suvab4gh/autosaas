# AutoSaaS 🏆

> **The world's first self-monetizing SaaS factory.**
> *A submission for the Build with Locus Hackathon.*

## 💡 The Vision

Most AI agents only do one thing: "user describes app → agent deploys it." That's a one-way street. **AutoSaaS** closes the economic loop.

Describe a SaaS idea in plain English. AutoSaaS autonomously:
1. Generates full-stack code (React + FastAPI + Postgres).
2. Pushes to GitHub and deploys via **Build with Locus**.
3. Injects a monetization layer via **Checkout with Locus**.
4. Funnels end-user revenue into a **Locus Wallet**.
5. Automatically pays for its own $0.25/service hosting costs.

The result is an app that **pays for its own existence.** Nothing escapes the loop.

---

## 🏗 Tech Stack

*   **Frontend**: Pure HTML, CSS (Vanilla + Custom CSS Custom Properties), and Vanilla JS for a premium, lightweight, zero-dependency landing page.
*   **Orchestration Engine (Backend)**: Python / FastAPI.
*   **AI Engine**: Claude API (claude-3.5-sonnet).
*   **Infrastructure**: Locus Build API, Locus Checkout, Locus Wallet.

---

## 🚀 How to Run Locally

This project features a fully functional frontend dashboard that connects to a FastAPI orchestrator simulating the live pipeline (via Server-Sent Events).

### 1. Start the Backend Orchestrator

```bash
cd api
python -m venv venv

# On Windows:
.\venv\Scripts\activate
# On Mac/Linux:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn index:app --reload
```
*The backend will now be running on `http://localhost:8000`.*

### 2. Run the Frontend

Simply open the `index.html` file in your browser.
Click the **"Build It"** button in the Demo section, and watch the real-time event stream from the FastAPI backend update the UI.

---

## 🌐 Deploying to Vercel

The repository is already configured with a `vercel.json` and a Serverless Python setup.

1. Install the Vercel CLI: `npm i -g vercel`
2. Run the deploy command from the project root:
```bash
vercel
```
Vercel will statically host the `index.html` frontend and automatically deploy the `api/index.py` folder as a Serverless Python Function.

---

## 🔁 The 5-Step Agent Loop

1. **Intake**: Claude analyzes intent, generates app spec, DB schema, and architecture plan.
2. **Code Gen**: Full-stack code written autonomously.
3. **Deploy**: Locus Build API fires, returning a live URL in seconds.
4. **Monetize**: Agent auto-injects Checkout with Locus into the live app.
5. **Self-Fund**: Hosting costs are auto-deducted from wallet revenue. Net profit returned.
