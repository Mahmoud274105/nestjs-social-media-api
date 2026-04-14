# Social Media API

A robust, production-ready RESTful API for a Social Media platform built with [NestJS](https://nestjs.com/).

## Features

- **Auth & Security:** JWT-based authentication, Role-Based Access Control (Admin/User), and token revocation/blacklisting.
- **Posts & Feed System:** CRUD operations for posts with Public/Private visibility settings.
- **Pagination:** High-performance **Cursor-based Pagination** designed for infinite scrolling feeds.
- **Voting System:** UpVote/DownVote logic utilizing **Atomic Database Updates** to prevent race conditions.
- **Advanced Logging:** Integrated Winston logger with Daily Rotate Files and custom HTTP request monitoring.
- **API Documentation:** Interactive Swagger UI protected by Basic Authentication.

## Tech Stack

- **Framework:** NestJS (Node.js / TypeScript)
- **Database:** PostgreSQL with TypeORM
- **Caching:** Cache-manager (In-memory)
- **Validation:** class-validator & class-transformer
- **Documentation:** Swagger (OpenAPI)

## Getting Started

### Installation

```bash
$ npm install
```

### Running the App

# development

```bash
$ npm run start:dev
```

# production mode

```bash
$ npm run start:prod
```

### API Documentation

Once the application is running, navigate to /api/docs to explore the Swagger documentation.
