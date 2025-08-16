import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import prisma from './config/database';

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Backend is running 🚀", status: "healthy" });
});

// Test database connection
app.get("/health", async (req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ message: "Database connection successful", status: "healthy" });
  } catch (error) {
    res.status(500).json({ message: "Database connection failed", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Users endpoints
app.get("/users", async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isVerified: true,
        isActive: true,
        isBanned: true,
        banReason: true,
        bannedAt: true,
        createdAt: true,
        agency: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/users", async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, role, phone } = req.body;
    
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ message: "Email, password, firstName, and lastName are required" });
    }

    const user = await prisma.user.create({
      data: {
        email,
        password, // Note: In production, hash this password!
        firstName,
        lastName,
        role: role || 'BUYER',
        phone
      }
    });
    
    // Don't return password in response
    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      res.status(400).json({ message: "User with this email already exists" });
    } else {
      res.status(500).json({ message: "Failed to create user", error: error instanceof Error ? error.message : "Unknown error" });
    }
  }
});

// User preferences endpoints
app.get("/users/:id/preferences", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const preferences = await prisma.userPreferences.findUnique({
      where: { userId: id }
    });
    
    if (!preferences) {
      return res.status(404).json({ message: "User preferences not found" });
    }
    
    res.json(preferences);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user preferences", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/users/:id/preferences", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const preferencesData = req.body;
    
    const preferences = await prisma.userPreferences.upsert({
      where: { userId: id },
      update: preferencesData,
      create: {
        userId: id,
        ...preferencesData
      }
    });
    
    res.status(201).json(preferences);
  } catch (error) {
    res.status(500).json({ message: "Failed to save user preferences", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Saved searches endpoints
app.get("/users/:id/saved-searches", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const searches = await prisma.savedSearch.findMany({
      where: { userId: id, isActive: true }
    });
    
    res.json(searches);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch saved searches", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/users/:id/saved-searches", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const searchData = req.body;
    
    const search = await prisma.savedSearch.create({
      data: {
        userId: id,
        ...searchData
      }
    });
    
    res.status(201).json(search);
  } catch (error) {
    res.status(500).json({ message: "Failed to save search", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Favorite lists endpoints
app.get("/users/:id/favorite-lists", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const lists = await prisma.favoriteList.findMany({
      where: { userId: id },
      include: {
        favorites: {
          include: {
            property: {
              include: {
                photos: {
                  where: { isPrimary: true },
                  take: 1
                }
              }
            }
          }
        }
      }
    });
    
    res.json(lists);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch favorite lists", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/users/:id/favorite-lists", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const listData = req.body;
    
    const list = await prisma.favoriteList.create({
      data: {
        userId: id,
        ...listData
      }
    });
    
    res.status(201).json(list);
  } catch (error) {
    res.status(500).json({ message: "Failed to create favorite list", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Notifications endpoints
app.get("/users/:id/notifications", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, limit = 20 } = req.query;
    
    const where: any = { userId: id };
    if (status) where.status = status;
    
    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string)
    });
    
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch notifications", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.patch("/notifications/:id/read", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const notification = await prisma.notification.update({
      where: { id },
      data: { 
        status: 'READ',
        readAt: new Date()
      }
    });
    
    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: "Failed to mark notification as read", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Disputes endpoints
app.get("/users/:id/disputes", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const disputes = await prisma.dispute.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' }
    });
    
    res.json(disputes);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch disputes", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/users/:id/disputes", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const disputeData = req.body;
    
    const dispute = await prisma.dispute.create({
      data: {
        userId: id,
        ...disputeData
      }
    });
    
    res.status(201).json(dispute);
  } catch (error) {
    res.status(500).json({ message: "Failed to create dispute", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Properties endpoints
app.get("/properties", async (req: Request, res: Response) => {
  try {
    const { type, status, minPrice, maxPrice, city, state } = req.query;
    
    const where: any = {};
    
    if (type) where.type = type;
    if (status) where.status = status;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }
    if (city) where.city = { contains: city as string, mode: 'insensitive' };
    if (state) where.state = { contains: state as string, mode: 'insensitive' };
    
    const properties = await prisma.property.findMany({
      where,
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        agency: {
          select: {
            id: true,
            name: true
          }
        },
        agent: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        },
        photos: {
          where: { isPrimary: true },
          take: 1
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch properties", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/properties", async (req: Request, res: Response) => {
  try {
    const { 
      title, description, type, transactionType, address, city, state, 
      zipCode, country, bedrooms, bathrooms, squareFeet, price, 
      rentAmount, features, amenities, ownerId, agencyId, agentId 
    } = req.body;
    
    if (!title || !description || !type || !transactionType || !address || !city || !state || !zipCode || !country || !price || !ownerId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const property = await prisma.property.create({
      data: {
        title,
        description,
        type,
        transactionType,
        address,
        city,
        state,
        zipCode,
        country,
        bedrooms: bedrooms ? parseInt(bedrooms) : null,
        bathrooms: bathrooms ? parseInt(bathrooms) : null,
        squareFeet: squareFeet ? parseFloat(squareFeet) : null,
        price: parseFloat(price),
        rentAmount: rentAmount ? parseFloat(rentAmount) : null,
        features: features || [],
        amenities: amenities || [],
        ownerId,
        agencyId,
        agentId
      },
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });
    
    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ message: "Failed to create property", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Agencies endpoints
app.get("/agencies", async (req: Request, res: Response) => {
  try {
    const agencies = await prisma.agency.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: {
            users: true,
            properties: true
          }
        }
      }
    });
    res.json(agencies);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch agencies", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Agency analytics endpoints
app.get("/agencies/:id/analytics", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const analytics = await prisma.agencyAnalytics.findUnique({
      where: { agencyId: id }
    });
    
    if (!analytics) {
      return res.status(404).json({ message: "Agency analytics not found" });
    }
    
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch agency analytics", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Leads endpoints
app.get("/agencies/:id/leads", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const leads = await prisma.lead.findMany({
      where: { agencyId: id },
      orderBy: { createdAt: 'desc' }
    });
    
    res.json(leads);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch leads", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/agencies/:id/leads", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const leadData = req.body;
    
    const lead = await prisma.lead.create({
      data: {
        agencyId: id,
        ...leadData
      }
    });
    
    res.status(201).json(lead);
  } catch (error) {
    res.status(500).json({ message: "Failed to create lead", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// ==================== ADMIN ENDPOINTS ====================

// Platform monitoring - User activity tracking
app.get("/admin/user-activity", async (req: Request, res: Response) => {
  try {
    const { userId, dateFrom, dateTo, limit = 50 } = req.query;
    
    const where: any = {};
    if (userId) where.userId = userId;
    if (dateFrom || dateTo) {
      where.loginAt = {};
      if (dateFrom) where.loginAt.gte = new Date(dateFrom as string);
      if (dateTo) where.loginAt.lte = new Date(dateTo as string);
    }
    
    const userActivity = await prisma.userLogin.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: { loginAt: 'desc' },
      take: parseInt(limit as string)
    });
    
    res.json(userActivity);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user activity", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Content posting monitoring
app.get("/admin/content-activity", async (req: Request, res: Response) => {
  try {
    const { userId, contentType, status, limit = 50 } = req.query;
    
    const where: any = {};
    if (userId) where.userId = userId;
    if (contentType) where.contentType = contentType;
    if (status) where.status = status;
    
    const contentActivity = await prisma.contentModeration.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string)
    });
    
    res.json(contentActivity);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch content activity", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// User and agency management
app.get("/admin/pending-approvals", async (req: Request, res: Response) => {
  try {
    const pendingUsers = await prisma.user.findMany({
      where: { isVerified: false, isActive: true },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true
      }
    });
    
    const pendingAgencies = await prisma.agency.findMany({
      where: { isVerified: false, isActive: true },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true
      }
    });
    
    res.json({
      users: pendingUsers,
      agencies: pendingAgencies
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch pending approvals", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/users/:id/approve", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminId, notes } = req.body;
    
    const user = await prisma.user.update({
      where: { id },
      data: { isVerified: true }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'USER_APPROVAL',
        details: notes,
        adminId,
        userId: id
      }
    });
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Failed to approve user", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/users/:id/reject", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminId, reason } = req.body;
    
    const user = await prisma.user.update({
      where: { id },
      data: { isActive: false }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'USER_REJECTION',
        details: reason,
        adminId,
        userId: id
      }
    });
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Failed to reject user", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/agencies/:id/approve", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminId, notes } = req.body;
    
    const agency = await prisma.agency.update({
      where: { id },
      data: { isVerified: true }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'AGENCY_APPROVAL',
        details: notes,
        adminId,
        agencyId: id
      }
    });
    
    res.json(agency);
  } catch (error) {
    res.status(500).json({ message: "Failed to approve agency", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/agencies/:id/reject", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminId, reason } = req.body;
    
    const agency = await prisma.agency.update({
      where: { id },
      data: { isActive: false }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'AGENCY_REJECTION',
        details: reason,
        adminId,
        agencyId: id
      }
    });
    
    res.json(agency);
  } catch (error) {
    res.status(500).json({ message: "Failed to reject agency", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// User banning/unbanning
app.post("/admin/users/:id/ban", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminId, reason } = req.body;
    
    const user = await prisma.user.update({
      where: { id },
      data: { 
        isBanned: true,
        banReason: reason,
        bannedAt: new Date(),
        bannedBy: adminId
      }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'USER_BANNED',
        details: reason,
        adminId,
        userId: id
      }
    });
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Failed to ban user", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/users/:id/unban", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminId } = req.body;
    
    const user = await prisma.user.update({
      where: { id },
      data: { 
        isBanned: false,
        banReason: null,
        bannedAt: null,
        bannedBy: null
      }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'USER_UNBANNED',
        details: 'User unbanned',
        adminId,
        userId: id
      }
    });
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Failed to unban user", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Content moderation
app.get("/admin/content-moderation", async (req: Request, res: Response) => {
  try {
    const { status, contentType, limit = 50 } = req.query;
    
    const where: any = {};
    if (status) where.status = status;
    if (contentType) where.contentType = contentType;
    
    const content = await prisma.contentModeration.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string)
    });
    
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch content for moderation", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.patch("/admin/content/:id/moderate", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, reviewNotes, adminId } = req.body;
    
    const content = await prisma.contentModeration.update({
      where: { id },
      data: {
        status,
        reviewNotes,
        reviewedBy: adminId,
        reviewAt: new Date()
      }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: status === 'APPROVED' ? 'CONTENT_APPROVAL' : 'CONTENT_REJECTION',
        details: reviewNotes,
        adminId,
        userId: content.userId
      }
    });
    
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: "Failed to moderate content", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Property moderation
app.get("/admin/properties/pending", async (req: Request, res: Response) => {
  try {
    const properties = await prisma.property.findMany({
      where: { status: 'UNDER_REVIEW' },
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        photos: {
          take: 1
        }
      },
      orderBy: { createdAt: 'asc' }
    });
    
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch pending properties", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/properties/:id/approve", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminId, notes } = req.body;
    
    const property = await prisma.property.update({
      where: { id },
      data: { 
        status: 'APPROVED',
        reviewedBy: adminId,
        reviewedAt: new Date(),
        reviewNotes: notes
      }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'PROPERTY_APPROVAL',
        details: notes,
        adminId,
        propertyId: id
      }
    });
    
    res.json(property);
  } catch (error) {
    res.status(500).json({ message: "Failed to approve property", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/properties/:id/reject", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminId, reason } = req.body;
    
    const property = await prisma.property.update({
      where: { id },
      data: { 
        status: 'REJECTED',
        reviewedBy: adminId,
        reviewedAt: new Date(),
        reviewNotes: reason
      }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'PROPERTY_REJECTION',
        details: reason,
        adminId,
        propertyId: id
      }
    });
    
    res.json(property);
  } catch (error) {
    res.status(500).json({ message: "Failed to reject property", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Platform features management
app.get("/admin/features", async (req: Request, res: Response) => {
  try {
    const features = await prisma.platformFeature.findMany({
      orderBy: { name: 'asc' }
    });
    
    res.json(features);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch platform features", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/features", async (req: Request, res: Response) => {
  try {
    const { name, description, status, config, version, adminId } = req.body;
    
    const feature = await prisma.platformFeature.create({
      data: {
        name,
        description,
        status,
        config,
        version,
        enabledBy: adminId,
        enabledAt: status === 'ACTIVE' ? new Date() : undefined
      }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'FEATURE_ENABLED',
        details: `Feature ${name} created`,
        adminId
      }
    });
    
    res.status(201).json(feature);
  } catch (error) {
    res.status(500).json({ message: "Failed to create platform feature", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.patch("/admin/features/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, config, version, adminId } = req.body;
    
    const updateData: any = { config, version };
    if (status) {
      updateData.status = status;
      if (status === 'ACTIVE') {
        updateData.enabledBy = adminId;
        updateData.enabledAt = new Date();
        updateData.disabledBy = null;
        updateData.disabledAt = null;
      } else if (status === 'INACTIVE') {
        updateData.disabledBy = adminId;
        updateData.disabledAt = new Date();
      }
    }
    
    const feature = await prisma.platformFeature.update({
      where: { id },
      data: updateData
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: status === 'ACTIVE' ? 'FEATURE_ENABLED' : 'FEATURE_DISABLED',
        details: `Feature ${feature.name} ${status.toLowerCase()}`,
        adminId
      }
    });
    
    res.json(feature);
  } catch (error) {
    res.status(500).json({ message: "Failed to update platform feature", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Platform settings management
app.get("/admin/settings", async (req: Request, res: Response) => {
  try {
    const { category } = req.query;
    
    const where: any = {};
    if (category) where.category = category;
    
    const settings = await prisma.platformSetting.findMany({
      where,
      orderBy: { category: 'asc', key: 'asc' }
    });
    
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch platform settings", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/settings", async (req: Request, res: Response) => {
  try {
    const { key, value, description, category, dataType, isPublic, adminId } = req.body;
    
    const setting = await prisma.platformSetting.create({
      data: {
        key,
        value,
        description,
        category,
        dataType,
        isPublic,
        changedBy: adminId,
        changedAt: new Date()
      }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'SETTING_CHANGED',
        details: `Setting ${key} created`,
        adminId
      }
    });
    
    res.status(201).json(setting);
  } catch (error) {
    res.status(500).json({ message: "Failed to create platform setting", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.patch("/admin/settings/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { value, description, isPublic, adminId } = req.body;
    
    const setting = await prisma.platformSetting.update({
      where: { id },
      data: {
        value,
        description,
        isPublic,
        changedBy: adminId,
        changedAt: new Date()
      }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'SETTING_CHANGED',
        details: `Setting ${setting.key} updated`,
        adminId
      }
    });
    
    res.json(setting);
  } catch (error) {
    res.status(500).json({ message: "Failed to update platform setting", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Admin tools management
app.get("/admin/tools", async (req: Request, res: Response) => {
  try {
    const tools = await prisma.adminTool.findMany({
      orderBy: { name: 'asc' }
    });
    
    res.json(tools);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch admin tools", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/tools", async (req: Request, res: Response) => {
  try {
    const { name, description, version, config, permissions, adminId } = req.body;
    
    const tool = await prisma.adminTool.create({
      data: {
        name,
        description,
        version,
        config,
        permissions,
        updatedBy: adminId,
        updatedAt: new Date()
      }
    });
    
    // Log admin action
    await prisma.adminAction.create({
      data: {
        action: 'TOOL_UPDATED',
        details: `Tool ${name} created`,
        adminId
      }
    });
    
    res.status(201).json(tool);
  } catch (error) {
    res.status(500).json({ message: "Failed to create admin tool", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Support guides management
app.get("/admin/support-guides", async (req: Request, res: Response) => {
  try {
    const { category, isPublished } = req.query;
    
    const where: any = {};
    if (category) where.category = category;
    if (isPublished !== undefined) where.isPublished = isPublished === 'true';
    
    const guides = await prisma.supportGuide.findMany({
      where,
      orderBy: { priority: 'desc', createdAt: 'desc' }
    });
    
    res.json(guides);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch support guides", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/support-guides", async (req: Request, res: Response) => {
  try {
    const { title, content, category, tags, isPublished, priority, adminId } = req.body;
    
    const guide = await prisma.supportGuide.create({
      data: {
        title,
        content,
        category,
        tags,
        isPublished,
        priority,
        createdBy: adminId,
        updatedBy: adminId,
        publishedBy: isPublished ? adminId : undefined,
        publishedAt: isPublished ? new Date() : undefined
      }
    });
    
    res.status(201).json(guide);
  } catch (error) {
    res.status(500).json({ message: "Failed to create support guide", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.patch("/admin/support-guides/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, content, category, tags, isPublished, priority, adminId } = req.body;
    
    const updateData: any = {
      title,
      content,
      category,
      tags,
      priority,
      updatedBy: adminId,
      updatedAt: new Date()
    };
    
    if (isPublished !== undefined) {
      updateData.isPublished = isPublished;
      if (isPublished) {
        updateData.publishedBy = adminId;
        updateData.publishedAt = new Date();
      }
    }
    
    const guide = await prisma.supportGuide.update({
      where: { id },
      data: updateData
    });
    
    res.json(guide);
  } catch (error) {
    res.status(500).json({ message: "Failed to update support guide", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Admin dashboard configuration
app.get("/admin/dashboards/:adminId", async (req: Request, res: Response) => {
  try {
    const { adminId } = req.params;
    
    const dashboards = await prisma.adminDashboard.findMany({
      where: { adminId },
      orderBy: { updatedAt: 'desc' }
    });
    
    res.json(dashboards);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch admin dashboards", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.post("/admin/dashboards", async (req: Request, res: Response) => {
  try {
    const { adminId, name, layout, widgets } = req.body;
    
    const dashboard = await prisma.adminDashboard.create({
      data: {
        adminId,
        name,
        layout,
        widgets
      }
    });
    
    res.status(201).json(dashboard);
  } catch (error) {
    res.status(500).json({ message: "Failed to create admin dashboard", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Admin actions history
app.get("/admin/actions", async (req: Request, res: Response) => {
  try {
    const { action, adminId, limit = 100 } = req.query;
    
    const where: any = {};
    if (action) where.action = action;
    if (adminId) where.adminId = adminId;
    
    const actions = await prisma.adminAction.findMany({
      where,
      include: {
        admin: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string)
    });
    
    res.json(actions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch admin actions", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Platform analytics endpoint (admin only)
app.get("/admin/analytics", async (req: Request, res: Response) => {
  try {
    // In a real app, you'd check if the user is an admin
    const analytics = await prisma.platformAnalytics.findFirst({
      orderBy: { date: 'desc' }
    });
    
    if (!analytics) {
      return res.status(404).json({ message: "Platform analytics not found" });
    }
    
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch platform analytics", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Admin disputes endpoint
app.get("/admin/disputes", async (req: Request, res: Response) => {
  try {
    const { status, priority } = req.query;
    
    const where: any = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    
    const disputes = await prisma.dispute.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    res.json(disputes);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch disputes", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

app.patch("/admin/disputes/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, resolution, adminId } = req.body;
    
    const dispute = await prisma.dispute.update({
      where: { id },
      data: {
        status,
        resolution,
        adminId,
        resolvedAt: status === 'RESOLVED' ? new Date() : undefined
      }
    });
    
    res.json(dispute);
  } catch (error) {
    res.status(500).json({ message: "Failed to update dispute", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

const PORT = process.env.PORT || 5000;

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});