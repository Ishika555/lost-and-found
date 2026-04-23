# 🎒 Lost & Found — Campus Item Management System

A full-stack **MERN** (MongoDB · Express · React · Node.js) web app that lets college students securely register, log in, report lost/found items, search, and manage their own entries.

---

## 📁 Project Structure

```
lost-and-found/
├── backend/               ← Node.js + Express API
│   ├── config/
│   │   └── db.js          ← MongoDB connection
│   ├── middleware/
│   │   └── authMiddleware.js  ← JWT protect middleware
│   ├── models/
│   │   ├── User.js        ← Student schema (bcrypt hashing)
│   │   └── Item.js        ← Lost/Found item schema
│   ├── routes/
│   │   ├── authRoutes.js  ← POST /register, POST /login
│   │   └── itemRoutes.js  ← Full CRUD + search
│   ├── .env               ← Secrets (never commit this!)
│   ├── .env.example       ← Template for other developers
│   ├── package.json
│   └── server.js          ← Entry point
│
└── frontend/              ← React app (CRA)
    ├── public/
    │   └── index.html
    └── src/
        ├── api.js          ← Axios instance with JWT interceptor
        ├── App.js          ← Routes (public + private)
        ├── index.js        ← ReactDOM render
        ├── pages/
        │   ├── Register.js
        │   ├── Login.js
        │   └── Dashboard.js  ← Add / Search / Edit / Delete
        └── styles/
            └── global.css
```

---

## ⚙️ Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18 |
| npm | ≥ 9 |
| MongoDB | Atlas cloud **or** local install |

---

## 🚀 Running Locally (VS Code)

### Step 1 — Clone / open the project

Open the `lost-and-found` folder in VS Code.

### Step 2 — Set up the Backend

```bash
# 1. Open the BACKEND terminal
cd backend

# 2. Install dependencies
npm install

# 3. Configure environment variables
#    Edit the .env file and fill in your values:
#      MONGO_URI = your MongoDB Atlas connection string
#      JWT_SECRET = any long random string
#      PORT = 5000

# 4. Start the backend (uses nodemon for auto-reload)
npm run dev
```

You should see:
```
✅ MongoDB Connected: <host>
🚀 Server running on port 5000
```

### Step 3 — Set up the Frontend

```bash
# Open a NEW terminal in VS Code (split terminal)
cd frontend

# Install dependencies
npm install

# Start React development server
npm start
```

The browser opens automatically at **http://localhost:3000**

> The `"proxy": "http://localhost:5000"` in `frontend/package.json` forwards
> all `/api/...` requests to the backend, so no CORS issues in development.

---

## 🔌 API Endpoints (for Postman / Thunder Client)

| Method | Endpoint | Auth Required | Description |
|--------|----------|:---:|-------------|
| POST | `/api/auth/register` | ✗ | Register a new student |
| POST | `/api/auth/login` | ✗ | Login and receive JWT |
| GET | `/api/items` | ✓ | Get all items |
| POST | `/api/items` | ✓ | Report a new item |
| GET | `/api/items/:id` | ✓ | Get item by ID |
| PUT | `/api/items/:id` | ✓ | Update item (owner only) |
| DELETE | `/api/items/:id` | ✓ | Delete item (owner only) |
| GET | `/api/items/search?name=xyz` | ✓ | Search items |

**How to send the JWT in Postman/Thunder Client:**  
Headers → `Authorization: Bearer <your_token_here>`

---

## ☁️ Deploying to GitHub + Render

### Step 1 — Push to GitHub

```bash
# From the root lost-and-found/ folder
git init
git add .
git commit -m "feat: initial MERN Lost & Found app"

# Create a repo on github.com then:
git remote add origin https://github.com/<your-username>/lost-and-found.git
git branch -M main
git push -u origin main
```

---

### Step 2 — Deploy Backend on Render

1. Go to [render.com](https://render.com) → **New → Web Service**
2. Connect your GitHub repo
3. Configure the service:

| Setting | Value |
|---------|-------|
| **Name** | `lost-found-api` |
| **Root Directory** | `backend` |
| **Environment** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `node server.js` |

4. Under **Environment Variables**, add:
   - `MONGO_URI` = your Atlas connection string
   - `JWT_SECRET` = your secret key
   - `NODE_ENV` = `production`

5. Click **Deploy** — Render gives you a URL like `https://lost-found-api.onrender.com`

---

### Step 3 — Deploy Frontend on Render

1. **New → Static Site**
2. Connect the same repo
3. Configure:

| Setting | Value |
|---------|-------|
| **Name** | `lost-found-client` |
| **Root Directory** | `frontend` |
| **Build Command** | `npm install && npm run build` |
| **Publish Directory** | `build` |

4. Under **Environment Variables**, add:
   - `REACT_APP_API_URL` = `https://lost-found-api.onrender.com`

5. Click **Deploy**

---

### Step 4 — Handle React Router on Render (Static Site)

Add a rewrite rule so Render serves `index.html` for all routes:

- In Render dashboard → your static site → **Redirects/Rewrites**
- Add: Source `/*` → Destination `/index.html` → Action **Rewrite**

---

## 🔑 Sample Request Bodies

**Register:**
```json
{
  "name": "Rahul Sharma",
  "email": "rahul@college.edu",
  "password": "secret123"
}
```

**Login:**
```json
{
  "email": "rahul@college.edu",
  "password": "secret123"
}
```

**Add Item:**
```json
{
  "itemName": "Blue Backpack",
  "description": "Has a red stripe and a broken zipper",
  "type": "Lost",
  "location": "Library Block B",
  "date": "2025-06-10",
  "contactInfo": "9876543210"
}
```
