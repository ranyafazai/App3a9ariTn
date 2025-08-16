import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  await clearDatabase();

  // Create users
  const users = await createUsers();
  
  // Create agencies
  const agencies = await createAgencies(users);
  
  // Create properties
  const properties = await createProperties(users, agencies);
  
  // Create property photos
  await createPropertyPhotos(properties);
  
  // Create notifications
  await createNotifications(users, properties);
  
  // Create inquiries and requests
  await createInquiriesAndRequests(users, properties);
  
  // Create analytics data
  await createAnalyticsData(properties, agencies);
  
  // Create saved searches and favorites
  await createUserPreferences(users, properties);

  console.log('✅ Database seeding completed successfully!');
}

async function clearDatabase() {
  console.log('🧹 Clearing existing data...');
  
  const tables = [
    'notifications',
    'property_views',
    'favorites',
    'property_requests',
    'property_inquiries',
    'property_analytics',
    'property_photos',
    'property_videos',
    'virtual_tours',
    'agency_inquiries',
    'agency_performance',
    'agent_performance',
    'agency_verification_documents',
    'agency_members',
    'agency_roles',
    'saved_searches',
    'favorite_lists',
    'admin_actions',
    'payments',
    'properties',
    'agencies',
    'users'
  ];

  for (const table of tables) {
    try {
      await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${table}" CASCADE;`);
    } catch (error) {
      console.log(`Table ${table} doesn't exist yet, skipping...`);
    }
  }
}

async function createUsers() {
  console.log('👥 Creating users...');
  
  const users = await Promise.all([
    // Admin users
    prisma.user.create({
      data: {
        email: 'admin@3a9ariapp.com',
        password: '$2b$10$hashedpassword123', // In real app, use proper hashing
        firstName: 'Admin',
        lastName: 'User',
        phone: '+1 (555) 000-0001',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        roles: ['ADMIN', 'SUPER_ADMIN'],
        isVerified: true,
        isActive: true,
        address: '123 Admin Street',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA'
      }
    }),
    
    // Agency Manager
    prisma.user.create({
      data: {
        email: 'sarah.johnson@realestate.com',
        password: '$2b$10$hashedpassword123',
        firstName: 'Sarah',
        lastName: 'Johnson',
        phone: '+1 (555) 123-4567',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
        roles: ['MANAGER', 'SELLER'],
        isVerified: true,
        isActive: true,
        address: '456 Oak Avenue',
        city: 'Brooklyn',
        state: 'NY',
        zipCode: '11201',
        country: 'USA',
        dateOfBirth: new Date('1985-03-15')
      }
    }),
    
    // Real Estate Agent
    prisma.user.create({
      data: {
        email: 'john.smith@realestate.com',
        password: '$2b$10$hashedpassword123',
        firstName: 'John',
        lastName: 'Smith',
        phone: '+1 (555) 234-5678',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        roles: ['AGENT', 'SELLER'],
        isVerified: true,
        isActive: true,
        address: '789 Pine Street',
        city: 'Manhattan',
        state: 'NY',
        zipCode: '10002',
        country: 'USA',
        dateOfBirth: new Date('1990-07-22')
      }
    }),
    
    // Agency Assistant
    prisma.user.create({
      data: {
        email: 'mike.davis@realestate.com',
        password: '$2b$10$hashedpassword123',
        firstName: 'Mike',
        lastName: 'Davis',
        phone: '+1 (555) 345-6789',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
        roles: ['ASSISTANT'],
        isVerified: true,
        isActive: true,
        address: '321 Elm Street',
        city: 'Queens',
        state: 'NY',
        zipCode: '11101',
        country: 'USA',
        dateOfBirth: new Date('1992-11-08')
      }
    }),
    
    // Buyer/Renter
    prisma.user.create({
      data: {
        email: 'emma.wilson@email.com',
        password: '$2b$10$hashedpassword123',
        firstName: 'Emma',
        lastName: 'Wilson',
        phone: '+1 (555) 456-7890',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
        roles: ['BUYER'],
        isVerified: true,
        isActive: true,
        address: '654 Maple Street',
        city: 'Seattle',
        state: 'WA',
        zipCode: '98101',
        country: 'USA',
        dateOfBirth: new Date('1988-04-12')
      }
    }),
    
    // Seller/Property Owner
    prisma.user.create({
      data: {
        email: 'david.brown@email.com',
        password: '$2b$10$hashedpassword123',
        firstName: 'David',
        lastName: 'Brown',
        phone: '+1 (555) 567-8901',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        roles: ['SELLER'],
        isVerified: true,
        isActive: true,
        address: '987 Cedar Lane',
        city: 'Bellevue',
        state: 'WA',
        zipCode: '98004',
        country: 'USA',
        dateOfBirth: new Date('1975-09-30')
      }
    })
  ]);

  console.log(`✅ Created ${users.length} users`);
  return users;
}

async function createAgencies(users: any[]) {
  console.log('🏢 Creating agencies...');
  
  const agencies = await Promise.all([
    prisma.agency.create({
      data: {
        name: 'Premium Real Estate Group',
        description: 'Leading real estate agency specializing in luxury properties across New York',
        logo: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=200&h=200&fit=crop',
        activityType: 'REAL_ESTATE',
        businessPhone: '+1 (555) 123-4567',
        businessEmail: 'info@premiumrealestate.com',
        website: 'https://premiumrealestate.com',
        address: '123 Business Avenue',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA',
        latitude: 40.7505,
        longitude: -73.9934,
        businessRegistrationNumber: 'NY123456789',
        activityLicense: 'RE123456',
        taxId: '12-3456789',
        bankAccountInfo: 'Chase Bank ****1234',
        isVerified: true,
        isActive: true,
        verificationStatus: 'APPROVED',
        verifiedBy: users[0].id, // Admin user
        verifiedAt: new Date()
      }
    }),
    
    prisma.agency.create({
      data: {
        name: 'Seattle Property Solutions',
        description: 'Your trusted partner for all Seattle real estate needs',
        logo: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=200&h=200&fit=crop',
        activityType: 'REAL_ESTATE',
        businessPhone: '+1 (555) 987-6543',
        businessEmail: 'contact@seattleproperty.com',
        website: 'https://seattleproperty.com',
        address: '456 Seattle Street',
        city: 'Seattle',
        state: 'WA',
        zipCode: '98101',
        country: 'USA',
        latitude: 47.6062,
        longitude: -122.3321,
        businessRegistrationNumber: 'WA987654321',
        activityLicense: 'RE987654',
        taxId: '98-7654321',
        bankAccountInfo: 'Wells Fargo ****5678',
        isVerified: true,
        isActive: true,
        verificationStatus: 'APPROVED',
        verifiedBy: users[0].id,
        verifiedAt: new Date()
      }
    })
  ]);

  // Create agency members
  await Promise.all([
    // Premium Real Estate Group members
    prisma.agencyMember.create({
      data: {
        userId: users[1].id, // Sarah Johnson
        agencyId: agencies[0].id,
        role: 'MANAGER',
        canManageProperties: true,
        canManageTeam: true,
        canViewAllData: true,
        canContactClients: true,
        canScheduleViewings: true,
        canSetPrices: true,
        canUploadDocuments: true
      }
    }),
    
    prisma.agencyMember.create({
      data: {
        userId: users[2].id, // John Smith
        agencyId: agencies[0].id,
        role: 'AGENT',
        canManageProperties: true,
        canManageTeam: false,
        canViewAllData: false,
        canContactClients: true,
        canScheduleViewings: true,
        canSetPrices: true,
        canUploadDocuments: true
      }
    }),
    
    prisma.agencyMember.create({
      data: {
        userId: users[3].id, // Mike Davis
        agencyId: agencies[0].id,
        role: 'ASSISTANT',
        canManageProperties: false,
        canManageTeam: false,
        canViewAllData: false,
        canContactClients: false,
        canScheduleViewings: false,
        canSetPrices: false,
        canUploadDocuments: true
      }
    })
  ]);

  console.log(`✅ Created ${agencies.length} agencies with team members`);
  return agencies;
}

async function createProperties(users: any[], agencies: any[]) {
  console.log('🏠 Creating properties...');
  
  const properties = await Promise.all([
    // Modern Downtown Apartment
    prisma.property.create({
      data: {
        title: 'Modern Downtown Apartment',
        description: 'Luxurious 2-bedroom apartment with stunning city views. Features include hardwood floors, stainless steel appliances, and in-unit laundry. Located in the heart of downtown with easy access to restaurants and transit.',
        type: 'APARTMENT',
        transactionType: 'RENT',
        rentAmount: 2850,
        pricePerSqm: 23.75,
        deposit: 2850,
        address: '123 Main Street',
        city: 'Seattle',
        state: 'WA',
        zipCode: '98101',
        country: 'USA',
        latitude: 47.6062,
        longitude: -122.3321,
        neighborhood: 'Downtown',
        totalArea: 120,
        bedrooms: 2,
        bathrooms: 2,
        livingRooms: 1,
        kitchen: 'Modern with island',
        yearBuilt: 2020,
        condition: 'NEW',
        furnished: false,
        amenities: ['Pool', 'Gym', 'WiFi', 'Security', 'Pet Friendly', 'Balcony'],
        utilities: ['Water', 'Electricity', 'Internet'],
        parking: true,
        garden: false,
        balcony: true,
        elevator: true,
        pool: true,
        ac: true,
        petPolicy: 'Pets allowed with deposit',
        nearbyServices: ['Schools', 'Transport', 'Shops', 'Restaurants'],
        energyRating: 'A',
        leaseType: 'LONG_TERM',
        minRentalPeriod: '12 months',
        availableDate: new Date('2024-02-01'),
        status: 'ACTIVE',
        isVerified: true,
        verifiedBy: users[0].id,
        verifiedAt: new Date(),
        ownerId: users[5].id, // David Brown
        agentId: users[2].id, // John Smith
        agencyId: agencies[0].id,
        listedAt: new Date('2024-01-15')
      }
    }),
    
    // Cozy Family Home
    prisma.property.create({
      data: {
        title: 'Cozy Family Home',
        description: 'Beautiful 3-bedroom family home with a spacious garden. Perfect for families looking for comfort and space in a quiet neighborhood.',
        type: 'HOUSE',
        transactionType: 'SALE',
        price: 650000,
        pricePerSqm: 361.11,
        address: '456 Oak Avenue',
        city: 'Brooklyn',
        state: 'NY',
        zipCode: '11201',
        country: 'USA',
        latitude: 40.7021,
        longitude: -73.9871,
        neighborhood: 'Brooklyn Heights',
        totalArea: 180,
        landArea: 250,
        bedrooms: 3,
        bathrooms: 2,
        livingRooms: 2,
        kitchen: 'Eat-in kitchen',
        yearBuilt: 1995,
        condition: 'GOOD',
        furnished: false,
        amenities: ['Garden', 'Parking', 'Basement', 'Fireplace'],
        utilities: ['Water', 'Electricity', 'Gas', 'Internet'],
        parking: true,
        garden: true,
        balcony: false,
        elevator: false,
        pool: false,
        ac: true,
        petPolicy: 'Pets welcome',
        nearbyServices: ['Schools', 'Parks', 'Shops', 'Transport'],
        energyRating: 'B',
        status: 'ACTIVE',
        isVerified: true,
        verifiedBy: users[0].id,
        verifiedAt: new Date(),
        ownerId: users[5].id,
        agentId: users[1].id, // Sarah Johnson
        agencyId: agencies[0].id,
        listedAt: new Date('2024-01-10')
      }
    }),
    
    // Luxury Penthouse
    prisma.property.create({
      data: {
        title: 'Luxury Penthouse',
        description: 'Exclusive penthouse with panoramic city views. Features high-end finishes, private terrace, and premium amenities.',
        type: 'APARTMENT',
        transactionType: 'SALE',
        price: 1200000,
        pricePerSqm: 857.14,
        address: '789 High Street',
        city: 'Manhattan',
        state: 'NY',
        zipCode: '10002',
        country: 'USA',
        latitude: 40.7168,
        longitude: -73.9861,
        neighborhood: 'Lower East Side',
        totalArea: 140,
        floorNumber: 25,
        totalFloors: 30,
        bedrooms: 2,
        bathrooms: 2,
        livingRooms: 1,
        kitchen: 'Chef\'s kitchen',
        yearBuilt: 2018,
        condition: 'NEW',
        furnished: true,
        amenities: ['Private Terrace', 'Concierge', 'Gym', 'Pool', 'Spa', 'Security'],
        utilities: ['All utilities included'],
        parking: true,
        garden: false,
        balcony: true,
        elevator: true,
        pool: true,
        ac: true,
        petPolicy: 'Pets allowed',
        nearbyServices: ['Fine Dining', 'Shopping', 'Entertainment', 'Transport'],
        energyRating: 'A+',
        status: 'ACTIVE',
        isVerified: true,
        verifiedBy: users[0].id,
        verifiedAt: new Date(),
        ownerId: users[5].id,
        agentId: users[1].id,
        agencyId: agencies[0].id,
        listedAt: new Date('2024-01-05')
      }
    }),
    
    // Modern Studio Loft
    prisma.property.create({
      data: {
        title: 'Modern Studio Loft',
        description: 'Contemporary studio loft with exposed brick walls and high ceilings. Perfect for young professionals.',
        type: 'STUDIO',
        transactionType: 'RENT',
        rentAmount: 1950,
        pricePerSqm: 30.00,
        deposit: 1950,
        address: '321 Capitol Hill',
        city: 'Seattle',
        state: 'WA',
        zipCode: '98102',
        country: 'USA',
        latitude: 47.6163,
        longitude: -122.3226,
        neighborhood: 'Capitol Hill',
        totalArea: 65,
        bedrooms: 0,
        bathrooms: 1,
        livingRooms: 1,
        kitchen: 'Open concept',
        yearBuilt: 2015,
        condition: 'GOOD',
        furnished: false,
        amenities: ['Exposed Brick', 'High Ceilings', 'Large Windows', 'Hardwood Floors'],
        utilities: ['Water', 'Electricity', 'Internet'],
        parking: false,
        garden: false,
        balcony: false,
        elevator: true,
        pool: false,
        ac: true,
        petPolicy: 'No pets',
        nearbyServices: ['Coffee Shops', 'Restaurants', 'Nightlife', 'Transport'],
        energyRating: 'B',
        leaseType: 'SHORT_TERM',
        minRentalPeriod: '6 months',
        availableDate: new Date('2024-02-15'),
        status: 'ACTIVE',
        isVerified: true,
        verifiedBy: users[0].id,
        verifiedAt: new Date(),
        ownerId: users[5].id,
        agentId: users[2].id,
        agencyId: agencies[0].id,
        listedAt: new Date('2024-01-20')
      }
    }),
    
    // Waterfront Luxury Condo
    prisma.property.create({
      data: {
        title: 'Waterfront Luxury Condo',
        description: 'Stunning waterfront condo with boat dock access. Features premium finishes and breathtaking views.',
        type: 'CONDO',
        transactionType: 'RENT',
        rentAmount: 4500,
        pricePerSqm: 32.14,
        deposit: 4500,
        address: '555 Belltown',
        city: 'Seattle',
        state: 'WA',
        zipCode: '98121',
        country: 'USA',
        latitude: 47.6136,
        longitude: -122.3556,
        neighborhood: 'Belltown',
        totalArea: 140,
        floorNumber: 15,
        totalFloors: 20,
        bedrooms: 2,
        bathrooms: 2,
        livingRooms: 1,
        kitchen: 'Gourmet kitchen',
        yearBuilt: 2019,
        condition: 'NEW',
        furnished: true,
        amenities: ['Waterfront View', 'Boat Dock', 'Gym', 'Pool', 'Concierge', 'Security'],
        utilities: ['All utilities included'],
        parking: true,
        garden: false,
        balcony: true,
        elevator: true,
        pool: true,
        ac: true,
        petPolicy: 'Small pets allowed',
        nearbyServices: ['Marina', 'Restaurants', 'Shopping', 'Entertainment'],
        energyRating: 'A',
        leaseType: 'LONG_TERM',
        minRentalPeriod: '12 months',
        availableDate: new Date('2024-03-01'),
        status: 'ACTIVE',
        isVerified: true,
        verifiedBy: users[0].id,
        verifiedAt: new Date(),
        ownerId: users[5].id,
        agentId: users[2].id,
        agencyId: agencies[0].id,
        listedAt: new Date('2024-01-25')
      }
    })
  ]);

  console.log(`✅ Created ${properties.length} properties`);
  return properties;
}

async function createPropertyPhotos(properties: any[]) {
  console.log('📸 Creating property photos...');
  
  const photoData = [
    // Modern Downtown Apartment photos
    {
      propertyId: properties[0].id,
      photos: [
        {
          url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop',
          caption: 'Living room with city view',
          isPrimary: true,
          category: 'interior'
        },
        {
          url: 'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&h=600&fit=crop',
          caption: 'Modern kitchen',
          isPrimary: false,
          category: 'interior'
        },
        {
          url: 'https://images.unsplash.com/photo-1560448204-5c3f3c4c8c8c?w=800&h=600&fit=crop',
          caption: 'Bedroom',
          isPrimary: false,
          category: 'interior'
        }
      ]
    },
    
    // Cozy Family Home photos
    {
      propertyId: properties[1].id,
      photos: [
        {
          url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=600&fit=crop',
          caption: 'Front view of the house',
          isPrimary: true,
          category: 'exterior'
        },
        {
          url: 'https://images.unsplash.com/photo-1560448204-5c3f3c4c8c8c?w=800&h=600&fit=crop',
          caption: 'Garden area',
          isPrimary: false,
          category: 'exterior'
        }
      ]
    },
    
    // Luxury Penthouse photos
    {
      propertyId: properties[2].id,
      photos: [
        {
          url: 'https://images.unsplash.com/photo-1560448204-5c3f3c4c8c8c?w=800&h=600&fit=crop',
          caption: 'Living area with terrace',
          isPrimary: true,
          category: 'interior'
        },
        {
          url: 'https://images.unsplash.com/photo-1560448204-5c3f3c4c8c8c?w=800&h=600&fit=crop',
          caption: 'Master bedroom',
          isPrimary: false,
          category: 'interior'
        }
      ]
    }
  ];

  for (const propertyPhotos of photoData) {
    for (let i = 0; i < propertyPhotos.photos.length; i++) {
      const photo = propertyPhotos.photos[i];
      await prisma.propertyPhoto.create({
        data: {
          url: photo.url,
          caption: photo.caption,
          altText: photo.caption,
          isPrimary: photo.isPrimary,
          order: i,
          category: photo.category,
          propertyId: propertyPhotos.propertyId
        }
      });
    }
  }

  console.log('✅ Created property photos');
}

async function createNotifications(users: any[], properties: any[]) {
  console.log('🔔 Creating notifications...');
  
  const notifications = [
    // Property inspection required
    {
      userId: users[1].id, // Sarah Johnson
      type: 'SYSTEM_ALERT',
      title: 'Property Inspection Required',
      message: 'Your property at 123 Main Street needs immediate inspection due to tenant complaint.',
      data: { propertyId: properties[0].id, urgency: 'high' }
    },
    
    // New message notification
    {
      userId: users[1].id,
      type: 'NEW_INQUIRY',
      title: 'New Message from Emma Wilson',
      message: 'Hi! I\'m interested in viewing the 2-bedroom apartment on Main Street. When would be a good time?',
      data: { propertyId: properties[0].id, userId: users[4].id }
    },
    
    // Lease approval
    {
      userId: users[1].id,
      type: 'PROPERTY_RENTED',
      title: 'Lease Agreement Approved',
      message: 'The lease for 123 Main Street has been approved and signed by both parties.',
      data: { propertyId: properties[0].id }
    },
    
    // Property showing reminder
    {
      userId: users[1].id,
      type: 'VIEWING_SCHEDULED',
      title: 'Property Showing Reminder',
      message: 'You have a property showing scheduled for tomorrow at 2:00 PM at 123 Main Street.',
      data: { propertyId: properties[0].id, scheduledTime: '2024-02-15T14:00:00Z' }
    },
    
    // Rent payment received
    {
      userId: users[1].id,
      type: 'PAYMENT_RECEIVED',
      title: 'Rent Payment Received',
      message: 'Monthly rent payment of $2,850 received from tenant at 123 Main Street.',
      data: { propertyId: properties[0].id, amount: 2850 }
    }
  ];

  for (const notification of notifications) {
    await prisma.notification.create({
      data: notification
    });
  }

  console.log(`✅ Created ${notifications.length} notifications`);
}

async function createInquiriesAndRequests(users: any[], properties: any[]) {
  console.log('📝 Creating inquiries and requests...');
  
  // Create property inquiries
  const inquiries = [
    {
      userId: users[4].id, // Emma Wilson
      propertyId: properties[0].id, // Modern Downtown Apartment
      subject: 'Viewing Request',
      message: 'Hi! I\'m interested in viewing this apartment. When would be a good time?',
      status: 'PENDING'
    },
    {
      userId: users[4].id,
      propertyId: properties[1].id, // Cozy Family Home
      subject: 'Property Information',
      message: 'What\'s the pet policy for this house?',
      status: 'PENDING'
    }
  ];

  for (const inquiry of inquiries) {
    await prisma.propertyInquiry.create({
      data: inquiry
    });
  }

  // Create property requests
  const requests = [
    {
      buyerId: users[4].id,
      propertyId: properties[0].id,
      type: 'VISIT_REQUEST',
      message: 'I would like to schedule a viewing for this apartment. I\'m available this weekend.',
      status: 'PENDING',
      preferredDate: new Date('2024-02-17'),
      preferredTime: '2:00 PM',
      budget: 3000,
      timeline: '1-3 months'
    }
  ];

  for (const request of requests) {
    await prisma.propertyRequest.create({
      data: request
    });
  }

  console.log('✅ Created inquiries and requests');
}

async function createAnalyticsData(properties: any[], agencies: any[]) {
  console.log('📊 Creating analytics data...');
  
  // Create property analytics
  for (const property of properties) {
    await prisma.propertyAnalytics.create({
      data: {
        propertyId: property.id,
        totalViews: Math.floor(Math.random() * 1000) + 100,
        uniqueViews: Math.floor(Math.random() * 500) + 50,
        totalFavorites: Math.floor(Math.random() * 100) + 10,
        totalRequests: Math.floor(Math.random() * 20) + 2,
        totalInquiries: Math.floor(Math.random() * 30) + 5,
        averageViewDuration: Math.random() * 300 + 60,
        bounceRate: Math.random() * 0.5 + 0.1,
        conversionRate: Math.random() * 0.1 + 0.02,
        viewsThisWeek: Math.floor(Math.random() * 100) + 20,
        viewsThisMonth: Math.floor(Math.random() * 300) + 100,
        viewsThisYear: Math.floor(Math.random() * 1000) + 500
      }
    });
  }

  // Create agency performance
  await prisma.agencyPerformance.create({
    data: {
      agencyId: agencies[0].id,
      totalSales: 15,
      totalRentals: 8,
      totalRevenue: 1250000,
      topAgent: 'John Smith',
      topAgentSales: 8,
      topAgentRevenue: 650000,
      salesThisMonth: 3,
      salesThisYear: 15,
      revenueThisMonth: 250000,
      revenueThisYear: 1250000
    }
  });

  console.log('✅ Created analytics data');
}

async function createUserPreferences(users: any[], properties: any[]) {
  console.log('⚙️ Creating user preferences...');
  
  // Create saved searches
  const savedSearches = [
    {
      userId: users[4].id, // Emma Wilson
      name: '2 bed apartments in Manhattan',
      description: 'Looking for 2-bedroom apartments in Manhattan area',
      propertyTypes: ['APARTMENT'],
      transactionTypes: ['RENT'],
      minPrice: 2000,
      maxPrice: 4000,
      minArea: 80,
      maxArea: 150,
      bedrooms: 2,
      cities: ['New York'],
      neighborhoods: ['Manhattan', 'Brooklyn'],
      isActive: true,
      notifyOnMatch: true
    },
    {
      userId: users[4].id,
      name: 'Houses under $500k in Queens',
      description: 'Family houses in Queens under $500k',
      propertyTypes: ['HOUSE'],
      transactionTypes: ['SALE'],
      maxPrice: 500000,
      minArea: 150,
      maxArea: 300,
      bedrooms: 3,
      cities: ['New York'],
      neighborhoods: ['Queens'],
      isActive: true,
      notifyOnMatch: true
    }
  ];

  for (const search of savedSearches) {
    await prisma.savedSearch.create({
      data: search
    });
  }

  // Create favorite lists
  const favoriteLists = [
    {
      userId: users[4].id,
      name: 'Dream Homes',
      description: 'Properties I love and want to remember',
      isPublic: false,
      isDefault: true
    }
  ];

  for (const list of favoriteLists) {
    await prisma.favoriteList.create({
      data: list
    });
  }

  // Create favorites
  const favorites = [
    {
      userId: users[4].id,
      propertyId: properties[0].id, // Modern Downtown Apartment
      listId: (await prisma.favoriteList.findFirst({ where: { userId: users[4].id } }))?.id,
      notes: 'Love the city view and modern amenities',
      priority: 5
    }
  ];

  for (const favorite of favorites) {
    await prisma.favorite.create({
      data: favorite
    });
  }

  console.log('✅ Created user preferences');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
