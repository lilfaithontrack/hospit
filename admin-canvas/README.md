# Medical Hospital Management System

A comprehensive hospital management admin panel built with React, TypeScript, and Tailwind CSS.

**Developed by MichuTech**

## Features

- Patient Management
- Doctor & Staff Management
- OPD/IPD Management
- ICU Tracking
- Surgery Scheduling
- Lab Tests & Radiology
- Blood Bank Management
- Pharmacy Management
- Billing System
- Room/Bed Management

## Getting Started

### Prerequisites

- Node.js & npm installed

### Installation

```sh
npm install
```

### Development

```sh
npm run dev
```

### Production Build

```sh
npm run build
```

## Technology Stack

- React 18
- TypeScript
- Tailwind CSS
- Shadcn/ui Components
- React Query
- Axios

## API Configuration

Update the API URL in `src/services/api.ts`:

```typescript
const IS_PRODUCTION = true; // Set to true for production
const API_URL = IS_PRODUCTION 
    ? 'https://api.michutech.net/api' 
    : 'http://localhost:5000/api';
```
