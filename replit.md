# Drop Your Case.pk - Legal Services Marketplace Platform

## Overview

Drop Your Case.pk is a comprehensive legal services marketplace platform that connects clients with qualified attorneys across various practice areas. The platform serves two primary user types: clients seeking legal representation and lawyers offering their services. Built with a modern tech stack, it features lawyer discovery, case management, messaging, and payment processing capabilities.

The application follows a monorepo structure with a React TypeScript frontend and Express backend, utilizing Supabase for authentication and database management, with plans for PostgreSQL integration via Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Language**: React 18 with TypeScript, using Vite as the build tool and development server

**UI Component System**: shadcn/ui components built on Radix UI primitives, providing an accessible and customizable component library with dark mode support

**Styling Approach**: Tailwind CSS with a custom design system based on professional legal services aesthetics
- Primary color: Green (#006600) representing trust and professionalism
- Support for both light and dark modes
- HSL-based color system for consistent theming
- Material Design influences for familiar patterns

**State Management**: 
- React Query (TanStack Query) for server state management with built-in caching
- React Context API for authentication and user session management
- Local state with React hooks for component-level state

**Routing**: React Router v6 for client-side routing with protected routes for authenticated areas

**Form Handling**: React Hook Form with Zod schema validation for type-safe form management

**Internationalization**: i18next for multi-language support (English and Urdu), with RTL support for Urdu

**Key Architectural Decisions**:
- Component-based architecture with clear separation of concerns
- Custom hooks for reusable business logic (search, authentication, subscriptions)
- Service layer pattern for API interactions
- Security-first approach with input validation and sanitization

### Backend Architecture

**Server Framework**: Express.js with TypeScript running on Node.js

**API Design**: RESTful API with routes prefixed under `/api`

**Development Setup**: 
- Vite integration for HMR in development mode
- TSX for TypeScript execution
- Production build using esbuild for optimal bundle size

**Storage Interface Pattern**: Abstracted storage layer (`IStorage`) allowing for multiple implementations
- Initial implementation uses in-memory storage (`MemStorage`)
- Designed for easy migration to database-backed storage
- Supports CRUD operations for core entities (users, cases, conversations)

**Middleware Stack**:
- JSON body parsing
- URL-encoded form parsing
- Request logging with duration tracking
- Error handling middleware

**Key Architectural Decisions**:
- Storage abstraction enables testing and database migration flexibility
- Separation of route registration from server setup
- Centralized error handling
- Development/production environment detection

### Database & ORM

**ORM**: Drizzle ORM configured for PostgreSQL dialect

**Schema Design**:
- Users table with UUID primary keys
- Username/password authentication fields
- Extensible schema structure using `drizzle-zod` for validation

**Migration Strategy**: 
- Drizzle Kit for schema migrations
- Migration files stored in `/migrations` directory
- Push-based deployment with `db:push` command

**Connection**: 
- Neon Database serverless PostgreSQL (via `@neondatabase/serverless`)
- Connection pooling support
- Environment-based configuration

**Key Architectural Decisions**:
- PostgreSQL chosen for ACID compliance and complex query support
- UUID-based primary keys for distributed system compatibility
- Zod integration for runtime type validation
- Schema-first approach with TypeScript types inferred from schema

### Authentication & Authorization

**Authentication Provider**: Supabase Auth with multiple strategies:
- Email/password authentication
- OAuth providers (Google, Facebook, etc.)
- Magic link support

**Session Management**:
- JWT-based sessions via Supabase
- Client-side session persistence
- Real-time session monitoring with `onAuthStateChange`

**User Roles**: Multi-role system supporting:
- Clients (seekers of legal services)
- Lawyers (service providers)
- Admin capabilities (implied from dashboard structure)

**Authorization Pattern**:
- Role-based access control (RBAC)
- Protected routes using React Router guards
- User type detection via auth context
- Profile-based permissions

**Security Features**:
- Input validation on all forms
- XSS protection via DOMPurify
- CSRF protection headers
- Content Security Policy headers
- Rate limiting for search and usage tracking

**Key Architectural Decisions**:
- Supabase chosen for comprehensive auth features and real-time capabilities
- Centralized auth context for consistent access control
- Freemium model with usage tracking for anonymous and authenticated users
- Security provider wrapper for enhanced protection

## External Dependencies

### Core Services

**Supabase** (`@supabase/supabase-js`)
- **Purpose**: Backend-as-a-Service providing authentication, real-time database, and storage
- **Integration**: Client SDK for auth, database queries, and real-time subscriptions
- **Tables**: lawyers, cases, conversations, messages, notifications, blog_posts, practice_areas, user_profiles
- **Real-time Features**: Live updates for messages and notifications

**Stripe** (`@stripe/stripe-js`, `@stripe/react-stripe-js`)
- **Purpose**: Payment processing for legal service fees
- **Integration**: React components for embedded payment forms
- **Features**: Subscription management, one-time payments, secure checkout

### Map Services

**Leaflet** (`react-leaflet`, `leaflet`)
- **Purpose**: Interactive maps for displaying lawyer office locations
- **Integration**: React wrapper components for declarative map rendering
- **Features**: Custom markers, popups, tile layers

**Mapbox GL** (`mapbox-gl`)
- **Purpose**: Alternative mapping solution with enhanced visual features
- **Integration**: Direct API integration with access token authentication
- **Features**: Vector maps, custom styling, navigation controls

**Geocoding Service** (Custom implementation)
- **Purpose**: Convert addresses to coordinates for map display
- **Integration**: Service layer with fallback handling
- **Error Handling**: Graceful degradation when geocoding fails

### UI & Design

**Radix UI** (Multiple packages: `@radix-ui/react-*`)
- **Purpose**: Unstyled, accessible component primitives
- **Components**: Dialog, Dropdown, Select, Toast, Tooltip, Accordion, etc.
- **Rationale**: Ensures WCAG compliance and keyboard navigation

**Tailwind CSS**
- **Purpose**: Utility-first CSS framework
- **Configuration**: Custom theme with brand colors and design tokens
- **Plugins**: Forms, typography (prose), aspect-ratio

**shadcn/ui** (Configuration-based)
- **Purpose**: Pre-built components combining Radix UI + Tailwind
- **Setup**: Component registry with customizable variants
- **Rationale**: Accelerates development while maintaining design consistency

### Data Management

**TanStack Query** (`@tanstack/react-query`)
- **Purpose**: Server state management with caching and invalidation
- **Configuration**: Custom query client with optimized defaults
- **Features**: Automatic refetching, background updates, optimistic updates

**Drizzle ORM** (`drizzle-orm`, `drizzle-kit`)
- **Purpose**: Type-safe database queries and migrations
- **Database**: PostgreSQL via Neon serverless
- **Rationale**: Better TypeScript integration than traditional ORMs

### Third-Party Integrations

**Google AdSense**
- **Purpose**: Display advertising for revenue generation
- **Integration**: Script injection via index.html
- **Components**: Banner ads, sidebar ads, in-content ads
- **Policies**: Cookie consent, advertising disclosure

**i18next** (`i18next`, `react-i18next`)
- **Purpose**: Internationalization framework
- **Languages**: English (en), Urdu (ur)
- **Features**: RTL support, dynamic language switching, localStorage persistence

**DOMPurify** (`@types/dompurify`)
- **Purpose**: XSS protection via HTML sanitization
- **Integration**: Security provider wrapper
- **Use Cases**: User-generated content, rich text rendering

### Development Tools

**TypeScript**
- **Version**: Latest stable
- **Configuration**: Strict mode enabled, path aliases configured
- **Module System**: ESNext with bundler resolution

**Vite**
- **Purpose**: Build tool and development server
- **Features**: Fast HMR, optimized production builds
- **Plugins**: React plugin for JSX transformation

**esbuild**
- **Purpose**: Production backend bundling
- **Target**: Node.js platform with ESM output
- **Rationale**: Significantly faster than webpack

### Security & Monitoring

**Content Security Policy**
- **Implementation**: Meta tags in HTML
- **Allowed Sources**: Self, Google AdSense, advertising networks
- **Restrictions**: Inline scripts limited to trusted sources

**Security Headers**
- X-Content-Type-Options: nosniff
- X-Frame-Options: SAMEORIGIN
- X-XSS-Protection: enabled
- Referrer-Policy: strict-origin-when-cross-origin

**Rate Limiting**
- **Implementation**: Custom service layer
- **Limits**: Search queries, lawyer profile views
- **Storage**: LocalStorage for anonymous users, database for authenticated

**Usage Tracking**
- **Purpose**: Freemium model enforcement
- **Limits**: 
  - Anonymous: 10 lawyer views, 5 searches per month
  - Authenticated: 50 lawyer views, 20 searches per month
- **Services**: `anonymousUsageService`, `authenticatedUsageService`

### SEO & Analytics

**React Helmet Async**
- **Purpose**: Dynamic meta tag management
- **Features**: Title, description, Open Graph, Twitter Cards
- **Integration**: Per-page SEO component

**Structured Data** (Planned)
- **Format**: JSON-LD for lawyer profiles
- **Schema**: Legal service, local business
- **Purpose**: Enhanced search engine visibility

**Sitemap Generation**
- **Implementation**: Static routes + dynamic lawyer profiles
- **Update Frequency**: Automated regeneration
- **Purpose**: Search engine crawling optimization

## Recent Changes (October 2025)

### Appointment System Enhancements (Latest)
- Enhanced CreateAppointmentDialog to show clients with active cases (open and in_progress status)
- Added logic to include default case even if not active when opening from case detail page
- Added client email display in dropdown for easier identification: "First Last (email@example.com)"
- Added context-aware appointment creation from case detail pages
- Implemented defaultClientId and defaultCaseId props for dialog pre-population
- Added "Create Appointment" button on CaseDetailPage that pre-fills client and case information
- Fixed form state management to properly reset all fields on dialog open/close while preserving defaults
- Added loading states and helpful empty state messages for both client and case dropdowns
- Improved UX by preventing stale form values when reopening the dialog

### Appointment System Implementation
- Created lawyer appointment creation feature with CreateAppointmentDialog component
- Integrated Resend email service for sending appointment confirmation emails to clients
- Added secure authenticated API endpoints at `/api/appointments/send-confirmation` and `/api/messages/notify-client`
- Implemented /appointments route for viewing all appointments (clients and lawyers)
- Added "Create Appointment" button to lawyer dashboard
- Secured email endpoints with Supabase JWT authentication and lawyer ownership verification
- Replaced page reload with React Query cache invalidation for better UX

### Previous Changes
- Successfully applied lawyer verification migration to production
- Fixed critical UUID-based name_label implementation to prevent lawyer profile collisions
- Enhanced ContactLawyerDialog with improved success handling