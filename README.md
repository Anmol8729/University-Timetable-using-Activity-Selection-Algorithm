# 🎓 UniSchedule — University Timetable Scheduling System

A full-stack university timetable scheduling system that uses the **Activity Selection Greedy Algorithm** to automatically generate clash-free, optimized class schedules.

---

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Algorithm Explanation](#algorithm-explanation)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [API Reference](#api-reference)
- [Screenshots](#screenshots)

---

## ✨ Features

- 🔐 **JWT Authentication** — Secure admin login
- 👨‍🏫 **Faculty Management** — Add, edit, delete faculty
- 📚 **Subject Management** — Manage courses with faculty assignment
- 🏫 **Room Management** — Classrooms, labs, seminar halls
- ⚡ **Auto Timetable Generation** — Activity Selection Algorithm
- 📅 **Weekly Grid View** — Visual timetable display
- 🔍 **Filter by Semester/Department**
- 🖨️ **Print Support**
- 📱 **Responsive Design**

---

## 🛠️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React.js 18, React Router, Axios    |
| Backend    | Java 17, Spring Boot 3.2, Maven     |
| Database   | MySQL 8.x                           |
| ORM        | Spring Data JPA / Hibernate         |
| Security   | Spring Security + JWT               |
| Algorithm  | Activity Selection (Greedy)         |

---

## 🧮 Algorithm Explanation

### Activity Selection Algorithm (Greedy)

**Problem:** Given N class activities, each with a start and end time, select the maximum number of non-overlapping activities.

**Strategy:**
1. Sort all activities by **finish time** (greedy criterion)
2. Iterate through sorted activities
3. Select an activity if it doesn't conflict with the last selected one
4. Track conflicts per: faculty, room, and semester

**Time Complexity:** `O(n log n)` — dominated by sorting  
**Space Complexity:** `O(n)`

**Conflict Prevention:**
- Faculty clash: same faculty can't teach two classes simultaneously
- Room clash: same room can't host two classes simultaneously  
- Semester clash: same semester can't have two classes simultaneously

```
Activities sorted by end time:
[A1: 8-9] [A2: 8-10] [A3: 9-10] [A4: 10-11] [A5: 10-12]

Greedy selection:
✅ Select A1 (8-9)   — no conflict
❌ Skip  A2 (8-10)  — faculty conflict with A1
✅ Select A3 (9-10)  — different faculty/room
✅ Select A4 (10-11) — no conflict
❌ Skip  A5 (10-12) — room conflict with A4
```

---

## 📁 Project Structure

```
university-timetable/
├── backend/                          # Spring Boot application
│   ├── src/main/java/com/university/timetable/
│   │   ├── algorithm/
│   │   │   └── ActivitySelectionScheduler.java  ← Core algorithm
│   │   ├── controller/               # REST API endpoints
│   │   ├── service/                  # Business logic
│   │   ├── repository/               # Data access layer
│   │   ├── model/                    # JPA entities
│   │   ├── dto/                      # Data transfer objects
│   │   ├── security/                 # JWT auth
│   │   ├── config/                   # Spring config + data seeder
│   │   └── exception/                # Global error handling
│   └── src/main/resources/
│       └── application.properties
│
├── frontend/                         # React application
│   └── src/
│       ├── pages/                    # Page components
│       ├── components/               # Reusable UI components
│       ├── services/                 # API service layer
│       ├── context/                  # Auth context
│       ├── layouts/                  # App layout
│       ├── routes/                   # Route guards
│       └── utils/                    # Helper functions
│
├── database/
│   └── schema.sql                    # MySQL schema
└── README.md
```

---

## 🚀 Setup Instructions

### Prerequisites
- Java 17+
- Node.js 18+
- MySQL 8.x
- Maven 3.8+

---

### 1. MySQL Setup

```sql
-- Option A: Let Spring Boot auto-create (recommended)
-- Just ensure MySQL is running with these credentials:
-- username: root
-- password: 1234

-- Option B: Manual setup
mysql -u root -p
CREATE DATABASE university_timetable;
-- Then run: database/schema.sql
```

---

### 2. Backend Setup

```bash
cd backend

# Build the project
mvn clean install

# Run the application
mvn spring-boot:run
```

The backend starts at: **http://localhost:8080**

On first startup, the system automatically seeds:
- Default admin: `admin` / `admin123`
- 8 time slots (8 AM – 5 PM)
- 8 sample rooms
- 6 sample faculty members
- 10 sample subjects

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

The frontend starts at: **http://localhost:3000**

---

### 4. Login

Open **http://localhost:3000/login**

```
Username: admin
Password: admin123
```

---

## 📡 API Reference

### Authentication
| Method | Endpoint          | Description        |
|--------|-------------------|--------------------|
| POST   | /api/auth/login   | Admin login → JWT  |

### Faculty
| Method | Endpoint              | Description         |
|--------|-----------------------|---------------------|
| GET    | /api/faculty          | Get all faculty     |
| GET    | /api/faculty/{id}     | Get faculty by ID   |
| POST   | /api/faculty          | Create faculty      |
| PUT    | /api/faculty/{id}     | Update faculty      |
| DELETE | /api/faculty/{id}     | Delete faculty      |

### Subjects
| Method | Endpoint              | Description         |
|--------|-----------------------|---------------------|
| GET    | /api/subjects         | Get all subjects    |
| POST   | /api/subjects         | Create subject      |
| PUT    | /api/subjects/{id}    | Update subject      |
| DELETE | /api/subjects/{id}    | Delete subject      |

### Rooms
| Method | Endpoint          | Description     |
|--------|-------------------|-----------------|
| GET    | /api/rooms        | Get all rooms   |
| POST   | /api/rooms        | Create room     |
| PUT    | /api/rooms/{id}   | Update room     |
| DELETE | /api/rooms/{id}   | Delete room     |

### Timetable
| Method | Endpoint                          | Description                    |
|--------|-----------------------------------|--------------------------------|
| POST   | /api/timetable/generate           | Run Activity Selection Algorithm |
| GET    | /api/timetable                    | Get full timetable             |
| GET    | /api/timetable/semester/{sem}     | Filter by semester             |
| GET    | /api/timetable/department/{dept}  | Filter by department           |
| GET    | /api/timetable/stats              | Dashboard statistics           |

### Sample Generate Request
```json
POST /api/timetable/generate
{
  "semester": 1,
  "department": "Computer Science",
  "academicYear": "2024-2025"
}
```

---

## 🧪 API Testing

Using curl:
```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Get faculty (with token)
curl http://localhost:8080/api/faculty \
  -H "Authorization: Bearer <your-token>"

# Generate timetable
curl -X POST http://localhost:8080/api/timetable/generate \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{"academicYear":"2024-2025"}'
```

---

## 📸 Screenshots

| Page | Description |
|------|-------------|
| Login | Secure admin authentication |
| Dashboard | Stats cards + quick actions |
| Faculty | CRUD table with search |
| Subjects | Subject management with faculty assignment |
| Rooms | Room/lab management |
| Generate | Algorithm trigger with step explanation |
| Timetable Grid | Weekly schedule view |
| Timetable List | Tabular schedule view |

---

## 🎯 Algorithm Complexity

| Operation | Complexity |
|-----------|------------|
| Sorting activities | O(n log n) |
| Greedy selection | O(n) |
| Conflict checking | O(1) per activity |
| **Total** | **O(n log n)** |

---

## 👨‍💻 Author

University Major Project — Design and Analysis of Algorithms  
Built with Spring Boot + React.js + Activity Selection Algorithm
