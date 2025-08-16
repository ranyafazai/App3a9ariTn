# 3a9ariapp Backend

A comprehensive real estate platform backend built with Node.js, Express, TypeScript, and Prisma, supporting all features from Iterations 1, 2, and 3.

## Features

### Core Features (Iteration 1)
- **User Management**: Support for buyers, sellers, renters, landlords, agents, and admins
- **Property Management**: Full CRUD operations for real estate properties
- **Agency Management**: Real estate agency support with agent assignments
- **Property Inquiries**: Buyer inquiries and seller responses
- **Property Viewings**: Scheduling and management of property viewings
- **Admin Panel**: Comprehensive admin controls and monitoring

### Communication Features (Iteration 2)
- **Messaging System**: Communication between users
- **Payment System**: Payment tracking and management
- **User Reviews**: User ratings and reviews system
- **Property Favorites**: User favorite management

### Advanced Features (Iteration 3)
- **Notification System**: Real-time notifications for all user types
- **User Preferences**: Personalized settings and property preferences
- **Saved Searches**: User-defined search filters with notifications
- **Favorite Lists**: Organized property collections
- **Lead Management**: Comprehensive lead tracking for agencies
- **Analytics & Reporting**: Performance metrics for agencies and platform
- **Dispute Resolution**: User issue handling and admin resolution
- **Platform Monitoring**: Health checks and performance tracking

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   Create a `.env` file in the root directory with the following variables:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/3a9ariapp?schema=public"
   PORT=5000
   NODE_ENV=development
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   ```

3. **Database Setup**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   
   # Open Prisma Studio (optional)
   npm run db:studio
   ```

4. **Development**
   ```bash
   # Start development server
   npm run dev
   
   # Build for production
   npm run build
   
   # Start production server
   npm start
   ```

## API Endpoints

### Health Check
- `GET /` - Server health status
- `GET /health` - Database connection status

### Users
- `GET /users` - Get all users
- `POST /users` - Create new user

### User Preferences
- `GET /users/:id/preferences` - Get user preferences
- `POST /users/:id/preferences` - Create/update user preferences

### Saved Searches
- `GET /users/:id/saved-searches` - Get user's saved searches
- `POST /users/:id/saved-searches` - Save new search

### Favorite Lists
- `GET /users/:id/favorite-lists` - Get user's favorite lists
- `POST /users/:id/favorite-lists` - Create new favorite list

### Notifications
- `GET /users/:id/notifications` - Get user notifications
- `PATCH /notifications/:id/read` - Mark notification as read

### Disputes
- `GET /users/:id/disputes` - Get user disputes
- `POST /users/:id/disputes` - Create new dispute

### Properties
- `GET /properties` - Get properties with filtering
- `POST /properties` - Create new property

### Agencies
- `GET /agencies` - Get all agencies
- `GET /agencies/:id/analytics` - Get agency analytics
- `GET /agencies/:id/leads` - Get agency leads
- `POST /agencies/:id/leads` - Create new lead

### Admin
- `GET /admin/analytics` - Get platform analytics
- `GET /admin/disputes` - Get all disputes
- `PATCH /admin/disputes/:id` - Update dispute status

## Database Schema

The application uses a comprehensive database schema with the following main entities:

### Core Entities
- **User**: All system users with role-based access
- **Agency**: Real estate agencies
- **Property**: Real estate properties with full details
- **PropertyPhoto**: Property images and media

### Communication & Interaction
- **PropertyInquiry**: Buyer inquiries
- **PropertyViewing**: Scheduled property viewings
- **Message**: User-to-user communication
- **UserReview**: User ratings and reviews

### User Experience Features
- **UserPreferences**: User settings and preferences
- **SavedSearch**: User-defined search filters
- **FavoriteList**: Organized property collections
- **Favorite**: Individual property favorites

### Business Intelligence
- **Notification**: System notifications
- **Dispute**: User issue management
- **AgencyAnalytics**: Agency performance metrics
- **Lead**: Lead management for agencies
- **PlatformAnalytics**: Platform-wide statistics

### Administrative
- **AdminAction**: Admin activity logging
- **Payment**: Payment tracking

## Development

### Project Structure
```
backend/
├── config/          # Configuration files
├── controllers/     # Route controllers
├── routes/          # API routes
├── prisma/          # Database schema and migrations
├── server.ts        # Main server file
├── tsconfig.json    # TypeScript configuration
└── package.json     # Dependencies and scripts
```

### Available Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:studio` - Open Prisma Studio

## Database Relationships

### User Relationships
- **Users** can belong to **Agencies** (if they are agents)
- **Users** can own multiple **Properties**
- **Users** can have **UserPreferences**
- **Users** can save **SavedSearches**
- **Users** can create **FavoriteLists**
- **Users** can receive **Notifications**
- **Users** can file **Disputes**

### Property Relationships
- **Properties** can be managed by **Agencies**
- **Properties** can have assigned **Agents**
- **Properties** can be favorited by **Users**
- **Properties** can receive **Inquiries** and **Viewings**
- **Properties** can have multiple **Photos**

### Agency Relationships
- **Agencies** can have multiple **Users** (agents)
- **Agencies** can manage multiple **Properties**
- **Agencies** can track **Leads**
- **Agencies** have **Analytics**

### Administrative Relationships
- **Admins** can perform **AdminActions** on any entity
- **Admins** can resolve **Disputes**
- **Admins** can view **PlatformAnalytics**

## Notification System

The platform includes a comprehensive notification system:

### Notification Types
- **PROPERTY_INQUIRY**: When someone inquires about a property
- **PROPERTY_VIEWING**: When a viewing is scheduled
- **NEW_MATCHING_PROPERTY**: When new properties match saved searches
- **LEAD_NOTIFICATION**: New lead notifications for agencies
- **PLATFORM_ALERT**: System-wide alerts
- **USER_DISPUTE**: Dispute-related notifications
- **PROPERTY_APPROVAL**: Property approval status changes
- **PAYMENT_CONFIRMATION**: Payment confirmations

### Notification Features
- Real-time delivery
- Read/unread status tracking
- User preference controls
- Multiple delivery channels (email, push, SMS)

## Analytics & Reporting

### Agency Analytics
- Property performance metrics
- Lead conversion rates
- Revenue tracking
- Response time monitoring

### Platform Analytics
- User growth metrics
- Property listing statistics
- Transaction volumes
- Platform health monitoring

## Security Notes

- Passwords should be hashed in production (currently stored as plain text for development)
- Implement proper authentication middleware
- Add rate limiting for API endpoints
- Validate all input data
- Use HTTPS in production
- Implement role-based access control (RBAC)

## Performance Considerations

- Use database indexing for frequently queried fields
- Implement caching for analytics data
- Use pagination for large result sets
- Optimize database queries with Prisma
- Monitor database connection pooling

## Contributing

1. Follow the existing code style
2. Add proper error handling
3. Include TypeScript types for all functions
4. Test your changes thoroughly
5. Update documentation as needed
6. Follow the established API patterns

## Future Enhancements

- Real-time notifications using WebSockets
- Advanced search algorithms
- Machine learning for property recommendations
- Mobile app API endpoints
- Third-party integrations (payment gateways, MLS systems)
- Advanced reporting and data visualization
