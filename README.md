# Smart JobFinder - AI-Powered Job Recommendation System

Smart JobFinder is a full-stack web application that provides intelligent job recommendations based on user skills and preferences. It uses machine learning techniques (TF-IDF similarity) to match users with the most relevant job opportunities.

## Features

- 🔍 Real-time job search from multiple external APIs (Adzuna, JSearch)
- 🤖 AI-powered job recommendations based on skills matching
- 💾 Caching system to reduce external API calls
- 📱 Responsive UI with Tailwind CSS
- 🎯 Advanced filtering (location, salary, skills)
- 📊 Search history tracking
- 🚀 Scalable architecture with FastAPI and MongoDB

## Tech Stack

### Backend
- Python FastAPI
- MongoDB with PyMongo
- Scikit-learn for TF-IDF similarity
- External APIs: Adzuna, JSearch (RapidAPI)
- Docker for containerization

### Frontend
- React.js with Hooks
- Tailwind CSS for styling
- Axios for API calls
- React Router for navigation
- React Hot Toast for notifications

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- MongoDB
- Docker (optional)

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/smart-jobfinder.git
cd smart-jobfinder
```

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Configure Environment Variables
Create a .env file in the backend directory:

```env
MONGODB_URL=mongodb://localhost:27017/
ADZUNA_APP_ID=your_adzuna_app_id
ADZUNA_API_KEY=your_adzuna_api_key
RAPIDAPI_KEY=your_rapidapi_key
```

### Frontend Setup

```bash
cd frontend
npm install
```

### Run the Application

Using Docker:

```bash
docker-compose up
```

Without Docker:

```bash
# Terminal 1 - Backend
cd backend
uvicorn app.main:app --reload

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Access the Application

Frontend: http://localhost:3000

Backend API: http://localhost:8000

API Documentation: http://localhost:8000/api/docs
