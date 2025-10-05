# P2P Marketplace Application

## Overview

A peer-to-peer marketplace web application for buying and selling items locally. The platform enables users to browse listings, create their own listings with images, and communicate with sellers through real-time chat. Built with a modern React frontend and Express backend, featuring Apple-inspired design principles for a clean, intuitive user experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server
- Client-side routing using Wouter (lightweight alternative to React Router)
- TanStack Query (React Query) for server state management and caching

**Design System**
- Tailwind CSS for utility-first styling with custom design tokens
- shadcn/ui component library (Radix UI primitives with custom styling)
- Apple Human Interface Guidelines as the design philosophy
- Support for light/dark mode theming
- Custom color palette focused on clarity and minimal chrome

**State Management Approach**
- Server state: TanStack Query with optimistic updates
- Local state: React hooks (useState, useEffect)
- Form state: React Hook Form with Zod validation
- Persistent state: localStorage for user display names

**Key UI Patterns**
- Card-based layout for listing displays
- Real-time chat interface with WebSocket integration
- Image upload with drag-and-drop and camera support
- Category filtering with horizontal scroll navigation
- Responsive design with mobile-first approach

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for the REST API
- Custom middleware for request logging and error handling
- WebSocket server for real-time messaging (ws library)

**Data Layer Strategy**
- Drizzle ORM configured for PostgreSQL (@neondatabase/serverless)
- Schema-first approach with type generation
- In-memory storage implementation (MemStorage class) for development/testing
- Storage interface (IStorage) enabling easy swapping between implementations

**Database Schema**
- `listings` table: product information, seller details, metadata
- `messages` table: chat messages linked to listings
- UUID primary keys generated via PostgreSQL
- Timestamp tracking for created_at fields

**API Design**
- RESTful endpoints for CRUD operations on listings
- Separate WebSocket endpoint for real-time chat
- Zod schema validation for request payloads
- Consistent error handling with status codes

**Session Management**
- Session support configured (connect-pg-simple for PostgreSQL sessions)
- Cookie-based authentication ready for implementation

### External Dependencies

**Database & Hosting**
- PostgreSQL database (configured for Neon serverless)
- Environment variable: `DATABASE_URL` required for database connection

**Third-Party UI Components**
- Radix UI primitives for accessible components (dialogs, dropdowns, popovers, etc.)
- Lucide React for icon system
- date-fns for date formatting utilities

**Image Handling**
- Base64 encoding for image uploads (client-side)
- No external image hosting service currently integrated
- Uses Unsplash URLs for seed/demo data

**Development Tools**
- Replit-specific plugins for development (@replit/vite-plugin-runtime-error-modal, @replit/vite-plugin-cartographer)
- ESBuild for production bundling

**Real-time Communication**
- WebSocket protocol for live chat functionality
- No external service dependencies (self-hosted WebSocket server)