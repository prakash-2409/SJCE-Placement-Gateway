# Database Schema

*(Update this file whenever models are created or altered.)*

## Models

### 1. User
Represents either a Student or Admin.
- `role`: enum ('student', 'admin')
- `tierEligibility`: string
- `totalMarks`: number

### 2. Checkpoint
Represents one of the 8 defined eligibility checkpoints.

### 3. Submission
Represents a student's uploaded proof for a given Checkpoint.
- `isSuperseded`: boolean (true if a newer proof is uploaded)

### 4. AuditLog
Represents an immutable record of approval or verification actions.
