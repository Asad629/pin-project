# Pin Internal Tools

Internal tenant management portal for Pin Point platform administration.

## Overview

This is a Next.js application used for managing tenants across different environments (DEV, STG, PROD). It provides a simple interface to view, create, and update tenant configurations.

**Important**: This tool is intended for internal use only and should only be run locally.

## Features

- Environment switching (DEV/STG/PROD)
- Tenant (Organization) management
  - View all tenants
  - Create new tenants
  - Update tenant configurations
- API key protected endpoints

## Getting Started

### Installation

```bash
yarn install
```

### Environment Setup

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL_DEV=http://localhost:3001/api/v1
NEXT_PUBLIC_API_URL_STG=https://stg.api.pin.works/api/v1
NEXT_PUBLIC_API_URL_PROD=https://api.pin.works/api/v1
NEXT_PUBLIC_API_KEY=your-api-key-here
```

The API key must match the `PLATFORM_API_KEY` configured in the server environment.

### Running

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000)

## Security

- Protected by API key authentication
- Only accessible via localhost
- Admin routes require valid `x-api-key` header
