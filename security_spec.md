# Security Specification & Threat Model

This document outlines the security specifications, data invariants, and adversarial payloads designed to test the strength of the Firestore Security Rules for our To-Do List Reminder application.

## 1. Data Invariants (Zero-Trust Rules)

1.  **Strict Logical Ownership**: An authenticated user can only view, create, update, or delete tasks that belong to them (`ownerId == request.auth.uid`).
2.  **Creation Integrity**: When creating a task, the `ownerId` field must match the creator's UID, and `createdAt`/`updatedAt` must equal `request.time`.
3.  **Update Immutability**: The `ownerId` and `createdAt` fields are strictly immutable. Once set, they can never be modified.
4.  **Schema Validation**: The task must contain all required fields with proper types, and strings must be strictly bounded in size to prevent resource exhaustion (Denial of Wallet).
5.  **Verified Email Mandate**: To execute any write operation, users must have a verified email address (`request.auth.token.email_verified == true`).

---

## 2. The "Dirty Dozen" Threat Payloads (Adversarial Scenarios)

These payloads mock illegal client requests designed to hijack identity, compromise integrity, or bypass status flow. All of these payloads must be explicitly blocked by the rules resulting in `PERMISSION_DENIED`.

### Scenario 1: Identity Spoofing (Setting ownerId to victim UIDs)
```json
// Path: /tasks/test-task-1
// Request user context: { uid: "attacker-123", email_verified: true }
{
  "title": "Hack victim's board",
  "description": "Hijacking victim board",
  "date": "2026-05-24",
  "time": "12:00",
  "priority": "High",
  "completed": false,
  "ownerId": "victim-789", // ILLEGAL: Spoofed owner
  "createdAt": "request.time",
  "updatedAt": "request.time"
}
```

### Scenario 2: Unverified Creator Attack
```json
// Path: /tasks/test-task-2
// Request user context: { uid: "attacker-123", email_verified: false }
{
  "title": "Exploit unverified account",
  "description": "Should fail",
  "date": "2026-05-24",
  "time": "12:00",
  "priority": "High",
  "completed": false,
  "ownerId": "attacker-123",
  "createdAt": "request.time",
  "updatedAt": "request.time"
}
```

### Scenario 3: Missing Required Fields (Title omitted)
```json
// Path: /tasks/test-task-3
// Request user context: { uid: "user-123", email_verified: true }
{
  "description": "Omitted Title",
  "date": "2026-05-24",
  "time": "12:00",
  "priority": "High",
  "completed": false,
  "ownerId": "user-123",
  "createdAt": "request.time",
  "updatedAt": "request.time"
}
```

### Scenario 4: Field Type Poisoning (priority passed as Boolean instead of String)
```json
// Path: /tasks/test-task-4
// Request user context: { uid: "user-123", email_verified: true }
{
  "title": "Learn code",
  "description": "Mock description",
  "date": "2026-05-24",
  "time": "12:00",
  "priority": true, // ILLEGAL: Expects Low/Medium/High
  "completed": false,
  "ownerId": "user-123",
  "createdAt": "request.time",
  "updatedAt": "request.time"
}
```

### Scenario 5: Denial of Wallet (Gigantic string overflow inside Title field)
```json
// Path: /tasks/test-task-5
// Request user context: { uid: "user-123", email_verified: true }
{
  "title": "[GIGANTIC_1MB_BLOB_STRING_HERE...]", // ILLEGAL: Limit is 200 chars
  "description": "Overflow attempt",
  "date": "2026-05-24",
  "time": "12:00",
  "priority": "High",
  "completed": false,
  "ownerId": "user-123",
  "createdAt": "request.time",
  "updatedAt": "request.time"
}
```

### Scenario 6: Malicious ID Poisoning (Injecting path traversal characters intotaskId)
```json
// Path: /tasks/../../inject-root-document-here
// Request user context: { uid: "user-123", email_verified: true }
{
  "title": "Escape collection match block",
  "description": "Attacker try to write outside sandbox",
  "date": "2026-05-24",
  "time": "12:00",
  "priority": "High",
  "completed": false,
  "ownerId": "user-123",
  "createdAt": "request.time",
  "updatedAt": "request.time"
}
```

### Scenario 7: Immutable Field Tampering (Changing ownerId on update)
```json
// Path: /tasks/task-abc (existing mock document has ownerId: "user-123")
// Request user context: { uid: "user-123", email_verified: true }
{
  "title": "Selesaikan tugas",
  "description": "Test tampering",
  "date": "2026-05-24",
  "time": "12:00",
  "priority": "High",
  "completed": false,
  "ownerId": "victim-456", // ILLEGAL: Tampering ownership mapping
  "createdAt": "request.time",
  "updatedAt": "request.time"
}
```

### Scenario 8: Client Timestamp Spoofing (Faking createdAt to past time)
```json
// Path: /tasks/test-task-8
// Request user context: { uid: "user-123", email_verified: true }
{
  "title": "Spoof time",
  "description": "Test timestamp validation",
  "date": "2026-05-24",
  "time": "12:00",
  "priority": "High",
  "completed": false,
  "ownerId": "user-123",
  "createdAt": "2020-01-01T00:00:00Z", // ILLEGAL: Must equal request.time
  "updatedAt": "request.time"
}
```

### Scenario 9: Side-Query Scraper Attack (Listing tasks without owner filter)
```json
// Query context: db.collection("tasks").get()
// Request user context: { uid: "attacker-123", email_verified: true }
// Explanation: Evaluates list permission. Standard rules without list filter fail.
// Passing rules must enforce specific owner check.
```

### Scenario 10: Anonymous Or Blank UID Read (Request read without authentication token)
```json
// Path: /tasks/task-abc (belongs to user-123)
// Request user context: NULL (anonymous read query)
```

### Scenario 11: Invalid Priority State Attack
```json
// Path: /tasks/test-task-11
// Request user context: { uid: "user-123", email_verified: true }
{
  "title": "Invalid Priority Level",
  "description": "Should fail",
  "date": "2026-05-24",
  "time": "12:00",
  "priority": "Critical-Super-High", // ILLEGAL: Only Low, Medium, High allowed
  "completed": false,
  "ownerId": "user-123",
  "createdAt": "request.time",
  "updatedAt": "request.time"
}
```

### Scenario 12: Direct Database Access on Non-Existent Fields (Tampering fields)
```json
// Path: /tasks/test-task-12
// Request user context: { uid: "user-123", email_verified: true }
{
  "title": "Add ghost column",
  "description": "Hack rules",
  "date": "2026-05-24",
  "time": "12:00",
  "priority": "High",
  "completed": false,
  "ownerId": "user-123",
  "createdAt": "request.time",
  "updatedAt": "request.time",
  "isAdminTask": true // ILLEGAL: Unmapped field in keys size check
}
```

---

## 3. Threat Matrix Verification Test Suite (firestore.rules)
We will enforce validation helpers to ensure each security boundary block executes flawlessly. No exceptions.
