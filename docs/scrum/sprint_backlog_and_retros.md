# Sprint Planning & Retrospectives

## Sprint 1 (Weeks 1–4): Core Booking Functionality
**Sprint Goal:** A patient can register, browse doctors, and book/cancel an appointment end-to-end.

**Sprint Backlog:** PB-01, PB-02, PB-03, PB-04, PB-05 (19 points)

**Daily workflow:** Kanban board (To Do / In Progress / Review / Done) tracked in GitHub Projects.
Tasks were broken into: schema design → model layer → auth middleware → slot engine → REST endpoints → React UI → manual QA.

**Sprint 1 Retrospective:**
- *What went well:* The slot-engine design (deriving open slots from recurring availability rather than storing them) simplified the data model considerably.
- *What was challenging:* Getting appointment-clash detection right under concurrent booking attempts required an extra validation step (`isSlotFree`) directly before commit.
- *Improvement for Sprint 2:* Write tests alongside each feature instead of after, to keep coverage climbing steadily rather than in one late push.

## Sprint 2 (Weeks 5–8): Architecture, Infrastructure & Quality
**Sprint Goal:** The system is containerized, deployed via CI/CD to Kubernetes, monitored, and documented to submission standard.

**Sprint Backlog:** PB-06, PB-07, PB-08, PB-09, PB-10, PB-11, PB-12, PB-13 (37 points)

**Sprint 2 Retrospective:**
- *What went well:* Docker Compose gave a fast local approximation of the full stack (app + Postgres + Prometheus + Grafana) before touching Kubernetes.
- *What was challenging:* Balancing Kubernetes readiness/liveness probe timing with Postgres StatefulSet startup order.
- *Recommendation for future work:* Introduce a message queue (e.g., for appointment reminder notifications) as a natural next architectural evolution toward event-driven architecture.

## Conflict Resolution Notes
As a solo submission, "conflict resolution" took the form of resolving competing priorities (e.g., spending time on Kubernetes polish vs. test coverage) by weighting against the marking scheme allocation in the exam specification.
