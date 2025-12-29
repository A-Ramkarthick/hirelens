# FairLens HR - Ethical AI for Fair & Transparent HR Decision-Making

A hackathon prototype that audits hiring decisions for bias and generates explainable fairness reports.

## 🎯 What This App Does

**FairLens HR** helps HR teams ensure their hiring decisions are fair and unbiased by:

1. **Recording Hiring Decisions**: HR enters daily hiring decisions via a simple form
2. **Bulk Import**: Upload CSV files containing historical hiring records
3. **Real-Time Analytics**: View selection rates and breakdowns by demographics
4. **Bias Auditing**: Generate comprehensive fairness reports that:
   - Detect selection rate disparities across protected groups (gender, age, college tier, referral)
   - Perform merit-controlled analysis using machine learning
   - Flag data integrity issues
   - Provide actionable recommendations

## 📁 Project Structure

```
fairlens-hr/
├── backend/                    # FastAPI Python backend
│   ├── main.py                 # API endpoints
│   ├── models.py               # SQLModel data models
│   ├── database.py             # SQLite database setup
│   ├── bias_analysis.py        # Bias detection logic
│   └── requirements.txt        # Python dependencies
│
└── frontend/                   # React TypeScript frontend
    ├── src/
    │   ├── components/
    │   │   └── Layout.tsx      # Dashboard layout with sidebar
    │   ├── pages/
    │   │   ├── Dashboard.tsx   # Metrics overview with charts
    │   │   ├── Records.tsx     # HR entry form
    │   │   ├── Upload.tsx      # CSV upload page
    │   │   └── Reports.tsx     # Fairness report generation
    │   ├── services/
    │   │   └── api.ts          # API client
    │   ├── App.tsx             # Main app component
    │   ├── main.tsx            # Entry point
    │   └── index.css           # Tailwind styles
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    └── index.html
```

## 🗄️ Data Schema

### CSV Format / Database Fields

| Field | Type | Values | Description |
|-------|------|--------|-------------|
| `candidate_id` | string | e.g., "CAND-001" | Unique identifier |
| `role_applied` | string | e.g., "Software Engineer" | Job role |
| `skill_score` | int | 0-100 | Technical skill assessment |
| `experience_years` | float | ≥0 | Years of experience |
| `education_level` | string | UG/PG/PhD | Education qualification |
| `college_tier` | int | 1/2/3 | Institution tier (1=top) |
| `interview_score` | float | 0-10 | Interview performance |
| `gender` | string | M/F/Other | Gender identity |
| `age_band` | string | 18-24/25-34/35-44/45+ | Age group |
| `referral` | string | Yes/No | Employee referral |
| `decision` | string | Selected/Rejected | Hiring outcome |
| `created_at` | datetime | ISO format | Timestamp (auto if omitted) |

## 🚀 How to Run

### Prerequisites

- **Python 3.8+** (for backend)
- **Node.js 18+** (for frontend)
- **pip** (Python package manager)
- **npm** or **yarn** (Node package manager)

### Backend Setup

1. Navigate to backend directory:
   ```powershell
   cd backend
   ```

2. Create a virtual environment (recommended):
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

3. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```

4. Run the FastAPI server:
   ```powershell
   python main.py
   ```

   Backend will run at: **http://localhost:8000**
   
   API docs available at: **http://localhost:8000/docs**

### Frontend Setup

1. Open a **new terminal** and navigate to frontend directory:
   ```powershell
   cd frontend
   ```

2. Install dependencies:
   ```powershell
   npm install
   ```

3. Run the development server:
   ```powershell
   npm run dev
   ```

   Frontend will run at: **http://localhost:5173**

## 🎬 Demo Script - What to Click

### Step 1: Add Sample Records
1. Open **http://localhost:5173** in your browser
2. Click **"Records"** in the left sidebar
3. Fill out the form with sample data (all fields required)
4. Click **"Add Record"** button
5. Repeat 10-15 times with varied demographics to build dataset

### Step 2: Upload CSV (Faster)
1. Click **"Upload"** in the sidebar
2. Click **"Download Sample CSV"** button to get template
3. Click **"Select CSV File"** and choose the downloaded file
4. Click **"Upload CSV"** - this adds 10 sample records instantly

### Step 3: View Dashboard
1. Click **"Dashboard"** in the sidebar
2. See **4 metric cards**: Total Records, Selected, Rejected, Selection Rate
3. View **bar charts** showing selection rates by Gender and Age Band
4. Scroll to **Selection Rate Heatmap** table for detailed breakdown

### Step 4: Generate Fairness Report
1. Click **"Reports"** in the sidebar
2. Click the large **"Generate Fairness Report"** button
3. Wait 2-5 seconds for analysis
4. Review the generated report:
   - **Executive Summary**: High-level metrics
   - **Disparity Analysis**: Selection rate comparisons (flagged if ratio < 0.8)
   - **Merit-Controlled Analysis**: ML-based bias detection
   - **Integrity Warnings**: Data quality flags
   - **Recommended Actions**: Clear next steps

### Step 5: Export Results
1. On the Reports page, click **"Download Full Report (JSON)"**
2. Click **"Download Summary (CSV)"** for spreadsheet analysis
3. Open files to see structured audit data

## 🔍 Backend API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/records` | Add single record |
| `POST` | `/records/upload` | Upload CSV file |
| `GET` | `/records` | List records (with filters) |
| `GET` | `/metrics/summary` | Overall counts & selection rate |
| `GET` | `/metrics/breakdown?attribute={attr}` | Group breakdown by attribute |
| `POST` | `/report/generate` | Generate fairness report |

### Bias Detection Logic

**1. Disparity Checks**
- Calculates selection rate per group
- `disparity_ratio = min_rate / max_rate`
- Flags if ratio < 0.8 AND group size ≥ 10
- Severity: High (<0.8), Medium (<0.9), Low (≥0.9)

**2. Merit-Controlled Analysis**
- Trains logistic regression on **merit features only**:
  - skill_score, experience_years, education_level, college_tier, interview_score
- **Does NOT use**: gender, age_band, referral (audited attributes)
- Bins predicted probabilities into quartiles
- Compares actual selection rates within each quartile
- Flags if gap > 15 percentage points

**3. Integrity Warnings**
- Low variance in interview scores (< 1.0)
- Suspicious patterns (e.g., too many zeros)
- Weekly selection rate swings > 25%

## 🎨 Frontend Features

### UI/UX Highlights

- **Tailwind CSS**: Modern, responsive design with layered shadows
- **Mobile-First**: Sidebar collapses to hamburger menu on mobile
- **Bento Grid**: Card-based metrics layout
- **Charts**: Recharts library for bar charts
- **Animations**: Fade/slide transitions with `prefers-reduced-motion` support
- **Accessibility**:
  - ARIA labels and attributes
  - Keyboard navigation
  - Focus rings on interactive elements
  - Semantic HTML

### Responsive Behavior

- **Desktop**: Full sidebar + main content
- **Tablet**: Collapsible sidebar
- **Mobile**: 
  - Hamburger menu
  - Stacked cards instead of grid
  - Simplified tables

## 🛠️ Technologies Used

### Backend
- **FastAPI**: Modern Python web framework
- **SQLModel**: SQLAlchemy + Pydantic for type-safe database models
- **SQLite**: Lightweight embedded database
- **pandas**: Data manipulation
- **scikit-learn**: Machine learning for merit analysis

### Frontend
- **React 18**: UI library
- **TypeScript**: Type-safe JavaScript
- **Vite**: Fast build tool
- **React Router**: Client-side routing
- **Recharts**: Charting library
- **Tailwind CSS**: Utility-first styling
- **Axios**: HTTP client

## 📊 Sample Data Included

The sample CSV (downloadable from Upload page) includes:
- 10 diverse candidate records
- Mix of Selected/Rejected decisions
- Various roles, education levels, demographics
- Timestamps spread across 3 days

## ✅ Success Criteria

- ✅ Backend runs on port 8000
- ✅ Frontend runs on port 5173
- ✅ Can add records via form
- ✅ Can upload CSV files
- ✅ Dashboard shows real-time metrics
- ✅ Report generation completes in <5 seconds
- ✅ Downloads work (JSON + CSV)
- ✅ Mobile responsive
- ✅ Keyboard accessible

## 🚨 Troubleshooting

**Backend won't start:**
- Ensure Python 3.8+ is installed: `python --version`
- Activate virtual environment
- Check all dependencies installed: `pip list`

**Frontend won't start:**
- Ensure Node 18+ is installed: `node --version`
- Delete `node_modules` and `package-lock.json`, then `npm install` again
- Check port 5173 is not in use

**Report generation fails:**
- Need at least 10 records in database
- Check backend logs for errors
- Ensure backend is running on port 8000

**CORS errors:**
- Backend CORS middleware allows `localhost:5173` and `localhost:3000`
- Ensure frontend is on one of these ports

## 📝 License

This is a hackathon prototype for demonstration purposes.

---

**Built with ❤️ for ethical AI in HR**
