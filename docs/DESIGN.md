# Smart Asset Management Platform — Design Document

## 1. Problem Understanding

The Cultural Council of IIT Roorkee manages a large pool of shared resources (DSLR cameras, studio lighting, audio systems, costumes, stage props, recording equipment, and event infrastructure) across multiple sections and events. Current management relies on spreadsheets, manual registers, and informal coordination, leading to:

- Scheduling conflicts and double-bookings
- Poor inventory visibility
- Delayed asset returns
- Resource underutilization

**Solution:** A centralized web platform providing inventory management, booking workflows, approval processes, allocation tracking, and operational analytics with role-based access for administrators and resource consumers.

---

## 2. System Architecture

```
┌─────────────┐     HTTPS      ┌─────────────┐     REST API    ┌─────────────┐
│   Browser   │ ──────────────▶│   React     │ ──────────────▶│   Express   │
│  (Client)   │◀──────────────│  Frontend   │◀──────────────│   Backend   │
└─────────────┘                └─────────────┘                └──────┬──────┘
                                                                     │
                                                              Prisma ORM
                                                                     │
                                                              ┌──────▼──────┐
                                                              │ PostgreSQL  │
                                                              └─────────────┘
```

**Architecture Pattern:** Three-tier architecture (Presentation → Application → Data)

- **Frontend:** React SPA with client-side routing, JWT stored in localStorage, Axios HTTP client
- **Backend:** RESTful API with Express.js, middleware-based auth, controller-service pattern
- **Database:** PostgreSQL with Prisma ORM for type-safe queries and migrations
- **Deployment:** Docker Compose orchestrating PostgreSQL, Node.js API, and Nginx-served React build

---

## 3. Database Schema

### Entities

| Entity       | Key Fields                                              |
|--------------|---------------------------------------------------------|
| User         | id, email, password, name, role (ADMIN/USER)            |
| Asset        | id, name, category, description, quantityTotal, quantityAvailable, status, condition |
| Booking      | id, userId, assetId, quantity, startDate, endDate, purpose, status |
| Allocation   | id, bookingId, quantity, issuedAt, dueDate, returnedAt, status |
| Notification | id, userId, title, message, type, read                  |
| AuditLog     | id, userId, action, entity, entityId, details         |

### Entity Relationship Diagram

```
┌──────────┐       ┌──────────┐       ┌────────────┐
│   User   │──1:N──│ Booking  │──1:1──│ Allocation │
└──────────┘       └────┬─────┘       └────────────┘
     │                  │
     │1:N               │N:1
     │                  │
┌────▼─────┐       ┌────▼─────┐
│Notification│     │  Asset   │
└──────────┘       └──────────┘

┌──────────┐
│ AuditLog │──N:1── User (optional)
└──────────┘
```

---

## 4. API Overview

**Authentication:** JWT Bearer token in Authorization header.

**Core Workflows:**

1. **Booking Flow:** User creates PENDING booking → Admin APPROVES (inventory decremented) → Admin ISSUES (ACTIVE allocation created) → Admin RETURNS (inventory restored, status RETURNED)

2. **Availability Check:** Overlapping bookings for same asset and date range are summed; available = total - reserved.

3. **Inventory Integrity:** Quantity changes only through approve (decrement) and return (increment) operations within database transactions.

---

## 5. Design Decisions

| Decision | Rationale |
|----------|-----------|
| JWT over sessions | Stateless, scalable, suitable for SPA architecture |
| PostgreSQL | ACID compliance for inventory integrity, robust for concurrent bookings |
| Prisma ORM | Type-safe queries, easy migrations, excellent developer experience |
| Role-based access (ADMIN/USER) | Matches problem requirements; simple yet effective |
| Date-overlap availability | Prevents overbooking for specific time windows |
| Transaction-based inventory updates | Ensures atomicity during approve/return operations |
| In-app notifications | Immediate feedback on booking status changes |
| Audit logging | Accountability for admin actions and inventory changes |
| Docker Compose | Reproducible environment for evaluation and deployment |

---

## 6. Security Considerations

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens with configurable expiration
- Role-based route protection on both frontend and backend
- Input validation with express-validator
- CORS enabled for frontend origin

---

## 7. Scalability Considerations

- Stateless API enables horizontal scaling behind load balancer
- Database indexes on frequently queried fields (category, status, userId, assetId)
- Pagination-ready API design (take/limit parameters on list endpoints)
- Nginx reverse proxy for static asset serving and API routing

---

*Document prepared for IIT Roorkee Smart Asset Management Challenge*
