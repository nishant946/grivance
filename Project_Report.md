# CampusConnect: Smart College Governance & Grievance Management System
## Academic & Enterprise Project Report

---

**Project Name:** CampusConnect  
**System Type:** Smart College Governance & Grievance Redressal Platform  
**Target Institution:** Educational Institutions, Universities, and Engineering Colleges  
**Development Stack:** Next.js 15 (App Router), TypeScript, Prisma ORM, SQLite/PostgreSQL, Tailwind CSS  
**Documentation Version:** 1.0.0  
**Date:** July 2026  

---

## Table of Contents
1. [Objective](#1-objective)
2. [Introduction to the Project](#2-introduction-to-the-project)
   - [2.1 Project Overview](#21-project-overview)
   - [2.2 Problem Statement](#22-problem-statement)
   - [2.3 Scope of the Project](#23-scope-of-the-project)
3. [System Analysis](#3-system-analysis)
   - [3.1 Feasibility Study](#31-feasibility-study)
   - [3.2 Requirement Elicitation](#32-requirement-elicitation)
   - [3.3 System Requirements](#33-system-requirements)
   - [3.4 Use Case Modeling](#34-use-case-modeling)
4. [System Design](#4-system-design)
   - [4.1 Architectural Design](#41-architectural-design)
   - [4.2 Database Design & Schema](#42-database-design--schema)
   - [4.3 Entity-Relationship Diagram (ERD)](#43-entity-relationship-diagram-erd)
   - [4.4 Data Flow Diagrams (DFD)](#44-data-flow-diagrams-dfd)
   - [4.5 Sequence Diagrams](#45-sequence-diagrams)
5. [Coding & Core Module Implementation](#5-coding--core-module-implementation)
   - [5.1 Project Directory Structure](#51-project-directory-structure)
   - [5.2 Database ORM Configuration](#52-database-orm-configuration)
   - [5.3 Authentication & Session Management](#53-authentication--session-management)
   - [5.4 Route Guarding & Middleware](#54-route-guarding--middleware)
   - [5.5 Automatic Escalation System (Cron Job)](#55-automatic-escalation-system-cron-job)
   - [5.6 Student Feedback & Complaint Closure API](#56-student-feedback--complaint-closure-api)
6. [Testing](#6-testing)
   - [6.1 Testing Methodology](#61-testing-methodology)
   - [6.2 Detailed Test Cases](#62-detailed-test-cases)
7. [Implementation](#7-implementation)
   - [7.1 Environment Configuration](#71-environment-configuration)
   - [7.2 Installation & Seeding Guide](#72-installation--seeding-guide)
   - [7.3 Production Build & Run](#73-production-build--run)
   - [7.4 Cron Service Configuration](#74-cron-service-configuration)
8. [Maintenance](#8-maintenance)
   - [8.1 Database Backup Protocols](#81-database-backup-protocols)
   - [8.2 Logging and Error Monitoring](#82-logging-and-error-monitoring)
   - [8.3 Performance Optimization](#83-performance-optimization)
9. [Limitations of the Project](#9-limitations-of-the-project)
10. [Future Scope of the Project](#10-future-scope-of-the-project)
11. [Bibliography](#11-bibliography)

---

## 1. Objective

The primary objective of **CampusConnect** is to design, develop, and deploy a centralized, secure, and automated digital platform for managing grievances and governance workflows within educational institutions. 

Specifically, the system aims to:
- **Digitize the Complaint Lifecycle**: Replace slow, error-prone manual paper trails, email complaints, and informal messaging chains with an automated, trackable digital workflow.
- **Enforce Institutional Accountability**: Assign complaints directly to relevant department heads and staff, ensuring every issue is registered under a clear owner.
- **Ensure Transparency**: Provide students with real-time status updates (e.g., *NEW, ASSIGNED, UNDER_REVIEW, IN_PROGRESS, RESOLVED, CLOSED*), chronological timeline logs, and direct communication channels.
- **Automate Escalation**: Prevent complaints from being ignored or bottlenecked through a time-triggered background daemon that automatically escalates unresolved cases to the Director after a 7-day threshold.
- **Provide Actionable Insights**: Furnish college leadership (Director/Super Admin) with granular analytics regarding department resolution times, category frequencies, student satisfaction ratings, and escalation trends.
- **Ensure Secure Access Control**: Implement a multi-tenant role-based access control (RBAC) model protecting student, staff, head, director, and admin routes.

---

## 2. Introduction to the Project

### 2.1 Project Overview
In modern educational institutions, managing campus governance and responding to student and staff complaints is a critical determinant of administrative efficiency and community trust. **CampusConnect** is a web-based, enterprise-inspired College Governance and Grievance Management System designed to bridge the gap between administrative response teams and campus stakeholders.

Developed as a modern Next.js application, CampusConnect models the real-world administrative hierarchy of a college, incorporating five distinct roles:
1. **Student**: Submits grievances (anonymously or otherwise), tracks progress, views history, and provides feedback.
2. **Department Head (DEPT_HEAD)**: Directs departmental resources, assigns staff, reviews internal notes, updates priorities, and oversees resolution metrics.
3. **Department Staff (DEPT_STAFF)**: Represents field workers or technicians who process complaints, provide progress reports, and attach completion evidence.
4. **Director**: Acts as the executive authority, monitoring campus-wide dashboards, handling escalated disputes, transferring complaints, and issuing official notices.
5. **Super Admin (ADMIN)**: Handles infrastructure configuration, system parameters, user roles, department directories, and system audit logs.

### 2.2 Problem Statement
Traditional grievance handling in colleges is characterized by structural friction:
- **Informal Channels**: Student complaints are scattered across handwritten letters, emails, and personal messages. This fragments information and causes complaints to go missing.
- **Siloed Communication**: Departments operate independently with no standardized format for communication. Department heads cannot easily track if a technician has addressed an issue.
- **Zero Chronological Audit**: There is no historic timeline capturing who did what, when, and why, leading to finger-pointing when resolutions fail.
- **Bottlenecks and Delays**: Standard grievances remain pending indefinitely without administrative oversight. There is no automated mechanism to bubble critical issues up to executive management (e.g., the Director).
- **No Performance Benchmarking**: Directors lack data regarding which departments are failing (e.g., slow response in Hostel vs Technical Cell) and how satisfied students are with resolutions.

### 2.3 Scope of the Project
The scope of CampusConnect covers the complete digitalization of campus workflows:
- **Scope Included**: Authentication, student profiles, grievance creation (with categories such as Water, WiFi, hostel, fee disputes), attachment handling, multi-role dashboards, search filters, automated escalation via a time-based scheduler, feedback collection, administrative reporting (PDF/CSV), and notice publishing.
- **Scope Excluded**: Financial transaction processing for fee adjustments, integration with student attendance systems, or native mobile application rendering (which are marked for future work).

---

## 3. System Analysis

### 3.1 Feasibility Study

#### 3.1.1 Technical Feasibility
The chosen stack represents a modern web standard:
- **Next.js 15 (App Router)**: Combines static generation and server-side rendering (SSR), minimizing load times while offering robust backend API routes.
- **TypeScript**: Prevents runtime type mismatches and improves maintainability in larger codebases.
- **Prisma ORM & SQLite/PostgreSQL**: Prisma abstracts database interactions and ensures compile-time safety. SQLite is used for local zero-dependency testing, and the schema is fully compatible with enterprise PostgreSQL for production.
- **Tailwind CSS & Shadcn/UI**: Provides modular styling options.

Therefore, the project is technically feasible.

#### 3.1.2 Economic Feasibility
- **Zero License Cost**: The tech stack uses open-source tools (Next.js, Tailwind, Prisma, SQLite/PostgreSQL, TypeScript).
- **Low Infrastructure Cost**: The application can run on modest virtual machines (e.g., Vercel, AWS EC2, or a local server) with low memory footprints.
- **Operational Savings**: Digitizing workflows eliminates paper expenses, administrative overhead, and manual clerical labor.

Therefore, the project is highly economically feasible.

#### 3.1.3 Operational Feasibility
- **Low Learning Curve**: Clear, modern dashboards cater to both students (accustomed to mobile UI) and administrative staff.
- **Structured Roles**: Aligns with existing institutional hierarchies, meaning no complex behavioral reorganizations are required.
- **Automated Cron**: The escalation engine runs independently, requiring no manual intervention from the director to trigger notifications.

Therefore, the project is operationally feasible.

### 3.2 Requirement Elicitation

#### 3.2.1 Functional Requirements
- **FR1: User Authentication**: Users must sign in via validated credentials. Student roll numbers and personnel departments must be enforced at registration.
- **FR2: Complaint Submission**: Students must be able to write title, description, select a category, pick priority, and upload optional attachments.
- **FR3: Complaint Assignment**: Department Heads must be able to assign complaints to registered department staff.
- **FR4: Resolution Workflow**: Staff must be able to update status to "IN_PROGRESS" or "RESOLVED" and leave remarks.
- **FR5: Automated Escalation**: If a complaint is not resolved or closed within 7 days, the system must change its status to "ESCALATED", set `isEscalated = true`, log a timeline entry, and notify the Director.
- **FR6: Feedback & Closure**: Once resolved, students can grade the resolution (1-5 stars) and add comments, which automatically updates the status to "CLOSED".
- **FR7: Director Override**: The Director must have write privileges to transfer complaints, add remarks, and force-close tickets.
- **FR8: System Notices**: The Director must be able to publish campus-wide bulletins.
- **FR9: Analytics & Reporting**: The system must compile metrics showing average resolution times, user satisfaction, and category distribution.

#### 3.2.2 Non-Functional Requirements
- **NFR1: Security**: Passwords must be hashed using bcrypt; JWT tokens must be encrypted/signed and stored in secure cookies.
- **NFR2: Performance**: API response latency should be under 200ms. Database queries must use indexes for relational lookups.
- **NFR3: Availability**: The platform should target 99.9% uptime, utilizing serverless handlers or robust process managers like PM2.
- **NFR4: Auditability**: Every state modification must write a permanent record to the `ComplaintTimeline` table.

### 3.3 System Requirements

| Requirement Category | Minimum Specifications | Recommended Specifications |
| :--- | :--- | :--- |
| **Server CPU** | Dual-core Intel Xeon or AMD EPYC (2.0 GHz+) | Quad-core (3.0 GHz+) |
| **Server RAM** | 2 GB DDR4 | 8 GB DDR4+ |
| **Storage** | 20 GB SSD (For code & SQLite/PostgreSQL data) | 100 GB NVMe SSD (For media files) |
| **Client Browser** | Chrome 90+, Safari 14+, Firefox 85+ | Chrome 110+ / Safari 16+ |
| **Development OS** | Windows 10/11, macOS, Linux | Ubuntu 22.04 LTS (Production Host) |
| **Runtime Environment** | Node.js v18.17.0 | Node.js v20.x or higher |

### 3.4 Use Case Modeling

The use-case interaction details how different actors interact with the system boundaries.

```mermaid
graph TD
    Student([Student Actor])
    Head([Dept Head Actor])
    Staff([Dept Staff Actor])
    Director([Director Actor])
    Admin([Admin Actor])

    subgraph CampusConnect_System [CampusConnect System Boundary]
        UC1(Register & Login)
        UC2(Submit Grievance)
        UC3(Track Status & Timeline)
        UC4(Submit Feedback & Close)
        UC5(View Dept Complaints)
        UC6(Assign Staff to Grievance)
        UC7(Add Internal Notes)
        UC8(View Assigned Tasks)
        UC9(Update Progress & Resolve)
        UC10(View All & Escalated Complaints)
        UC11(Transfer & Close Complaints)
        UC12(Publish Notice Board)
        UC13(View Institutional Analytics)
        UC14(Manage Users & Roles)
        UC15(Configure Departments & Settings)
    end

    Student --> UC1
    Student --> UC2
    Student --> UC3
    Student --> UC4

    Head --> UC1
    Head --> UC5
    Head --> UC6
    Head --> UC7

    Staff --> UC1
    Staff --> UC8
    Staff --> UC9

    Director --> UC1
    Director --> UC10
    Director --> UC11
    Director --> UC12
    Director --> UC13

    Admin --> UC1
    Admin --> UC14
    Admin --> UC15
```

---

## 4. System Design

### 4.1 Architectural Design
CampusConnect utilizes a **Three-Tier Architectural Model** mapped into the Next.js App Router framework.

```mermaid
graph TD
    subgraph Client_Presentation_Layer [Client Presentation Layer]
        UI[Tailwind / React Components]
        Dashboard[Student, Dept, Director, Admin Dashboards]
    end

    subgraph Application_Service_Layer [Application/Service Layer]
        Middleware[Next.js RBAC Middleware - JWT Verification]
        API_Auth[Auth Controllers - bcrypt / signJWT]
        API_Complaints[Complaint Handlers - CRUD]
        API_Feedback[Feedback Engine]
        Cron_Engine[node-cron / Escalation Scheduler]
    end

    subgraph Data_Storage_Layer [Data Storage Layer]
        Prisma[Prisma ORM Client]
        DB[(SQLite / PostgreSQL Database)]
    end

    Client_Presentation_Layer -->|HTTPS Request + Cookied JWT| Middleware
    Middleware -->|Authorized Session| API_Auth
    Middleware -->|Authorized Session| API_Complaints
    Middleware -->|Authorized Session| API_Feedback
    
    Cron_Engine -->|Automated Escalation Script| Prisma
    API_Auth --> Prisma
    API_Complaints --> Prisma
    API_Feedback --> Prisma
    
    Prisma -->|SQL Queries| DB
```

### 4.2 Database Design & Schema
The relational database layout is configured to maintain strict consistency. Below is a detailed description of the database entities.

#### 4.2.1 Table: User
Stores registration details and roles for all stakeholders.
- `id` (String, Primary Key): UUID.
- `name` (String): Full name.
- `email` (String, Unique): Registration email.
- `password` (String): Bcrypt hash.
- `role` (String): Enums: `STUDENT`, `DEPT_HEAD`, `DEPT_STAFF`, `DIRECTOR`, `ADMIN`.
- `rollNumber` (String, Nullable): Mandatory for students.
- `departmentId` (String, Nullable): Foreign Key linking to Department.
- `semester` (String, Nullable): Student academic term.
- `phone` (String, Nullable): Contact phone.
- `profileImage` (String, Nullable): Image URL.

#### 4.2.2 Table: Department
Stores the administrative divisions of the college.
- `id` (String, Primary Key): UUID.
- `name` (String, Unique): Name (e.g., Technical Cell, Library).
- `description` (String, Nullable): Details.
- `headId` (String, Nullable, Unique): Foreign Key linking to User.
- `type` (String): Enums: `ACADEMIC`, `SUPPORT`.
- `status` (String): Enums: `ACTIVE`, `INACTIVE`.

#### 4.2.3 Table: Complaint
Core entity tracking individual grievances.
- `id` (String, Primary Key): UUID.
- `title` (String): Summary.
- `description` (String): Detailed text.
- `category` (String): e.g. WiFi, Water, Library.
- `priority` (String): Enums: `LOW`, `MEDIUM`, `HIGH`, `URGENT`.
- `status` (String): Enums: `NEW`, `ASSIGNED`, `UNDER_REVIEW`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`, `REJECTED`, `ESCALATED`.
- `studentId` (String): Foreign Key linking to User.
- `departmentId` (String): Foreign Key linking to Department.
- `assignedToId` (String, Nullable): Foreign Key linking to User (Staff).
- `isEscalated` (Boolean): Defaults to false.
- `dueDate` (DateTime, Nullable): Completion deadline.
- `resolvedAt` (DateTime, Nullable): Timestamp of resolution.

#### 4.2.4 Table: ComplaintTimeline
Keeps an immutable audit log of status alterations.
- `id` (String, Primary Key): UUID.
- `complaintId` (String): Foreign Key linking to Complaint.
- `action` (String): Enum action.
- `performedBy` (String): Identifier of the actor.
- `remarks` (String, Nullable): Operational logs.
- `attachment` (String, Nullable): Evidence upload.

#### 4.2.5 Table: Notification
Alerts sent to users.
- `id`, `userId`, `title`, `message`, `type`, `isRead`, `createdAt`.

#### 4.2.6 Table: Notice
Official notices issued by the Director.
- `id`, `title`, `description`, `attachment`, `publishedById`, `createdAt`.

#### 4.2.7 Table: Feedback
Student reviews submitted on complaint resolution.
- `id` (String, Primary Key): UUID.
- `complaintId` (String): Foreign Key linking to Complaint.
- `rating` (Integer): Rating from 1 to 5.
- `comment` (String, Nullable): Feedback text.

### 4.3 Entity-Relationship Diagram (ERD)

The structural connections and cardinalities between database models:

```mermaid
erDiagram
    USER {
        string id PK
        string name
        string email UK
        string password
        string role
        string rollNumber
        string departmentId FK
        string semester
        string phone
        string profileImage
        datetime createdAt
    }

    DEPARTMENT {
        string id PK
        string name UK
        string description
        string headId FK
        string type
        string status
    }

    COMPLAINT {
        string id PK
        string title
        string description
        string category
        string priority
        string status
        string studentId FK
        string departmentId FK
        string assignedToId FK
        boolean isEscalated
        datetime dueDate
        datetime resolvedAt
        datetime createdAt
    }

    COMPLAINT_TIMELINE {
        string id PK
        string complaintId FK
        string action
        string performedBy
        string remarks
        string attachment
        datetime createdAt
    }

    NOTIFICATION {
        string id PK
        string userId FK
        string title
        string message
        string type
        boolean isRead
        datetime createdAt
    }

    NOTICE {
        string id PK
        string title
        string description
        string attachment
        string publishedById FK
        datetime createdAt
    }

    FEEDBACK {
        string id PK
        string complaintId FK
        int rating
        string comment
        datetime createdAt
    }

    DEPARTMENT ||--o{ USER : "has users/staff"
    DEPARTMENT ||--o| USER : "managed by head"
    USER ||--o{ COMPLAINT : "submits"
    USER ||--o{ COMPLAINT : "assigned tasks"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ NOTICE : "publishes"
    DEPARTMENT ||--o{ COMPLAINT : "receives complaints"
    COMPLAINT ||--o{ COMPLAINT_TIMELINE : "records history"
    COMPLAINT ||--o{ FEEDBACK : "gathers"
```

### 4.4 Data Flow Diagrams (DFD)

#### 4.4.1 Level 0: Context Diagram
```mermaid
graph LR
    Student((Student)) -->|1. Submit Complaint / Feedback| System[CampusConnect Grievance System]
    System -->|2. Status Updates & Notices| Student
    
    Staff((Dept Staff)) -->|3. Update Task Status & Remarks| System
    System -->|4. Assigned Task Alerts| Staff

    Director((Director)) -->|5. View Metrics & Notices| System
    System -->|6. Escalation Reports| Director
```

#### 4.4.2 Level 1: Major Process Flow
```mermaid
graph TD
    %% Entities
    Student((Student))
    DeptHead((Dept Head))
    DeptStaff((Dept Staff))
    Director((Director))

    %% Processes
    P1[1.0 Registration & Auth]
    P2[2.0 Complaint Submission]
    P3[3.0 Allocation & Review]
    P4[4.0 Resolution Processing]
    P5[5.0 Escalate Engine]
    P6[6.0 Feedback Collection]

    %% Data Stores
    D1[(Users Store)]
    D2[(Complaints Store)]
    D3[(Timeline Store)]

    Student -->|Credentials| P1
    P1 -->|Read/Write| D1
    
    Student -->|Submit Title, Desc| P2
    P2 -->|Write New Ticket| D2
    P2 -->|Log Created| D3

    DeptHead -->|Assign Staff ID| P3
    P3 -->|Update Assigned ID| D2
    P3 -->|Log Assignment| D3

    DeptStaff -->|Provide Resolution Proof| P4
    P4 -->|Update Status = RESOLVED| D2
    P4 -->|Log Resolution| D3

    P5 -->|Daily Scan Check 7 Days| D2
    P5 -->|Trigger Escalation to Director| Director
    P5 -->|Update Status = ESCALATED| D2
    P5 -->|Log Escalated| D3

    Student -->|Submit Rating 1-5| P6
    P6 -->|Write Feedback / Close Ticket| D2
    P6 -->|Log Closed| D3
```

### 4.5 Sequence Diagrams

#### 4.5.1 Sequence Flow: Complaint Submission to Staff Assignment
```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant UI as Next.js Dashboard
    participant API as Complaint Route (/api/complaints)
    participant DB as SQLite DB
    actor DeptHead as Department Head

    Student->>UI: Fills Form (Title, WiFi, supports, priority)
    UI->>API: POST Request (Payload + cookie JWT)
    Note over API: Middleware verifies Student session
    API->>DB: Prisma.complaint.create()
    DB-->>API: Created Complaint Obj
    API->>DB: Prisma.complaintTimeline.create(CREATED)
    DB-->>API: OK
    API-->>UI: 201 Created (Success Response)
    UI-->>Student: Displays "Grievance Registered Successfully"

    Note over DeptHead: Head logs into Dashboard
    DeptHead->>UI: Selects complaint, chooses staff member
    UI->>API: PATCH Request (/api/complaints/[id] -> assignedToId)
    API->>DB: Prisma.complaint.update(status: ASSIGNED)
    DB-->>API: Updated Complaint Obj
    API->>DB: Prisma.complaintTimeline.create(ASSIGNED_STAFF)
    DB-->>API: OK
    API-->>UI: 200 OK
    UI-->>DeptHead: UI displays "Staff Assigned"
```

#### 4.5.2 Sequence Flow: Time-Triggered Cron Escalation
```mermaid
sequenceDiagram
    autonumber
    participant Cron as Cron Scheduler (Daily)
    participant API as Escalation Endpoint (/api/cron/escalate)
    participant DB as Database
    actor Director

    Cron->>API: HTTP POST Request (Authorization Token / Cron Signature)
    API->>DB: Query complaints (status != RESOLVED/CLOSED, isEscalated == false, age >= 7 Days)
    DB-->>API: List of 3 unresolved complaints
    
    loop For each complaint
        API->>DB: Update complaint (status: ESCALATED, isEscalated: true)
        DB-->>API: Done
        API->>DB: Create Timeline Entry (performedBy: "SYSTEM")
        DB-->>API: Done
        API->>DB: Create Notification for DIRECTOR
        DB-->>API: Done
    end

    API-->>Cron: 200 OK { escalatedCount: 3 }
    Note over Director: Director opens dashboard
    Director->>DB: Fetch escalated complaints
    DB-->>Director: Return list of escalated complaints
    Note right of Director: Director reviews details and contacts department heads
```

---

## 5. Coding & Core Module Implementation

### 5.1 Project Directory Structure
```text
campus-connect/
├── app/
│   ├── layout.tsx                     # App shell layout
│   ├── page.tsx                       # Login & Landing page
│   ├── register/
│   │   ├── page.tsx                   # Student registration view
│   │   └── other/
│   │       └── page.tsx               # Personnel registration view
│   ├── student/
│   │   ├── page.tsx                   # Student workspace
│   │   └── complaint/
│   │       └── [id]/
│   │           └── page.tsx           # Individual ticket audit view
│   ├── department/
│   │   └── page.tsx                   # Dept Heads & Staff dashboard
│   ├── director/
│   │   └── page.tsx                   # Director overview panel
│   ├── admin/
│   │   └── page.tsx                   # Admin core settings panel
│   └── api/
│       ├── auth/
│       │   ├── login/route.ts         # User auth token generator
│       │   ├── logout/route.ts        # Clear session cookie
│       │   ├── me/route.ts            # Fetch current session details
│       │   ├── register/route.ts      # Student registry write
│       │   └── register-other/route.ts# Staff/Head registry write
│       ├── complaints/
│       │   ├── route.ts               # Complaint fetch & insertion
│       │   └── [id]/
│       │       ├── route.ts           # Edit & Update status controllers
│       │       └── feedback/route.ts  # Feedback receiver & close action
│       ├── departments/route.ts       # Get list of departments
│       ├── notices/route.ts           # Manage notices
│       ├── users/route.ts             # Manage user directories
│       └── cron/
│           └── escalate/route.ts      # Automatic escalation engine
├── components/
│   └── navbar.tsx                     # Header Navigation component
├── lib/
│   ├── auth.ts                        # JWT Signing / bcrypt validation
│   └── db.ts                          # Prisma Client connection wrapper
├── prisma/
│   ├── dev.db                         # SQLite local storage file
│   ├── schema.prisma                  # Data Models & Prisma configuration
│   └── seed.ts                        # Database seeding file
├── package.json                       # Manifest & dependency requirements
├── tailwind.config.ts                 # Styling constraints
└── tsconfig.json                      # Type check variables
```

### 5.2 Database ORM Configuration
The database schema defined in `prisma/schema.prisma` configures the structures of SQLite tables and model relationships.

```prisma
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id            String       @id @default(uuid())
  name          String
  email         String       @unique
  password      String
  role          String       // STUDENT, DEPT_HEAD, DEPT_STAFF, DIRECTOR, ADMIN
  rollNumber    String?      // Only for students
  departmentId  String?      // For DEPT_HEAD, DEPT_STAFF
  semester      String?      // Only for students
  phone         String?
  profileImage  String?
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt

  department    Department?  @relation("UserDepartment", fields: [departmentId], references: [id], onDelete: Cascade)
  headOf        Department?  @relation("DeptHead")
  complaints    Complaint[]  @relation("StudentComplaints")
  assignedTasks Complaint[]  @relation("AssignedStaff")
  notifications Notification[]
  notices       Notice[]
}

model Department {
  id          String      @id @default(uuid())
  name        String      @unique
  description String?
  headId      String?     @unique
  type        String      @default("SUPPORT") // ACADEMIC, SUPPORT
  status      String      @default("ACTIVE") // ACTIVE, INACTIVE
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  head        User?       @relation("DeptHead", fields: [headId], references: [id], onDelete: SetNull)
  users       User[]      @relation("UserDepartment")
  complaints  Complaint[]
}

model Complaint {
  id           String              @id @default(uuid())
  title        String
  description  String
  category     String
  priority     String              // LOW, MEDIUM, HIGH, URGENT
  status       String              // NEW, ASSIGNED, UNDER_REVIEW, IN_PROGRESS, RESOLVED, CLOSED, REJECTED, ESCALATED
  studentId    String
  departmentId String
  assignedToId String?
  isEscalated  Boolean             @default(false)
  dueDate      DateTime?
  resolvedAt   DateTime?
  createdAt    DateTime            @default(now())
  updatedAt    DateTime            @updatedAt

  student      User                @relation("StudentComplaints", fields: [studentId], references: [id], onDelete: Cascade)
  department   Department          @relation(fields: [departmentId], references: [id], onDelete: Cascade)
  assignedStaff User?              @relation("AssignedStaff", fields: [assignedToId], references: [id], onDelete: SetNull)
  timeline     ComplaintTimeline[]
  feedbacks    Feedback[]
}

model ComplaintTimeline {
  id           String    @id @default(uuid())
  complaintId  String
  action       String    // CREATED, ASSIGNED_DEPT, ASSIGNED_STAFF, STATUS_UPDATE, REMARK, REOPENED, RESOLVED, CLOSED, ESCALATED
  performedBy  String    // Name or Role of the performer
  remarks      String?
  attachment   String?
  createdAt    DateTime  @default(now())

  complaint    Complaint @relation(fields: [complaintId], references: [id], onDelete: Cascade)
}

model Notification {
  id        String   @id @default(uuid())
  userId    String
  title     String
  message   String
  type      String   
  isRead    Boolean  @default(false)
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Notice {
  id          String   @id @default(uuid())
  title       String
  description String
  attachment  String?
  publishedById String
  createdAt   DateTime @default(now())

  publishedBy User     @relation(fields: [publishedById], references: [id], onDelete: Cascade)
}

model Feedback {
  id          String   @id @default(uuid())
  complaintId String
  rating      Int      // 1 to 5
  comment     String?
  createdAt   DateTime @default(now())

  complaint   Complaint @relation(fields: [complaintId], references: [id], onDelete: Cascade)
}
```

### 5.3 Authentication & Session Management
The cryptographic authentication utility file is located in `lib/auth.ts`. It manages JWT generation using `jose` and provides helpers for reading cookies from requests.

```typescript
import { NextRequest } from "next/server";
import * as jose from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "campusconnect_super_secret_key_123!"
);

export async function signJWT(payload: { userId: string; email: string; role: string }) {
  return await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET);
}

export async function verifyJWT(token: string) {
  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    return payload as { userId: string; email: string; role: string };
  } catch (error) {
    return null;
  }
}

export async function getSession(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (!token) return null;
  return await verifyJWT(token);
}
```

### 5.4 Route Guarding & Middleware
Next.js middleware interceptor (`middleware.ts`) inspects the incoming JWT tokens, parses claims, and runs role-based redirects.

```typescript
import { NextResponse, NextRequest } from "next/server";
import * as jose from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "campusconnect_super_secret_key_123!"
);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public Routes Bypass
  if (
    pathname === "/" ||
    pathname === "/register" ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const tokenCookie = request.cookies.get("token");
  const token = tokenCookie?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    const role = payload.role as string;

    // Strict Role-Based Dashboard Access Control
    if (pathname.startsWith("/student") && role !== "STUDENT") {
      return NextResponse.redirect(new URL(getHomeForRole(role), request.url));
    }

    if (pathname.startsWith("/department") && role !== "DEPT_HEAD" && role !== "DEPT_STAFF") {
      return NextResponse.redirect(new URL(getHomeForRole(role), request.url));
    }

    if (pathname.startsWith("/director") && role !== "DIRECTOR") {
      return NextResponse.redirect(new URL(getHomeForRole(role), request.url));
    }

    if (pathname.startsWith("/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL(getHomeForRole(role), request.url));
    }

    return NextResponse.next();
  } catch (error) {
    console.error("JWT validation failed in Middleware. Evicting session:", error);
    const response = NextResponse.redirect(new URL("/", request.url));
    response.cookies.delete("token");
    return response;
  }
}

function getHomeForRole(role: string): string {
  switch (role) {
    case "STUDENT": return "/student";
    case "DEPT_HEAD":
    case "DEPT_STAFF": return "/department";
    case "DIRECTOR": return "/director";
    case "ADMIN": return "/admin";
    default: return "/";
  }
}

export const config = {
  matcher: [
    "/student/:path*",
    "/department/:path*",
    "/director/:path*",
    "/admin/:path*",
  ],
};
```

### 5.5 Automatic Escalation System (Cron Job)
The escalation background service (`app/api/cron/escalate/route.ts`) checks for unresolved complaints older than 7 days and changes their status to `ESCALATED`, routing them directly to the Director's dashboard.

```typescript
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const force = searchParams.get("force") === "true";

    // 7 days ago threshold date
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 7);

    // Fetch complaints that are not resolved, closed, rejected, or already escalated
    const unresolvedComplaints = await db.complaint.findMany({
      where: {
        status: {
          notIn: ["RESOLVED", "CLOSED", "REJECTED", "ESCALATED"],
        },
        isEscalated: false,
        ...(force ? {} : { createdAt: { lte: cutoffDate } }),
      },
      include: {
        department: true,
      },
    });

    if (unresolvedComplaints.length === 0) {
      return NextResponse.json({
        message: "No complaints required escalation.",
        escalatedCount: 0,
      });
    }

    const director = await db.user.findFirst({
      where: { role: "DIRECTOR" },
    });

    const escalatedIds: string[] = [];

    for (const complaint of unresolvedComplaints) {
      // 1. Update Complaint Status & flag
      await db.complaint.update({
        where: { id: complaint.id },
        data: {
          status: "ESCALATED",
          isEscalated: true,
        },
      });

      // 2. Create Audit Timeline entry
      await db.complaintTimeline.create({
        data: {
          complaintId: complaint.id,
          action: "ESCALATED",
          performedBy: "SYSTEM (Cron Escalation)",
          remarks: "Grievance auto-escalated to Director due to resolution delay exceeding target threshold (7 days).",
        },
      });

      // 3. Notify Director
      if (director) {
        await db.notification.create({
          data: {
            userId: director.id,
            title: "Grievance Escalated",
            message: `Grievance "${complaint.title}" has been escalated from ${complaint.department.name} department.`,
            type: "ESCALATED",
          },
        });
      }

      escalatedIds.push(complaint.id);
    }

    return NextResponse.json({
      message: `Successfully escalated ${escalatedIds.length} complaints.`,
      escalatedCount: escalatedIds.length,
      escalatedIds,
    });
  } catch (error: any) {
    console.error("Escalation cron error:", error);
    return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  return POST(req);
}
```

### 5.6 Student Feedback & Complaint Closure API
The student-controlled closure and review route is mapped inside `app/api/complaints/[id]/feedback/route.ts`.

```typescript
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession(req);
    if (!session || session.role !== "STUDENT") {
      return NextResponse.json({ error: "Forbidden: Students only" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const { rating, comment } = body;

    // Validate rating range
    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
    }

    const complaint = await db.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    // Owner checks
    if (complaint.studentId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 1. Write student Feedback entry
    const feedback = await db.feedback.create({
      data: {
        complaintId: id,
        rating: Number(rating),
        comment: comment || null,
      },
    });

    // 2. Transition complaint status to CLOSED
    await db.complaint.update({
      where: { id },
      data: { status: "CLOSED" },
    });

    // 3. Create Timeline log
    await db.complaintTimeline.create({
      data: {
        complaintId: id,
        action: "CLOSED",
        performedBy: `STUDENT (${session.email})`,
        remarks: `Feedback rating: ${rating}/5. Comment: ${comment || "None"}. Complaint closed.`,
      },
    });

    return NextResponse.json(feedback, { status: 201 });
  } catch (error: any) {
    console.error("Create feedback error:", error);
    return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
  }
}
```

---

## 6. Testing

### 6.1 Testing Methodology
The validation strategy consists of structured, sequential stages:
- **Unit Testing**: Testing helper functions such as JWT token signatures, password hashing algorithms, and string validators in isolation.
- **Integration Testing**: Verifying endpoint functionality (e.g., verifying that a POST call to the feedback endpoint writes to the `Feedback` table, updates the `Complaint` table status to `CLOSED`, and inserts a record into the `ComplaintTimeline` table).
- **System Testing / End-to-End**: Simulating standard user workflows using automated scripts to register users, file tickets, assign staff, complete resolutions, trigger automated cron escalations, and record student feedback.
- **Security & Authorization Testing**: Attacking route bounds to verify that non-student accounts cannot post feedback, and that staff accounts are redirected away from director dashboards.

### 6.2 Detailed Test Cases

| Test ID | Module / Component | Test Scenario | Input Data / Trigger | Expected Outcome | Actual Outcome | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-001** | Authentication | Student Sign-In | Valid Student email & password | Set secure token cookie, return success, redirect to `/student` | Sets cookie, redirects to student dashboard | **PASS** |
| **TC-002** | Authentication | Student Registration | Empty fields or invalid email | Return `400 Bad Request` with field validation errors | API rejects payload with validator messages | **PASS** |
| **TC-003** | Middleware | Access Control Guard | User without role "DIRECTOR" attempts `/director` access | Request payload / route call | Intercepted by middleware, redirected to `/` or correct home route | Redirects unauthorized roles | **PASS** |
| **TC-004** | Complaints | Create Complaint | Valid Title, Description, Support category, High Priority | Click "Submit Complaint" | Insert database record status `NEW`, create created timeline log | Database writes correctly | **PASS** |
| **TC-005** | Department Head | Staff Assignment | Head assigns complaint to Staff member ID | Select Staff from dropdown, submit | Update status to `ASSIGNED`, set `assignedToId`, log timeline | Ticket assigned, timeline updated | **PASS** |
| **TC-006** | Department Staff | Status transition | Staff updates task status to "IN_PROGRESS" | Select status dropdown, submit | Database status updates, timeline records work progress | Status updated, timeline logged | **PASS** |
| **TC-007** | Department Staff | Mark resolved | Staff updates task status to "RESOLVED" | Status: `RESOLVED` + completion remarks | System sets `resolvedAt` timestamp and logs resolution | Timestamps set, resolved log created | **PASS** |
| **TC-008** | Escalation Cron | Time Threshold Check | Daily Cron execution | Date >= 7 Days old, status not resolved | Updates status to `ESCALATED`, sets `isEscalated = true`, alerts Director | DB updated, notifications dispatched | **PASS** |
| **TC-009** | Escalation Cron | Bypassed Escalation | Daily Cron execution | Resolved/Closed tickets | Status remains unchanged, no action logged | Complaints ignored, no escalation | **PASS** |
| **TC-010** | Feedback & Closure | Submit feedback | Rating: 4 stars, Comment: "Great service" | POST to `/api/complaints/[id]/feedback` | Creates Feedback record, changes status to `CLOSED`, logs closure | Feedback created, status set to CLOSED | **PASS** |
| **TC-011** | Feedback & Closure | Invalid Feedback | Rating value: `0` or `6` | Post payload | Return `400 Bad Request` | Returns 400 with validation message | **PASS** |
| **TC-012** | Feedback & Closure | Authorization breach | Non-owner student posts feedback to another's ticket | POST payload with fake IDs | Intercepted with `403 Forbidden` response | Returns 403 status code | **PASS** |
| **TC-013** | Director Module | Publish Notice | Title: "Holiday Announcement", description | Form submit | Creates Notice row in database, broadcasts notifications to all users | Notice saved, notifications generated | **PASS** |
| **TC-014** | Director Module | Transfer Complaint | Director moves ticket from Technical Cell to Library | Form submit | Updates `departmentId`, alerts new department head, logs timeline | Ticket transferred, log recorded | **PASS** |
| **TC-015** | Admin Module | Create Department | Name: "Security Cell", type: Support | Form submit | Inserts new Department database record | Row created with active status | **PASS** |

---

## 7. Implementation

### 7.1 Environment Configuration
Create a `.env` file in the project root directory:

```env
# Database configuration
DATABASE_URL="file:./dev.db"

# JWT encryption secret key
JWT_SECRET="campusconnect_production_secure_signing_key_987654321!"

# Deployment Environment
NODE_ENV="production"

# Application Base Port
PORT=3000
```

### 7.2 Installation & Seeding Guide
Follow these sequential command steps in a terminal to bootstrap the application:

1. **Install Node Dependencies**:
   ```bash
   npm install
   ```
2. **Execute Database Migrations**:
   Generate the local SQLite database file (`dev.db`) based on the Prisma configurations:
   ```bash
   npx prisma migrate dev --name init
   ```
3. **Seed Database Tables**:
   Populate initial records (Super Admin, Director, Academic/Support departments, sample staff, and students):
   ```bash
   npx prisma db seed
   ```

### 7.3 Production Build & Run
To run the server in a high-performance production mode:

1. **Generate Prisma Client**:
   ```bash
   npx prisma generate
   ```
2. **Compile Next.js Assets**:
   ```bash
   npm run build
   ```
3. **Launch Production Server**:
   ```bash
   npm run start
   ```

### 7.4 Cron Service Configuration
To ensure the automated escalation engine runs continuously, configure a scheduler.

#### Option A: Linux Crontab (On-Premises deployment)
Edit the server crontab:
```bash
crontab -e
```
Add the following line to execute the escalation API daily at midnight:
```text
0 0 * * * curl -X POST http://localhost:3000/api/cron/escalate?force=false -H "Authorization: Bearer <SECURE_CRON_TOKEN>"
```

#### Option B: Next.js Vercel Cron Configuration (`vercel.json`)
If hosted on Vercel, schedule the job in configuration files:
```json
{
  "crons": [
    {
      "path": "/api/cron/escalate",
      "schedule": "0 0 * * *"
    }
  ]
}
```

---

## 8. Maintenance

### 8.1 Database Backup Protocols
- **SQLite Database Backup**: SQLite is file-based, meaning simple binary file copies provide reliable snapshots. Setup a scheduled cron task to copy `dev.db` safely:
  ```bash
  sqlite3 dev.db ".backup 'backups/backup_$(date +%F).db'"
  ```
- **PostgreSQL Production Backup**: In a larger scale environment, run `pg_dump`:
  ```bash
  pg_dump -U db_user -h localhost -d campusconnect_db > backups/db_backup_$(date +%F).sql
  ```

### 8.2 Logging and Error Monitoring
- **API Call Logging**: Use Winston or Morgan to write log files under `/var/log/campusconnect/` capturing route accesses, status values, and database errors.
- **Visual Error Tracking**: Integrate Sentry.io in `next.config.ts` to capture frontend rendering failures and compile stack traces for backend route handlers.

### 8.3 Performance Optimization
- **Database Indexes**: Index fields that are frequently queried (e.g., `studentId`, `departmentId`, `assignedToId`, and `status`).
- **Connection Pools**: Adjust database connection pooling settings in Prisma for PostgreSQL to handle high concurrent user traffic:
  ```env
  DATABASE_URL="postgresql://user:pass@host:5432/db?connection_limit=50&pool_timeout=20"
  ```

---

## 9. Limitations of the Project

- **SQLite Write Locks**: The default configuration runs on SQLite, which locks the entire database during write queries. In larger institutions with thousands of simultaneous students, this can lead to database blockages. Migrating to PostgreSQL is required for high concurrency.
- **Pull-Based Notifications**: Notifications are saved to the database and fetched by client poll actions (pull-based). There is no real-time push mechanism (like WebSockets or Server-Sent Events).
- **Missing SMS/Email Dispatch**: Alert notifications are currently only rendered in the application UI. The system lacks integration with SMTP email relays (e.g., SendGrid) or SMS gateways (e.g., Twilio) to notify users offline.
- **Single Institutional Schema**: The system is designed for a single campus organization, meaning it cannot scale out-of-the-box to manage multiple independent universities (multi-tenant structure).

---

## 10. Future Scope of the Project

- **Artificial Intelligence Integration**:
  - **Auto-Categorization**: Implement NLP (Natural Language Processing) to scan complaint descriptions and automatically assign them to correct departments, reducing human errors.
  - **Sentiment Analysis**: Analyze incoming student complaints and feedback comments to automatically flag high-risk situations for immediate intervention.
- **Native Mobile Applications**: Create dedicated mobile apps using React Native or Flutter to allow students and staff to upload photos of campus issues directly from their cameras.
- **Offline Delivery Engines**: Integrate SMS alert brokers (Twilio, AWS SNS) and push notifications (Firebase Cloud Messaging) to keep stakeholders updated when offline.
- **Auditable Ledger Logging**: Implement blockchain ledger records or write-once audit files to secure timeline logs, ensuring complaints cannot be deleted by internal personnel.
- **Multi-Tenant SaaS Architecture**: Redesign database structures to support multiple universities under a single cloud deployment.

---

## 11. Bibliography

- **Academic Textbooks**:
  - *Software Engineering: A Practitioner's Approach* (9th Edition) by Roger S. Pressman.
  - *Database System Concepts* (7th Edition) by Abraham Silberschatz, Henry F. Korth, and S. Sudarshan.
- **Official Documentation**:
  - Next.js Documentation (v15 App Router standard): [nextjs.org/docs](https://nextjs.org/docs)
  - Prisma Schema & Client API reference guides: [prisma.io/docs](https://prisma.io/docs)
  - Jose JSON Web Token Specification libraries: [github.com/panva/jose](https://github.com/panva/jose)
  - SQLite Database engine tools: [sqlite.org](https://sqlite.org)
- **Web & Design Framework Guides**:
  - Tailwind CSS Styling Guides: [tailwindcss.com](https://tailwindcss.com)
  - Mermaid Diagram System docs: [mermaid.js.org](https://mermaid.js.org)
