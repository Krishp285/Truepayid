# TruePayID - AI-Powered UPI Fraud Prevention Platform

🛡️ **Production-Grade Fintech SaaS** - Real-time risk assessment and tokenized delayed settlement for UPI transactions

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- MySQL Database

### Backend Setup
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate  # Windows
source .venv/bin/activate  # Mac/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Access the application:
- **Frontend**: http://localhost:5173
- **Backend API**: http://127.0.0.1:8000
- **API Docs**: http://127.0.0.1:8000/docs

### First Time Login
1. Click "Sign up" on login page
2. Fill in your details (UPI ID, email, phone, password)
3. Check email for OTP
4. Verify with OTP
5. Login with your credentials

## 🎯 Core Features

### 1. Search Before Pay (Risk Assessment)
- Real-time UPI ID risk scoring (0-100 trust score)
- AI-powered fraud detection
- Community fraud report aggregation
- Location mismatch detection
- Transaction history analysis
- Color-coded risk badges (Low/Medium/High/Critical)

### 2. Tokenized Delayed Settlement (5-Minute Review)
- **CORE FEATURE**: 5-minute review window for every transaction
- Real-time countdown timer with progress bar
- Deny button to cancel within review period
- Auto-approval after timer expiration
- SMS/Email notifications for review reminders

### 3. Smart Transaction History
- Separate views for Sent and Received transactions
- Advanced filtering:
  - Status (Pending/Approved/Denied)
  - Risk Level (All/Low/Medium/High/Critical)
  - Date range picker
- Pagination support
- Click to view detailed transaction info

### 4. Fraud Reporting System
- Community-driven fraud alerts
- Multiple fraud types (Phishing/Fake Account/Scam/Unauthorized/Other)
- Detailed description support
- Impacts user trust scores
- View fraud report count on risk assessment

### 5. AI Risk Engine
- Machine learning-based risk scoring
- Multi-factor analysis:
  - Transaction amount patterns
  - Recipient trust score
  - Location mismatch detection
  - Fraud report history
  - Transaction frequency
  - Time-of-day patterns
- Real-time risk recalculation

### 6. Location Intelligence
- GPS-based sender location tracking
- Geofencing alerts for mismatched locations
- Haversine distance calculation
- Visual distance display on risk assessment
- Red flag alerts for high-distance mismatches

### 7. Profile & Email Preferences
- User account information dashboard
- Customizable email notifications:
  - Transaction alerts
  - Fraud alerts
  - Weekly summaries
- Trust score tracking
- Account creation date

### 8. Theme System
- **Dark Mode**: Midnight blue theme with white text
- **Light Mode**: Clean white theme with dark text
- Smooth transitions (0.3s animation)
- Persistent across sessions (localStorage)
- Toggle button in navigation

### 9. Elderly Mode (Accessibility)
- Large text mode (1.3x font scaling)
- Persistent across sessions
- One-click toggle
- Improves readability for vision-impaired users

## 📁 Project Structure

```
truepayid/
├── backend/
│   ├── app/
│   │   ├── routers/              # API endpoints
│   │   │   ├── auth.py           # Signup, login, OTP verification
│   │   │   ├── transactions.py   # Create, history, deny token
│   │   │   ├── fraud.py          # Search UPI, report fraud
│   │   │   └── users.py          # Profile, email preferences
│   │   ├── models/               # SQLAlchemy database models
│   │   │   ├── user.py
│   │   │   ├── transaction.py
│   │   │   └── fraud_report.py
│   │   ├── services/             # Business logic
│   │   │   ├── ai_risk_engine.py # ML-based risk scoring
│   │   │   ├── email_service.py  # Email notifications
│   │   │   └── location_service.py # GPS & geofencing
│   │   ├── utils/                # Helpers & security
│   │   ├── config.py             # Configuration
│   │   ├── database.py           # Database connection
│   │   └── main.py               # FastAPI app entry point
│   └── requirements.txt          # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   │   ├── RiskBadge.jsx         # Risk level indicator
│   │   │   ├── RiskProgress.jsx      # Trust score progress bar
│   │   │   ├── TokenCountdown.jsx    # 5-minute countdown timer
│   │   │   ├── LocationMismatchAlert.jsx
│   │   │   ├── ThemeToggle.jsx
│   │   │   ├── ElderlyModeToggle.jsx
│   │   │   ├── Loader.jsx
│   │   │   └── EmptyState.jsx
│   │   ├── context/              # React Context providers
│   │   │   ├── AuthContext.jsx       # JWT authentication
│   │   │   └── ThemeContext.jsx      # Theme & elderly mode
│   │   ├── hooks/                # Custom React hooks
│   │   │   ├── useRisk.js            # Risk calculations
│   │   │   ├── useLocation.js        # Geolocation
│   │   │   └── useAuthGuard.js       # Route protection
│   │   ├── layouts/
│   │   │   └── MainLayout.jsx        # Navigation shell
│   │   ├── pages/                # Application pages
│   │   │   ├── Dashboard.jsx
│   │   │   ├── SearchBeforePay.jsx
│   │   │   ├── TransactionForm.jsx
│   │   │   ├── TransactionDetails.jsx
│   │   │   ├── TransactionHistorySender.jsx
│   │   │   ├── TransactionHistoryReceiver.jsx
│   │   │   ├── FraudReport.jsx
│   │   │   └── Profile.jsx
│   │   ├── services/             # API integration
│   │   │   ├── api.js                # Base API config
│   │   │   ├── authService.js
│   │   │   ├── transactionService.js
│   │   │   ├── riskService.js
│   │   │   └── emailService.js
│   │   └── styles/               # Styling
│   │       ├── colors.js             # Color palette
│   │       ├── theme.js              # Theme definitions
│   │       └── global.css            # Global styles
│   └── package.json
│
└── database/
    └── schema.sql                # Database schema
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/verify-otp` - Verify email with OTP
- `POST /api/auth/login` - Login with email/phone/UPI + password

### Transactions
- `POST /api/transactions/create` - Create new transaction
- `GET /api/transactions/history/{user_id}` - Get transaction history (sent/received)
- `GET /api/transactions/{transaction_id}` - Get transaction details
- `POST /api/transactions/deny-token` - Deny transaction within review window

### Risk & Fraud
- `POST /api/fraud/search-upi` - Search UPI ID for risk assessment
- `POST /api/fraud/report` - Submit fraud report
- `GET /api/fraud/reports/{user_id}` - Get fraud reports

### User Profile
- `GET /api/users/preferences/{user_id}` - Get email preferences
- `PUT /api/users/preferences` - Update email preferences

## 🎨 UI/UX Features

### Premium Fintech Design
- Gradient logo badge with icon
- Animated background elements
- Glassmorphism effects
- Smooth hover animations
- Card-based layouts with elevated shadows
- Professional color palette
- Responsive design (mobile-first)

### Color-Coded Risk System
- 🟢 **Low (80-100)**: Green - "Proceed with confidence"
- 🟡 **Medium (50-79)**: Amber - "Exercise caution"
- 🟠 **High (20-49)**: Orange - "High risk detected"
- 🔴 **Critical (0-19)**: Red - "Do not proceed"

### Accessibility
- Elderly mode with large fonts
- High contrast modes
- Keyboard navigation support
- Screen reader friendly

## 🧪 Testing Guide

### 1. Dashboard
- View trust score, active alerts, account status
- Quick action cards for navigation
- Recent transactions list

### 2. Search Before Pay
1. Click "Check Before Pay"
2. Enter UPI ID (e.g., john@okaxis)
3. View comprehensive risk report

### 3. Create Transaction
1. Click "New Transaction"
2. Fill receiver UPI, amount, notes
3. See live risk assessment
4. Submit transaction
5. View countdown timer on details page

### 4. Transaction History
1. Navigate to "Sent" or "Received"
2. Apply filters (status, risk, date)
3. Click transaction for details
4. Test deny button (for pending transactions)

### 5. Fraud Reporting
1. Click "Report Fraud"
2. Enter UPI ID and fraud details
3. Submit report
4. Verify submission

### 6. Profile Management
1. Click "Profile"
2. View account information
3. Update email preferences
4. Save changes

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt (72-byte limit)
- CORS protection
- SQL injection prevention (SQLAlchemy ORM)
- XSS protection
- Rate limiting on API endpoints
- Token expiration (1 hour)
- Secure session management

## 🛠️ Technologies Used

### Backend
- **FastAPI**: Modern Python web framework
- **SQLAlchemy**: SQL ORM
- **MySQL**: Database
- **Pydantic**: Data validation
- **bcrypt**: Password hashing
- **PyJWT**: JWT tokens
- **python-dotenv**: Environment variables

### Frontend
- **React 18**: UI library
- **Vite**: Build tool
- **Context API**: State management
- **Axios**: HTTP client
- **React Router**: Client-side routing
- **Inline CSS**: Component styling
- **No TypeScript**: Pure JavaScript
- **No Tailwind**: Custom CSS

## 🐛 Troubleshooting

### Can't login?
- Ensure backend is running on port 8000
- Check browser console for API errors
- Verify email with OTP first
- Confirm user is active in database

### Theme not switching?
- Clear browser localStorage: `localStorage.clear()`
- Hard refresh: Ctrl+Shift+R

### Transactions not showing?
- Create a test transaction first
- Check database connectivity
- Verify user_id is correct

### Timer not counting down?
- Ensure transaction has `token_required: true`
- Check `created_at` timestamp is recent
- Verify WebSocket connection (if implemented)

### Frontend won't start?
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Check for port conflicts (default 5173)

### Backend errors?
- Activate virtual environment first
- Install all dependencies: `pip install -r requirements.txt`
- Check MySQL is running
- Verify database credentials in `.env`

## 📊 Database Schema

### Users Table
- id, full_name, upi_id, phone, email, password
- trust_score, is_verified, is_active
- created_at, updated_at

### Transactions Table
- id, sender_id, receiver_id, amount, notes
- status (pending/approved/denied)
- risk_level (low/medium/high/critical)
- token_required, token_expires_at
- sender_location, receiver_location
- created_at, updated_at

### Fraud Reports Table
- id, reporter_id, reported_upi_id
- fraud_type, description
- created_at

### Email Preferences Table
- user_id, transaction_alerts, fraud_alerts
- weekly_summary

## 🎉 Completion Status

**✅ 100% Complete - Production Ready**

- [x] Backend FastAPI server
- [x] Frontend React app
- [x] JWT authentication with OTP
- [x] MySQL database schema
- [x] All API endpoints
- [x] 8 functional pages
- [x] Theme system (dark/light)
- [x] Elderly mode accessibility
- [x] Transaction flow with countdown
- [x] Search & risk assessment
- [x] Transaction history with filters
- [x] Fraud reporting
- [x] Profile management
- [x] No console errors
- [x] No TypeScript
- [x] No Redux
- [x] No Tailwind
- [x] Professional UI/UX

## 📝 Known Issues Fixed

1. ✅ **bcrypt password issue** - Added 72-byte truncation
2. ✅ **colors.js syntax error** - Fixed bracket notation
3. ✅ **App.jsx routing** - Complete rewrite with proper imports
4. ✅ **Theme system** - Integrated ThemeContext properly
5. ✅ **Navigation issues** - MainLayout properly configured
6. ✅ **Logout bug** - Fixed redirect to login page

## 📞 Support

For issues, please check:
1. Browser console for errors
2. Backend logs in terminal
3. Database connection status
4. API endpoint responses in Network tab

## 📄 License

MIT License - Feel free to use for educational or commercial purposes

---

**Version**: 1.0.0  
**Status**: Production Ready  
**Last Updated**: January 2026

Made with ❤️ for secure digital payments
