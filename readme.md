# 🚀 Automation Company Manager — Microservices Architecture (Educational Project)

A full-stack application designed to explore and understand **microservices architecture** using a realistic company management scenario.

The system simulates an automation company environment and demonstrates how modern backend systems are structured using **Spring Cloud**, **event-driven communication**, and **secure authentication flows**.

> ⚠️ This project is educational — some implementations are intentionally simplified to focus on architectural concepts.

---

## 🧠 Project Goals

- Design and implement a **microservices-based system**
- Understand **service-to-service communication**
- Explore **Spring Cloud ecosystem**
- Apply **DDD-inspired modular design**
- Build a **real-world backend architecture**

---

## 🏗️ System Architecture

The system is structured into three main layers:

### 1. Frontend
- Angular application acting as a client
- Communicates via API Gateway
- Type-safe integration using OpenAPI

### 2. Infrastructure Layer

Handles cross-cutting concerns:

- **Config Server** — centralized configuration  
- **Service Registry (Eureka)** — service discovery  
- **API Gateway** — single entry point  
- **Keycloak** — authentication & authorization  

### 3. Business Services

Each microservice is:

- Independently deployable  
- Focused on a single domain  
- Built with a consistent internal structure:
  - Controller
  - Service layer
  - Repository
  - DTOs & Mappers
  - Exception handling

---

## 🔧 Services Overview

### 👷 Employee Service
- Employee management  
- Built with **Spring MVC (blocking)**  

### 📁 Project Service
- Project management, employee assignments, and project search
- Built with **Spring MVC and Spring Data JPA**; uses reactive `WebClient` for employee-service calls

### 📢 Notification Service
- Consumes notification events through **Kafka** and stores them in **MongoDB**
- Includes WebSocket support for real-time updates

### 📦 Common Domain
- Shared DTOs
- Reusable components  

---

## 🔄 Communication

- **Synchronous:** REST through the API Gateway; project-service discovers employee-service through Eureka
- **Asynchronous:** Kafka-based notification events

---

## 🔐 Security

- Authentication via **Keycloak**
- OAuth2 Resource Server + JWT
- Frontend integration using Keycloak Angular
- Authorization rules are currently permissive in the services; do not treat this setup as production-secure.

---

## 🗄️ Configuration Management

- Centralized configuration via Config Server  
- Environment-based configs (`dev` / `prod`)  
- Externalized configuration per service  

---

## 🖼️ Application UI

### 🧭 Main Dashboard
Central overview of the system with access to core modules.  
![Main Dashboard](docs/images/main.png)

---

### 👷 Employee Management
Manage employees and organizational structure.  
![Employees](docs/images/employees.png)

---

### 📁 Project Management
Manage projects, employee assignments, and project cards.
![Projects](docs/images/projects.png)

---

### 🔐 Authentication (Keycloak)
Secure login powered by OAuth2 and JWT.  
![Keycloak Login](docs/images/keycloak.png)

---

## ⚙️ Technology Stack

### Backend
- Java 17  
- Spring Boot  
- Spring Web (REST) & WebFlux  
- Spring Security (OAuth2 + JWT)  
- Keycloak  
- Spring Data JPA (Hibernate)  
- Flyway  
- Spring Cloud (Config Server, Eureka, Gateway)  
- Apache Kafka  
- MapStruct  
- Lombok  
- SpringDoc OpenAPI  
- Spring Boot Actuator  

### Frontend
- Angular 20  
- Tailwind CSS  
- RxJS  
- Chart.js  
- Keycloak Angular  
- OpenAPI Generator  

### Infrastructure & DevOps
- Docker & Docker Compose  
- Maven  
- PostgreSQL  
- H2 (dev profile)  

---

## 🚀 Getting Started

### Prerequisites

- Java 17+  
- Node.js 20.19+ or 22.12+
- Docker & Docker Compose  

---

### Run the full stack with Docker Compose

```bash
git clone https://github.com/gruchh/AutomationCompanyManagement.git
cd AutomationCompanyManagement
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`. Edit `.env` and set `SPRING_PROFILES_ACTIVE=prod` for the full Docker Compose stack. Replace the example credentials before exposing the application outside your machine.

For Keycloak user search, create a confidential client in the application realm with service accounts enabled. Grant its service account the `query-users` and `view-users` roles from `realm-management`, then set the client ID and generated secret in `KEYCLOAK_SERVICE_CLIENT_ID` and `KEYCLOAK_SERVICE_CLIENT_SECRET` in `.env`. Do not reuse the Keycloak bootstrap administrator credentials.

```bash
docker compose up --build -d
docker compose ps
```

Open the frontend at `http://localhost:4200` (or the value of `FRONTEND_PORT`). The frontend sends API requests through the gateway at `http://localhost:8080`.

| Component | URL |
| --- | --- |
| API Gateway | `http://localhost:8080` |
| Eureka | `http://localhost:8761` |
| Config Server | `http://localhost:8888` |
| Keycloak | `http://localhost:8180` |
| Employee Service | `http://localhost:8081` |
| Project Service | `http://localhost:8082` |
| Notification Service | `http://localhost:8084` |

View logs with `docker compose logs -f api-gateway project-service`. Stop the stack with `docker compose down`; this keeps the named database volumes.

### Local development with Dockerized infrastructure

Use this mode when running Spring services and Angular from your IDE or terminal. The infrastructure Compose file does not start the API Gateway, so start it locally alongside the business services; it listens on port `8080` and routes to services registered in Eureka.

```bash
docker compose -f docker-compose.infra.yml up -d
```

Run the Spring services with the `dev` profile and start Angular in another terminal:

```bash
cd frontend
npm ci
npm start
```

The local development configuration uses Eureka on `8761`, Config Server on `8888`, Keycloak on `8180`, and the API Gateway on `8080`. Employee Service listens on `8083` and Project Service on `8085`. Make sure the API Gateway and Project Service are both registered in Eureka before using project endpoints from the frontend.

### Checks

Run the backend and frontend checks locally:

```bash
bash ./mvnw --batch-mode verify
cd frontend
npm ci
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
```

On Windows, use `.\mvnw.cmd --batch-mode verify` for the Maven command.
