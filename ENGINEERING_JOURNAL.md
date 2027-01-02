# iMessage — Engineering Journal

**Started:** 2 January 2027  
**Objective:** Evolve an existing MERN messaging application through problem-driven engineering while developing independent technical competence.

**Engineering principle:** Problem first. Technology second. Resume third.

---

## Day 1 — Understanding the Existing System

### 1. Current architecture

| Technology | Responsibility |
|---|---|
| React | Frontend |
| Node.js | Backend runtime |
| Express | REST APIs |
| Socket.IO | Real-time communication |
| MongoDB Atlas | Database |
| Clerk | Authentication |
| ImageKit | Image and video storage |
| Render | Cloud hosting |
| Docker | Containerisation |

### 2. Database inspection

Opened MongoDB Atlas → Cluster0 → Data Explorer → imessage_db → messages.

**Observations:**

- 41 message documents at the time of inspection.
- Text messages stored in readable plaintext.
- Media messages contain ImageKit URLs.
- Sender and receiver identifiers and timestamps are stored alongside messages.
- Exact schema requires further inspection.

**Database configuration:**

- Free tier
- AWS infrastructure
- 512 MB storage capacity
- 165.1 KB data size at inspection
- MongoDB 8.0.40
- Auto-scaling disabled

**Problem identified:** An authorised database administrator can read private message content.

**Proposed improvement:** End-to-end encryption.

### 3. Types of encryption

**Encryption in transit**

Protects data while travelling across a network.

- HTTPS = HTTP secured using TLS.
- WSS = WebSocket secured using TLS.
- Protects against network interception and tampering.
- The server can still access the original message content.

**Encryption at rest**

Protects stored data on underlying storage devices.

- MongoDB Atlas provides storage-level encryption.
- MongoDB transparently decrypts data for authorised queries.
- Therefore, readable messages in Data Explorer do not imply the absence of encryption at rest.

**End-to-end encryption (E2EE)**

Protects message content from sender to recipient.

- Sender encrypts the message locally.
- Server receives and stores ciphertext.
- Recipient decrypts the message locally.
- Server does not possess the required decryption keys.

### 4. Why HTTPS is necessary even with E2EE

E2EE protects message content. HTTPS protects the broader network communication, including:

- Authentication tokens
- Request headers
- Sender and receiver identifiers within requests
- API payloads

HTTPS also authenticates the server and protects transport integrity.

Both encryption layers are complementary.

### 5. WebSocket verification

**Experiment performed:**

1. Opened the deployed application.
2. Opened Chrome Developer Tools.
3. Selected Network → Socket.
4. Refreshed the application.
5. Observed the Socket.IO connection.

**Results:**

| Observation | Meaning |
|---|---|
| socket.io/?EIO=4 | Engine.IO protocol version 4 |
| HTTP status 101 | Successful protocol upgrade |
| Type: websocket | WebSocket transport confirmed |
| Time: Pending | Persistent connection remains open |

**Learning:** Unlike ordinary HTTP request-response communication, WebSockets establish a persistent, bidirectional connection between client and server.

**Pending verification:** Inspect the Request URL for wss:// and examine exchanged message frames.

### 6. Current security status

- [x] Clerk authentication
- [x] HTTPS public endpoint
- [x] WebSocket transport
- [x] Database storage-level encryption provided by Atlas
- [ ] Verify WSS connection
- [ ] End-to-end encryption
- [ ] Secure key exchange
- [ ] Key management
- [ ] Client-side media encryption

### 7. Questions to investigate next

- What are symmetric and asymmetric encryption?
- How do two users establish a shared secret without exposing it to the server?
- Where should private keys be stored?
- How can public keys be authenticated?
- How does encryption work when the recipient is offline?
- How can encrypted messages remain accessible after refreshing the browser?
- How should existing plaintext messages be handled?

### 8. Next practical experiment

Build a standalone encryption-decryption demonstration using dummy messages before modifying the existing application.

Study AES, public/private keys, Diffie-Hellman and authenticated encryption. Evaluate established messaging protocols before implementing production E2EE.

### 9. Development rules

- Understand the problem before introducing a technology.
- Write implementations independently.
- Use AI for teaching, hints, debugging and code review.
- Do not invent production cryptographic protocols.
- Test and document every architectural change.
- Do not introduce infrastructure without a genuine requirement.
- Record actual observations rather than fabricated performance metrics.

**Day 1 takeaway:** A working application is not necessarily a secure application. Inspecting an existing system reveals engineering problems that are not obvious from its user interface.
