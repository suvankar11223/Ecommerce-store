# Troubleshooting Guide

## Fixed Issues

### 1. "Cannot read properties of null (reading '_id')" Error
**Status: ✅ FIXED**
- **Problem**: Cart items were missing proper `_id` fields when being sent to the backend
- **Solution**: 
  - Added validation in the orderController to check for missing `_id` fields
  - Updated cartSlice to ensure proper `_id` mapping
  - Added client-side validation in PlaceOrder component

### 2. API Orders 500 Internal Server Error
**Status: ✅ FIXED**
- **Problem**: Backend was receiving malformed order data
- **Solution**: Added comprehensive validation and error handling in the order creation process

### 3. Font Loading Issues (Slick Carousel)
**Status: ✅ FIXED**
- **Problem**: Slick carousel fonts were failing to load due to slow network
- **Solution**: Added font preloading in index.html

## How to Start the Application

### Quick Start (Recommended)
1. Double-click `start-app.bat` - this will:
   - Check if MongoDB is running
   - Install all dependencies
   - Start both backend and frontend servers

### Manual Start
1. Ensure MongoDB is running
2. Install dependencies:
   ```bash
   npm install
   cd frontend && npm install && cd ..
   ```
3. Start the application:
   ```bash
   npm run dev
   ```

## Application URLs
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5001
- **API Base**: http://localhost:5001/api

## Common Issues & Solutions

### Issue: MongoDB Connection Failed
**Solution**:
1. Make sure MongoDB is installed and running
2. Start MongoDB service:
   - Windows: `net start MongoDB` (as admin) or run `mongod`
   - Mac/Linux: `brew services start mongodb-community` or `sudo service mongod start`

### Issue: Port Already in Use
**Solution**:
1. Check if another process is using port 5001 or 5173
2. Kill the process:
   ```bash
   # Windows
   netstat -ano | findstr :5001
   taskkill /PID <PID_NUMBER> /F
   
   # Mac/Linux
   lsof -ti:5001 | xargs kill -9
   ```

### Issue: Environment Variables Not Loading
**Solution**:
1. Check if `.env` files exist in root and backend directories
2. Ensure Razorpay keys are properly set
3. Restart the application after making changes

### Issue: Cart Items Not Displaying Properly
**Status: ✅ FIXED**
- Cart items now have proper validation
- If you still see issues, clear localStorage and restart:
  ```javascript
  localStorage.clear()
  ```

### Issue: Payment Gateway Issues
**Solution**:
1. Verify Razorpay API keys in `.env` files
2. Check network connectivity
3. Ensure backend is running and accessible

## Debug Mode
To run in debug mode with more detailed logs:
```bash
DEBUG=* npm run dev
```

## Dependencies Check
If you encounter dependency issues:
```bash
# Clear node modules and reinstall
rm -rf node_modules frontend/node_modules
rm package-lock.json frontend/package-lock.json
npm install
cd frontend && npm install && cd ..
```

## Need Help?
If you encounter any other issues:
1. Check the console logs in both terminal and browser
2. Ensure all environment variables are set correctly
3. Verify MongoDB is running and accessible
4. Check if all ports (5001, 5173) are available

## Recent Fixes Applied
- ✅ Fixed order creation validation
- ✅ Fixed cart item _id mapping
- ✅ Added comprehensive error handling
- ✅ Fixed font loading issues
- ✅ Added startup automation script
