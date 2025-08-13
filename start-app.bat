@echo off
echo Starting MERN E-Commerce Store...
echo.
echo Checking if MongoDB is running...
echo.

REM Check if mongod is running
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo MongoDB is running!
) else (
    echo Warning: MongoDB doesn't appear to be running.
    echo Please start MongoDB before running the application.
    echo You can start it with: "mongod" or start MongoDB service
    echo.
    pause
)

echo Installing/Updating dependencies...
echo.

REM Install root dependencies
echo Installing root dependencies...
call npm install

REM Install frontend dependencies
echo Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo.
echo Dependencies installed successfully!
echo.
echo Starting the application...
echo This will start both backend (port 5001) and frontend (port 5173)
echo.

REM Start both backend and frontend
call npm run dev

pause
