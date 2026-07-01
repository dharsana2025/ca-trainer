# Security Spec for Career Trainer

## 1. Data Invariants
- A project can only be created by an authenticated user, and `userId` must match the authenticated user's ID.
- A chat can only be created by an authenticated user, and `userId` must match the authenticated user's ID.
- A message can only be created in a chat that belongs to the authenticated user.
- No user can access (read or write) another user's projects, chats, or messages.
- The `createdAt` and `updatedAt` timestamps must match the server's timestamp (`request.time`).
- Optional project associations must be valid and exist (checked in the app, and protected via rules).

## 2. The "Dirty Dozen" Payloads (Unauthorised Access/Modification Scenarios)

1. **Identity Spoofing - Create Project as Another User:**
   Attempt to create a project with `userId` of `"victim_user"` while authenticated as `"attacker_user"`.
   ```json
   {
     "userId": "victim_user",
     "name": "Hacked Project",
     "createdAt": "request.time"
   }
   ```
2. **Identity Spoofing - Create Chat as Another User:**
   Attempt to create a chat with `userId` of `"victim_user"` while authenticated as `"attacker_user"`.
   ```json
   {
     "userId": "victim_user",
     "title": "Hacked Chat",
     "createdAt": "request.time",
     "updatedAt": "request.time"
   }
   ```
3. **Identity Spoofing - Create Message in Another User's Chat:**
   Attempt to write a message to `/chats/victim_chat_id/messages/msg_1` when `victim_chat_id` is owned by `"victim_user"` and attacker is `"attacker_user"`.
4. **Data Leakage - Read Another User's Chat:**
   Attempt to read `/chats/victim_chat_id` when authenticated as `"attacker_user"`.
5. **Data Leakage - List All Chats (Blanket Read):**
   Attempt to perform a blanket list of all `/chats` without matching `userId == request.auth.uid`.
6. **Data Leakage - List Another User's Projects:**
   Attempt to query `/projects` where `userId` is `"victim_user"`.
7. **Privilege Escalation - Update Project Owner:**
   Attempt to update `/projects/project_1` to change `userId` from `"attacker_user"` to `"victim_user"`.
8. **Resource Poisoning - Write Massive Chat Title:**
   Attempt to create or update a chat with a `title` string of size greater than 1000 characters.
9. **Timestamp Spoofing - Create Chat with Client Time:**
   Attempt to set `createdAt` to a custom client-side string instead of `request.time`.
10. **State Shortcutting - Injection of Ghost Fields:**
    Attempt to write a project document with an extra unapproved field `"isAdminProject": true`.
11. **Malicious Chat Modification - Add Topic Tag of Invalid Type:**
    Attempt to update a chat's `topics` field with a list containing numbers instead of strings.
12. **Unauthenticated Access - Create Chat while Signed Out:**
    Attempt to create a chat document in `/chats/any_id` when `request.auth` is null.

## 3. The Test Cases
All of the above payloads are designed to be blocked under the `firestore.rules` security policies, returning `PERMISSION_DENIED`.
