# Startup Script for Smart JobFinder

Write-Host "Starting Smart JobFinder..."

# Check if MongoDB is running (optional check)
# Write-Host "Checking for MongoDB..."

# Start Backend
Write-Host "Starting Backend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; pip install -r requirements.txt; uvicorn app.main:app --reload"

# Start Frontend
Write-Host "Starting Frontend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm install; npm run dev"

Write-Host "Application started in separate windows."
Write-Host "Backend: http://localhost:8000"
Write-Host "Frontend: http://localhost:5173" 
# Note: Vite default port is 5173, not 3000 unless configured. I should check vite config or package.json.
# The user's package.json script is "vite". 
# The user's docker-compose mapped 3000:3000 but vite usually defaults to 5173 locally.
# I will check package.json again. 
