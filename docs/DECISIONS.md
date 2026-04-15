# Architecture Decisions

## 2024-XX-XX — isSuperseded pattern for re-uploads
**Decision:** When a student re-uploads a proof, old submission is marked isSuperseded: true 
rather than overwritten or deleted.
**Why:** Placement office needs full audit trail of what was submitted and when. 
Overwriting would lose evidence of earlier attempts.
**Alternative considered:** Versioned submissions with a version number field. 
Rejected — more complex queries, same outcome.

## 2024-XX-XX — Tier cached on User document
**Decision:** totalMarks and tierEligibility are stored as fields on User, 
recalculated on every approval/rejection action.
**Why:** Admin shortlist and export queries need to sort and filter by tier across 
hundreds of students. Running aggregation on every list request would be too slow.
**Trade-off:** Slight denormalization. Accepted because the field is always 
rewritten inside a transaction with the submission update — never drifts.

## 2024-XX-XX — No student self-service password reset
**Decision:** Students cannot reset their own password. They must contact admin.
**Why:** The college does not have a verified email system per student. An email-based 
reset flow would require email infrastructure that doesn't exist. Admin reset to roll 
number is auditable and sufficient for the institutional context.
