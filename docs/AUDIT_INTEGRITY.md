# Audit and Data Integrity

## Core Principles
- **No data loss:** Old submissions are never deleted; use `isSuperseded: true`.
- **Atomic Transactions:** Any verification/approval must update the target document and insert an `AuditLog` in the same MongoDB transaction.
- **Immutable Logs:** `AuditLog` documents cannot be updated or deleted.

## Audit Log Specification
- `action`: String (e.g., "SUBMISSION_APPROVED", "STUDENT_IMPORTED")
- `performedBy`: User ObjectId (Admin ID usually)
- `target`: Target ObjectId (Submission, Student, etc.)
- `timestamp`: Date
