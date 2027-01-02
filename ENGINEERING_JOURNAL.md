# iMessage — Engineering Journal

**Started:** 2 January 2027

**Goal:** Improve my existing messaging app while learning actual engineering.

**Rule:** Problem first. Technology second. Resume third.

---

## Day 1 — Understanding My Application

### 1. Current Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend |
| Node.js | Backend runtime |
| Express | REST APIs |
| Socket.IO | Real-time messaging |
| MongoDB Atlas | Database |
| Clerk | Authentication |
| ImageKit | Media storage |
| Render | Cloud hosting |
| Docker | Containerisation |

### 2. Database Inspection

MongoDB Atlas → Cluster0 → Data Explorer → imessage_db → messages.

**Observations:**
- 41 message documents.
- Text messages stored in plaintext.
- Images and videos use ImageKit URLs.
- User IDs and timestamps are stored.
- Exact schema yet to inspect.

**Database configuration:**
- Free tier, AWS.
- Storage: 512 MB.
- Used: 165.1 KB.
- MongoDB version: 8.0.40.
- Auto-scaling: OFF.

**Problem:** I can read private messages as a database admin.

**Solution:** End-to-end encryption.

### 3. Types of Encryption

**In Transit**
- Protects data travelling over the network.
- HTTPS and WSS use TLS.
- Server can still read messages.

**At Rest**
- Protects data stored on disk.
- MongoDB Atlas provides this.
- Authorised users can still read documents.

**End-to-End (E2EE)**
- Sender encrypts the message.
- Server stores and forwards ciphertext.
- Receiver decrypts the message.
- Server cannot read message content.

### 4. Why HTTPS if We Have E2EE?

- E2EE protects message content.
- HTTPS protects the entire request.
- Protects auth tokens, headers and user IDs.
- HTTPS also verifies server identity.
- Both are necessary.

### 5. Networking Basics

- HTTP: Request-response communication.
- HTTPS: HTTP secured using TLS.
- WebSocket: Persistent, two-way connection.
- WSS: WebSocket secured using TLS.
- TLS: Encrypts and protects network traffic.
- Socket.IO: Real-time communication library.
- Engine.IO: Handles underlying connections.

### 6. WebSocket Experiment

Chrome DevTools → Network → Socket → Refresh.

| Observation | Meaning |
|---|---|
| socket.io | Socket.IO connection |
| EIO=4 | Engine.IO version 4 |
| Status 101 | HTTP upgraded to WebSocket |
| Type: websocket | WebSocket is active |
| Pending | Connection is still open |
| Request URL: wss:// | Secure WebSocket |
| Connection: upgrade | Protocol upgrade |

**Result:** WebSocket and WSS verified.

### 7. Heartbeat Mechanism

DevTools → Network → Socket → Messages.

Observed repeated packets `2` and `3`.

- `2`: Server sends ping.
- `3`: Client replies with pong.
- Heartbeat checks if the connection is alive.
- No reply within timeout → disconnect.
- Engine.IO handles this automatically.
- These are Engine.IO packets, not native WebSocket control frames.

### 8. Current Security Status

- [x] Clerk authentication
- [x] HTTPS
- [x] TLS
- [x] WebSockets
- [x] WSS
- [x] Encryption at rest
- [x] Heartbeat mechanism
- [ ] End-to-end encryption
- [ ] Secure key exchange
- [ ] Key management
- [ ] Media encryption

### 9. Questions to Explore

- What is symmetric encryption?
- What is asymmetric encryption?
- How do users exchange keys securely?
- Where are private keys stored?
- How do we verify public keys?
- What if the receiver is offline?
- What happens after a page refresh?
- What happens if a device is lost?
- What about existing plaintext messages?

### 10. Next Tasks

- [ ] Inspect actual message payload.
- [ ] Learn plaintext and ciphertext.
- [ ] Learn AES.
- [ ] Learn RSA.
- [ ] Learn Diffie-Hellman.
- [ ] Learn hashing vs encryption.
- [ ] Understand authenticated encryption.
- [ ] Build a local encryption experiment.
- [ ] Study established messaging protocols.
- [ ] Integrate secure E2EE into iMessage.
- [ ] Encrypt media files.

### 11. Development Rules

- Understand before implementing.
- Write code independently.
- Use AI for learning and debugging.
- Don't invent cryptographic protocols.
- Add technology only when needed.
- Test everything.
- Document actual results.
- No unnecessary overengineering.

**Day 1 takeaway:** A working application is not necessarily a secure application. Inspect first, identify problems, then improve.

### 12. Message API Inspection

- Endpoint: `/api/messages/send/:id`
- POST: Creates a new message.
- Status 201: Message created successfully.
- HTTPS uses port 443.
- JSON: Format used to exchange data.
- Express handles backend requests.
- Render hosts the application.
- Cloudflare acts as a proxy.
- Brotli compresses the response.
- Clerk cookies contain session credentials.
- REST API handles message submission.
- Socket.IO delivery flow yet to verify.

**Security learning:**
- DevTools shows my own session credentials.
- HTTPS protects credentials during transmission.
- Never share cookies, JWTs or refresh tokens.
- Signing out terminates the current Clerk session.
- No redeployment needed for session revocation.

### 13. Payload Inspection

DevTools → Network → Fetch/XHR → POST request → Payload.

**Observed payload:**

```json
{
    "text": "encryption_test_789"
}
```

- Frontend sends plaintext to the backend.
- HTTPS protects the request in transit.
- Backend can read the message.
- MongoDB stores readable messages.

**Current flow:**

React → POST API → Express → MongoDB.

**After E2EE:**

React → Encrypt → POST API → Express → MongoDB.

- Encryption happens before the API call.
- Backend receives and stores ciphertext.
- Receiver decrypts locally.
- Server must not have decryption keys.

**Next:** Inspect API response, then learn cryptography.

### 14. API Response Inspection

- Request sends only the message text.
- Response returns the complete message object.
- senderId: Sender's ID.
- receiverId: Receiver's ID.
- _id: Unique message ID.
- deletedFor: Delete for me.
- deletedForEveryone: Delete for everyone.
- createdAt: Creation time.
- updatedAt: Last modification time.
- __v: Mongoose version key.
- Backend returns plaintext message content.
- After E2EE, backend should return ciphertext.
- Metadata can remain readable for routing and message management.


