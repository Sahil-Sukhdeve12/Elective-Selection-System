# Authentication Testing Guide

This guide provides step-by-step instructions to test the registration and login functionality of the Elective Selection System.

## Prerequisites

1. **MongoDB Atlas**: Ensure your cluster is whitelisted for your IP
2. **Environment Variables**: Verify `.env.production` or `config/env/.env.production` is configured with:
   - `MONGODB_URI`: Valid MongoDB connection string
   - `JWT_SECRET`: A secure random string
   - `NODE_ENV=production` (for production testing)

3. **Server Running**: Start the server with `npm run dev` or `npm start`

## Testing Credentials

### Default Admin Account (Created via /api/auth/init-admin)
- Email: `admin@college.edu`
- Password: `admin@123`

### Test Student Account
- Email: `student@college.edu`
- Password: `Student@123`
- Roll Number: `2023001`
- Department: `Computer Science & Engineering`
- Semester: `5`

## Test Scenarios

### 1. Initialize Admin User

**Endpoint**: `POST /api/auth/init-admin`

**Using curl**:
```bash
curl -X POST http://localhost:3000/api/auth/init-admin
```

**Expected Response (201)**:
```json
{
  "success": true,
  "message": "Admin user created successfully",
  "credentials": {
    "email": "admin@college.edu",
    "password": "admin@123"
  }
}
```

**If admin already exists (400)**:
```json
{
  "success": false,
  "message": "Admin user already exists",
  "admin": {
    "email": "admin@college.edu",
    "name": "System Administrator"
  }
}
```

### 2. Test Student Registration (Valid)

**Endpoint**: `POST /api/auth/register`

**Using curl**:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "student@college.edu",
    "password": "Student@123",
    "role": "student",
    "registrationNumber": "2023001",
    "department": "Computer Science & Engineering",
    "semester": 5,
    "section": "A",
    "mobile": "9876543210"
  }'
```

**Expected Response (201)**:
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGc...",
  "user": {
    "id": "...",
    "name": "John Doe",
    "email": "student@college.edu",
    "role": "student",
    "department": "Computer Science & Engineering",
    "semester": 5,
    "rollNumber": "2023001",
    "section": "A",
    "mobile": "9876543210"
  }
}
```

### 3. Test Registration with Invalid Password

**Endpoint**: `POST /api/auth/register`

**Using curl** (password without uppercase or special char):
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "student2@college.edu",
    "password": "student123",
    "role": "student",
    "registrationNumber": "2023002",
    "department": "Computer Science & Engineering",
    "semester": 5
  }'
```

**Expected Response (400)**:
```json
{
  "message": "Invalid password requirements",
  "error": "Password validation failed"
}
```

### 4. Test Registration with Duplicate Email

**Endpoint**: `POST /api/auth/register`

**Using curl** (email already exists):
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "student@college.edu",
    "password": "Student@456",
    "role": "student",
    "registrationNumber": "2023003",
    "department": "IT",
    "semester": 5
  }'
```

**Expected Response (400)**:
```json
{
  "message": "email already exists. Please use a different email."
}
```

### 5. Test Login with Valid Credentials

**Endpoint**: `POST /api/auth/login`

**Using curl**:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@college.edu",
    "password": "admin@123"
  }'
```

**Expected Response (200)**:
```json
{
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "id": "...",
    "name": "System Administrator",
    "email": "admin@college.edu",
    "role": "admin"
  }
}
```

### 6. Test Login with Invalid Password

**Endpoint**: `POST /api/auth/login`

**Using curl**:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@college.edu",
    "password": "wrongpassword"
  }'
```

**Expected Response (400)**:
```json
{
  "message": "Invalid email or password"
}
```

### 7. Test Login with Non-existent Email

**Endpoint**: `POST /api/auth/login`

**Using curl**:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nonexistent@college.edu",
    "password": "Student@123"
  }'
```

**Expected Response (400)**:
```json
{
  "message": "Invalid email or password"
}
```

### 8. Test Get Profile with Valid Token

**Endpoint**: `GET /api/auth/profile`

**Using curl**:
```bash
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer <your_token_here>"
```

**Expected Response (200)**:
```json
{
  "email": "admin@college.edu",
  "name": "System Administrator",
  "role": "admin",
  "id": "..."
}
```

### 9. Test Get Profile without Token

**Expected Response (401)**:
```json
{
  "message": "Unauthorized"
}
```

## Frontend Testing

### Registration Flow
1. Navigate to `/register`
2. Enter valid information:
   - Name: `John Doe`
   - Email: `testuser@college.edu`
   - Password: `TestPass@123` (must have uppercase + special char)
   - Department: Select from dropdown
   - Semester: Select from dropdown
   - Roll Number: `2023999`
3. Click Register
4. Should be redirected to home page with success notification

### Login Flow
1. Navigate to `/login`
2. Use credentials:
   - Email: `admin@college.edu`
   - Password: `admin@123`
3. Click Login
4. Should be redirected to dashboard
5. Should see admin dashboard options

## Troubleshooting

### Issue: 400 Bad Request on Registration
**Possible Causes**:
1. Missing required fields (name, email, password, department, semester, rollNumber)
2. Invalid email format
3. Password doesn't meet requirements:
   - Must be 8-16 characters
   - Must contain at least one uppercase letter
   - Must contain at least one special character (!@#$%^&*)
4. Duplicate email or roll number

**Solution**: Check the error message returned by the backend for specific details.

### Issue: 400 Bad Request on Login
**Possible Causes**:
1. Invalid email or password combination
2. User account doesn't exist
3. Email is misspelled

**Solution**: Verify email and password are correct. Register if account doesn't exist.

### Issue: 500 Internal Server Error
**Possible Causes**:
1. MongoDB connection failure
2. JWT_SECRET not configured
3. Server error (check server logs)

**Solution**: 
- Verify MONGODB_URI in environment variables
- Check MongoDB Atlas whitelist includes your IP
- Check server console logs for detailed error

### Issue: Token Expired
**Error**: 401 Unauthorized

**Solution**:
- Log out and log in again
- Token expires after 7 days
- New tokens are issued on login/registration

## API Error Messages

The backend now provides specific error messages to help diagnose issues:

| Error Message | Cause | Solution |
|---|---|---|
| "Name, email, and password are required" | Missing required fields | Provide all required fields |
| "Roll number, department, and semester are required for students" | Missing student-specific fields | Add roll number, department, semester |
| "email already exists. Please use a different email." | Duplicate email | Use a different email address |
| "Invalid email or password" | Wrong credentials or non-existent user | Check email and password, or register |
| "Unauthorized" | Missing or invalid token | Log in to get a valid token |

## Next Steps After Authentication Works

1. **Create Electives**: Use admin dashboard to add electives
2. **Configure System**: Set available departments, semesters, sections
3. **Test Student Features**: Register as student and test elective selection
4. **Test Feedback**: Submit feedback on electives
5. **Test Analytics**: View admin analytics and reports

## Performance Notes

- JWT tokens expire after 7 days
- Passwords are hashed with bcrypt (10 salt rounds)
- All sensitive data is validated server-side
- MongoDB Atlas connection pooling enabled for better performance
