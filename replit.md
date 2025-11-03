# Overview

This is a full-stack e-commerce application for "IndoSaga Furniture" - a premium teak wood furniture store. The application features a React frontend with a modern UI built using shadcn/ui components, and an Express.js backend with JSON file-based storage. The application includes core e-commerce functionality like product catalog, shopping cart, wishlist, user authentication, and order management.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state management
- **UI Framework**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Design System**: Custom color palette with warm, furniture-themed colors (browns, beiges, neutrals)
- **Component Structure**: Modular components with separation between UI components, pages, and business logic

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Data Storage**: MySQL database with external server support (production-ready for cPanel deployment)
- **Database Layer**: Custom MySQL storage implementation with camelCase mapping for frontend compatibility
- **Session Management**: In-memory session storage
- **API Design**: RESTful API endpoints with proper error handling and validation
- **Development Setup**: Hot reload with Vite integration for full-stack development
- **Database Initialization**: Blocking initialization ensures database is ready before accepting requests

## Data Structure
- **Users**: Authentication and profile management
- **Products**: Furniture catalog with categories, pricing, and inventory
- **Categories**: Product categorization system
- **Cart Items**: Shopping cart functionality with user sessions
- **Wishlist Items**: User wishlist management
- **Orders & Order Items**: Order processing and history
- **Contact Inquiries**: Customer support and inquiries

## Authentication & Authorization
- **Auth0 Integration**: Client-side Auth0 authentication with server session sync
- **User Management**: User registration, login, and profile management through Auth0
- **Protected Routes**: Client-side route protection based on authentication status
- **Session Storage**: Server-side session management for authenticated users

## Key Features
- **Product Catalog**: Browse products with search, filtering, and categorization
- **Shopping Cart**: Add/remove items, quantity management, and checkout
- **Wishlist**: Save favorite items for later
- **Flash Deals**: Special ₹1 deals with countdown timers
- **Responsive Design**: Mobile-first design with responsive navigation
- **Real-time Updates**: Optimistic updates and cache invalidation with React Query

# External Dependencies

## Core Technologies
- **express**: Web application framework
- **zod**: Schema validation and type safety

## Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React router
- **@radix-ui/***: Accessible UI primitives for components
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **date-fns**: Date manipulation utilities

## Backend Libraries
- **express-session**: Session management middleware
- **zod**: Schema validation and type checking
- **@auth0/auth0-react**: Authentication with Auth0
- **mysql2**: MySQL database client with promise support

## Development Tools
- **vite**: Build tool and development server
- **typescript**: Type safety across the application
- **@replit/vite-plugin-***: Replit-specific development tools
- **esbuild**: Fast JavaScript bundler for production builds

## UI Components
The application uses a comprehensive set of shadcn/ui components including forms, dialogs, navigation, data display, and feedback components, all built on top of Radix UI primitives for accessibility.

# Recent Changes (November 3, 2025)

## MySQL Database Migration
- **Migrated from JSON file storage to MySQL database** for production deployment
- **External MySQL support**: Application connects to external MySQL server (82.25.105.94:3306)
- **Database schema**: Created comprehensive MySQL schema with proper data types and relationships
- **Data mapping layer**: Implemented mapper functions to convert MySQL snake_case to camelCase for frontend
- **Type safety**: All numeric fields (prices) properly converted from DECIMAL to numbers
- **Joined queries optimization**: Cart, wishlist, and order queries properly aliased to prevent ID conflicts
- **Database initialization**: Blocking initialization with automatic table creation and data seeding
- **Production-ready**: TypeScript compilation passes, all APIs tested and working

## MySQL Storage Files
- `server/mysql-db.ts`: MySQL connection pool and query wrapper
- `server/mysql-init.ts`: Database initialization and table creation
- `server/mysql-seed.ts`: Data seeding with sample products and categories
- `server/mysql-storage.ts`: Complete storage implementation with all CRUD operations
- `server/mysql-mapper.ts`: Data mapping functions for snake_case to camelCase conversion

## Environment Variables Required
```bash
DB_HOST=82.25.105.94
DB_PORT=3306
DB_USER=cybaemtechnet_indosagaFurniture
DB_PASSWORD=[your_password]
DB_NAME=cybaemtechnet_indosagaFurniture
```

## Deployment Notes
- Application is ready for cPanel deployment with external MySQL database
- Database initialization runs automatically on first startup
- All API endpoints tested and verified working with MySQL backend
- Frontend receives properly formatted data (camelCase, numeric prices)