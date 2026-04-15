# API Documentation

## POST /api/auth/login

**Access:** Public  
**Description:** Authenticates a student or admin by roll number and password.

**Request body:**
```json
{
  "rollNo": "CSE2028001",
  "password": "CSE2028001"
}
```

**Success response — 200:**
```json
{
  "success": true,
  "user": {
    "id": "64abc...",
    "name": "Prakash R",
    "role": "student",
    "department": "CSE",
    "isFirstLogin": true
  }
}
```
Cookie set: `token=<jwt>; HttpOnly; SameSite=Strict; Max-Age=3600`

**Error responses:**
- 400: Missing fields
- 401: Invalid roll number or password
- 403: Account deactivated

**Side effects:** None. Login is read-only.

**Rate limited:** Yes — 10 attempts per 15 minutes per IP
