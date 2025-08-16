# 🌱 **Database Seed Data Documentation**

This document explains the comprehensive seed data created for your real estate platform, mapping directly to the UI screens you provided.

## 📊 **Seed Data Overview**

The seed file creates realistic data for all major features shown in your UI screens:

- **Users**: Admin, Agency Manager, Agent, Assistant, Buyer, Seller
- **Agencies**: Real estate agencies with team management
- **Properties**: Various property types with photos and details
- **Notifications**: Real-time alerts and messages
- **Analytics**: Performance metrics and tracking
- **User Preferences**: Saved searches and favorites

## 👥 **User Types & Roles**

### **1. Admin User**
```typescript
{
  email: 'admin@3a9ariapp.com',
  roles: ['ADMIN', 'SUPER_ADMIN'],
  isVerified: true,
  isActive: true
}
```
- **Purpose**: Platform administration and verification
- **UI Mapping**: Estate Admin screens (1 and 2)

### **2. Agency Manager (Sarah Johnson)**
```typescript
{
  email: 'sarah.johnson@realestate.com',
  roles: ['MANAGER', 'SELLER'],
  phone: '+1 (555) 123-4567',
  avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
}
```
- **Purpose**: Full agency management capabilities
- **UI Mapping**: Prop Agent screens (1 and 2), Agency management

### **3. Real Estate Agent (John Smith)**
```typescript
{
  email: 'john.smith@realestate.com',
  roles: ['AGENT', 'SELLER'],
  phone: '+1 (555) 234-5678'
}
```
- **Purpose**: Property management and client communication
- **UI Mapping**: Property management, client interactions

### **4. Agency Assistant (Mike Davis)**
```typescript
{
  email: 'mike.davis@realestate.com',
  roles: ['ASSISTANT'],
  phone: '+1 (555) 345-6789'
}
```
- **Purpose**: Support tasks, document uploads
- **UI Mapping**: Support functions, document management

### **5. Buyer/Renter (Emma Wilson)**
```typescript
{
  email: 'emma.wilson@email.com',
  roles: ['BUYER'],
  phone: '+1 (555) 456-7890',
  dateOfBirth: '1988-04-12'
}
```
- **Purpose**: Property browsing, inquiries, favorites
- **UI Mapping**: Property Search, Property Hub, Favorites

### **6. Seller/Property Owner (David Brown)**
```typescript
{
  email: 'david.brown@email.com',
  roles: ['SELLER'],
  phone: '+1 (555) 567-8901'
}
```
- **Purpose**: Property ownership and management
- **UI Mapping**: Your Properties screens (1 and 2)

## 🏢 **Agencies**

### **Premium Real Estate Group**
- **Location**: New York
- **Specialization**: Luxury properties
- **Team**: Manager, Agent, Assistant
- **UI Mapping**: Agency management, team overview

### **Seattle Property Solutions**
- **Location**: Seattle
- **Specialization**: Local real estate
- **Status**: Verified and active

## 🏠 **Properties**

### **1. Modern Downtown Apartment**
```typescript
{
  title: 'Modern Downtown Apartment',
  type: 'APARTMENT',
  transactionType: 'RENT',
  rentAmount: 2850,
  bedrooms: 2,
  bathrooms: 2,
  totalArea: 120,
  amenities: ['Pool', 'Gym', 'WiFi', 'Security', 'Pet Friendly', 'Balcony'],
  status: 'ACTIVE',
  location: 'Seattle, WA'
}
```
- **UI Mapping**: Property Details (1 and 2), Property Search
- **Features**: Modern amenities, city views, pet-friendly

### **2. Cozy Family Home**
```typescript
{
  title: 'Cozy Family Home',
  type: 'HOUSE',
  transactionType: 'SALE',
  price: 650000,
  bedrooms: 3,
  bathrooms: 2,
  totalArea: 180,
  amenities: ['Garden', 'Parking', 'Basement', 'Fireplace'],
  location: 'Brooklyn, NY'
}
```
- **UI Mapping**: Property Hub, Property Search
- **Features**: Family-friendly, garden, parking

### **3. Luxury Penthouse**
```typescript
{
  title: 'Luxury Penthouse',
  type: 'APARTMENT',
  transactionType: 'SALE',
  price: 1200000,
  bedrooms: 2,
  bathrooms: 2,
  totalArea: 140,
  amenities: ['Private Terrace', 'Concierge', 'Gym', 'Pool', 'Spa', 'Security'],
  location: 'Manhattan, NY'
}
```
- **UI Mapping**: High-end property showcase
- **Features**: Premium amenities, panoramic views

### **4. Modern Studio Loft**
```typescript
{
  title: 'Modern Studio Loft',
  type: 'STUDIO',
  transactionType: 'RENT',
  rentAmount: 1950,
  totalArea: 65,
  amenities: ['Exposed Brick', 'High Ceilings', 'Large Windows', 'Hardwood Floors'],
  location: 'Seattle, WA'
}
```
- **UI Mapping**: Studio property examples
- **Features**: Urban style, exposed brick

### **5. Waterfront Luxury Condo**
```typescript
{
  title: 'Waterfront Luxury Condo',
  type: 'CONDO',
  transactionType: 'RENT',
  rentAmount: 4500,
  bedrooms: 2,
  bathrooms: 2,
  totalArea: 140,
  amenities: ['Waterfront View', 'Boat Dock', 'Gym', 'Pool', 'Concierge', 'Security'],
  location: 'Seattle, WA'
}
```
- **UI Mapping**: Waterfront property showcase
- **Features**: Waterfront access, luxury amenities

## 📸 **Property Photos**

Each property includes multiple high-quality photos:
- **Primary Photos**: Main showcase images
- **Category Photos**: Interior, exterior, amenities
- **High Resolution**: 800x600 optimized for web
- **Real Estate Focus**: Professional property photography

## 🔔 **Notifications**

### **Notification Types Created:**
1. **Property Inspection Required** - System alert for maintenance
2. **New Message** - Inquiry from potential buyer
3. **Lease Approval** - Rental agreement confirmation
4. **Property Showing Reminder** - Scheduled viewing notification
5. **Rent Payment Received** - Payment confirmation

### **UI Mapping:**
- **Notifications Screen**: All notification types
- **Real-time Updates**: Property alerts and messages
- **User Engagement**: Interactive notification system

## 📝 **Inquiries & Requests**

### **Property Inquiries:**
- **Viewing Requests**: Schedule property tours
- **Information Requests**: Property details and policies
- **Status Tracking**: Open, pending, resolved

### **Property Requests:**
- **Visit Scheduling**: Preferred dates and times
- **Budget Information**: Buyer financial capacity
- **Timeline Planning**: Purchase/rental urgency

## 📊 **Analytics Data**

### **Property Analytics:**
- **View Metrics**: Total views, unique views, view duration
- **Engagement Data**: Favorites, requests, inquiries
- **Performance Tracking**: Weekly, monthly, yearly trends

### **Agency Performance:**
- **Sales Metrics**: Total sales, revenue, top agents
- **Time-based Data**: Monthly and yearly performance
- **Team Analytics**: Individual agent performance

## ⚙️ **User Preferences**

### **Saved Searches:**
1. **"2 bed apartments in Manhattan"**
   - Property type: Apartments
   - Transaction: Rent
   - Price range: $2,000 - $4,000
   - Location: Manhattan, Brooklyn

2. **"Houses under $500k in Queens"**
   - Property type: Houses
   - Transaction: Sale
   - Max price: $500,000
   - Location: Queens

### **Favorite Lists:**
- **"Dream Homes"**: Personal property collection
- **Private Lists**: User-specific organization
- **Priority Ratings**: 1-5 star favorites

## 🚀 **How to Run the Seed**

### **1. Install Dependencies**
```bash
cd backend
npm install
```

### **2. Set Up Database**
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push
```

### **3. Run Seed**
```bash
# Run the seed file
npm run db:seed
```

### **4. Verify Data**
```bash
# Open Prisma Studio to view data
npm run db:studio
```

## 🎯 **UI Screen Mapping**

### **Property Features:**
- **Add Property (1 and 2)**: Property creation forms
- **Property Details (1 and 2)**: Individual property views
- **Property Hub (1 and 2)**: Property showcase and search
- **Property Search (1 and 2)**: Advanced search functionality
- **Your Properties (1 and 2)**: Property management dashboard

### **User Management:**
- **Profile and Edit Profile (a to h)**: User profile management
- **Settings (1, 2, and 3)**: User preferences and security
- **Notifications**: Real-time alerts and messages

### **Admin Features:**
- **Estate Admin (1 and 2)**: Platform administration
- **Prop Agent (1 and 2)**: Agency management
- **Analytics (1 and 2)**: Performance tracking

## 🔧 **Customization Options**

### **Add More Properties:**
```typescript
// Add to createProperties function
prisma.property.create({
  data: {
    title: 'Your Property Title',
    type: 'HOUSE', // or APARTMENT, CONDO, etc.
    transactionType: 'SALE', // or RENT
    price: 500000,
    // ... other fields
  }
})
```

### **Add More Users:**
```typescript
// Add to createUsers function
prisma.user.create({
  data: {
    email: 'newuser@email.com',
    firstName: 'First',
    lastName: 'Last',
    roles: ['BUYER'],
    // ... other fields
  }
})
```

### **Modify Amenities:**
```typescript
amenities: ['Pool', 'Gym', 'WiFi', 'Security', 'Pet Friendly', 'Balcony']
// Add or remove amenities as needed
```

## 📱 **Mobile App Compatibility**

The seed data is designed to work seamlessly with:
- **React Native**: Mobile app development
- **Responsive Web**: Desktop and mobile web
- **API Endpoints**: RESTful API consumption
- **Real-time Updates**: WebSocket notifications

## 🌟 **Key Benefits**

1. **Realistic Data**: Based on actual real estate scenarios
2. **UI Ready**: Maps directly to your provided screens
3. **Scalable**: Easy to extend with more data
4. **Tested**: Comprehensive coverage of all features
5. **Production Ready**: Professional-grade data structure

## 🚨 **Important Notes**

- **Passwords**: All users have the same hashed password for testing
- **Images**: Uses Unsplash placeholder images (replace with real photos in production)
- **Coordinates**: Real latitude/longitude for mapping features
- **Dates**: Current dates for realistic timestamps
- **Verification**: All entities are pre-verified for immediate use

## 📞 **Support**

For questions about the seed data or customization:
- Check the Prisma schema for field definitions
- Review the seed file for data structure
- Test with Prisma Studio for data verification
- Modify seed functions for custom requirements

---

**🎉 Your real estate platform is now ready with comprehensive, realistic data that perfectly matches your UI design!**
