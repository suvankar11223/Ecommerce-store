# Fix for "Not authorized, token failed" Error

## Problem Description
The "Not authorized, token failed" error occurs when JWT token authentication fails. This can happen due to several reasons including token expiration, invalid tokens, missing environment variables, or cookie handling issues.

## Fixes Applied

### 1. Enhanced Authentication Middleware (`backend/middlewares/authMiddleware.js`)
- Added comprehensive logging to debug authentication issues
- Added specific error handling for different JWT error types:
  - `TokenExpiredError`: Token has expired
  - `JsonWebTokenError`: Invalid token format
  - `NotBeforeError`: Token not yet active
- Added validation for JWT_SECRET environment variable
- Enhanced debugging information

### 2. Improved Login Controller (`backend/controllers/userController.js`)
- Added proper input validation for email and password
- Enhanced error messages for failed login attempts
- Fixed response status codes (changed from 201 to 200 for successful login)
- Added token in response for debugging purposes
- Added comprehensive logging for login attempts

### 3. Fixed Logout Function
- Corrected typo in cookie settings (`httyOnly` → `httpOnly`)
- Added proper cookie security settings matching the createToken function

### 4. Updated Frontend Constants (`frontend/src/redux/constants.js`)
- Configured proper BASE_URL for development and production
- Added ADVANCED_URL constant for advanced routes

### 5. Added Debug Endpoint
- Created `/api/users/debug/auth` endpoint to test authentication
- Helps verify if JWT token is being properly validated

## Testing the Fixes

### Step 1: Verify Environment Variables
Ensure your `.env` file has the required variables:
```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/huxnStore
NODE_ENV=development
JWT_SECRET=abac12afsdkjladf
```

### Step 2: Test Authentication Flow
1. **Register a new user** (if not already done)
2. **Login with valid credentials**
3. **Check browser cookies** for the `jwt` cookie
4. **Test protected endpoints**

### Step 3: Use Debug Endpoint
After logging in, test the debug endpoint:
```bash
# Using curl (replace with your actual cookie)
curl -X GET http://localhost:5001/api/users/debug/auth \
  -H "Cookie: jwt=your_jwt_token_here"
```

### Step 4: Check Server Logs
The enhanced logging will show:
- Authentication attempts
- Token validation results
- User lookup results
- Error details

## Common Issues and Solutions

### Issue 1: JWT_SECRET Missing
**Error**: "Server configuration error"
**Solution**: Ensure JWT_SECRET is set in your .env file

### Issue 2: Token Expired
**Error**: "Not authorized, token expired"
**Solution**: User needs to login again (tokens expire after 30 days)

### Issue 3: Cookie Not Set
**Error**: "Not authorized, no token"
**Solution**: 
- Check if login is successful
- Verify cookie settings in createToken function
- Ensure frontend is sending cookies with requests

### Issue 4: Invalid Token Format
**Error**: "Not authorized, invalid token"
**Solution**: 
- Clear cookies and login again
- Check if token was corrupted during storage/transmission

## Frontend Integration

### API Slice Configuration
The apiSlice is configured with:
```javascript
credentials: 'include' // Ensures cookies are sent with requests
```

### Authentication State
The auth slice properly manages user authentication state and token storage.

## Development vs Production

### Development
- Uses Vite proxy: `/api/` → `http://localhost:5001`
- Cookies work seamlessly between frontend (port 5174) and backend (port 5001)

### Production
- Update BASE_URL in constants.js to your production domain
- Ensure CORS settings allow your production frontend domain
- Set NODE_ENV=production for proper cookie security

## Troubleshooting Steps

If authentication still fails:

1. **Check Browser Console**: Look for network errors
2. **Check Browser Cookies**: Verify JWT cookie is present and not expired
3. **Check Server Logs**: Look at the detailed authentication logs
4. **Test with Postman**: Use the debug endpoint to isolate frontend issues
5. **Clear All Cookies**: Sometimes corrupted cookies cause issues

## Security Considerations

- JWT tokens are stored as httpOnly cookies (more secure than localStorage)
- Cookies have proper security settings (secure, sameSite)
- Token expiration is set to 30 days
- Passwords are properly hashed with bcrypt

## Next Steps

1. Test the login flow thoroughly
2. Monitor server logs for authentication issues
3. Consider implementing refresh tokens for better security
4. Add rate limiting to login endpoints to prevent brute force attacks

The authentication system should now work properly with better error handling and debugging capabilities.
