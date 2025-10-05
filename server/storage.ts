import { 
  type Listing, 
  type InsertListing, 
  type Message, 
  type InsertMessage,
  type User,
  type InsertUser,
  type Review,
  type InsertReview
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getListings(): Promise<Listing[]>;
  getListing(id: string): Promise<Listing | undefined>;
  createListing(listing: InsertListing): Promise<Listing>;
  getMessages(listingId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  getUser(id: string): Promise<User | undefined>;
  getUserByName(name: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  getUserListings(userId: string): Promise<Listing[]>;
  getUserReviews(userId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
}

export class MemStorage implements IStorage {
  private listings: Map<string, Listing>;
  private messages: Map<string, Message[]>;
  private users: Map<string, User>;
  private reviews: Map<string, Review[]>;

  constructor() {
    this.listings = new Map();
    this.messages = new Map();
    this.users = new Map();
    this.reviews = new Map();
    this.seedData();
  }

  private seedData() {
    const mockUsers: Array<{ name: string; bio: string; photoUrl: string }> = [
      { name: "Sarah Chen", bio: "Tech enthusiast selling quality electronics", photoUrl: "" },
      { name: "Michael Rodriguez", bio: "Vintage fashion collector", photoUrl: "" },
      { name: "Alex Johnson", bio: "Outdoor adventure gear specialist", photoUrl: "" },
      { name: "Emma Wilson", bio: "Audio equipment expert", photoUrl: "" },
      { name: "David Park", bio: "Minimalist home decor lover", photoUrl: "" },
      { name: "Jessica Martinez", bio: "Gaming enthusiast", photoUrl: "" },
      { name: "Chris Anderson", bio: "Coffee aficionado", photoUrl: "" },
      { name: "Nina Patel", bio: "Wellness and fitness advocate", photoUrl: "" },
    ];

    const userIds: string[] = [];
    mockUsers.forEach((userData) => {
      const id = randomUUID();
      const user: User = {
        id,
        name: userData.name,
        bio: userData.bio,
        photoUrl: userData.photoUrl,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      };
      this.users.set(id, user);
      userIds.push(id);
    });

    const mockListingsData = [
      {
        title: "iPhone 14 Pro Max 256GB",
        description: "Excellent condition, barely used. Includes original box, charger, and case. No scratches on screen. Battery health at 98%.",
        price: 899,
        category: "Electronics",
        condition: "Like New",
        imageUrl: "https://images.unsplash.com/photo-1678652197950-682930a4c096?w=800&h=1000&fit=crop",
        sellerName: "Sarah Chen",
        sellerContact: "sarah.chen@example.com",
        location: "San Francisco, CA",
      },
      {
        title: "Vintage Leather Jacket",
        description: "Classic brown leather jacket from the 80s. Real leather, excellent quality. Size medium, fits like a modern small.",
        price: 150,
        category: "Fashion",
        condition: "Good",
        imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&h=1000&fit=crop",
        sellerName: "Michael Rodriguez",
        sellerContact: "+1 555 0123",
        location: "Brooklyn, NY",
      },
      {
        title: "Mountain Bike - Trek X-Caliber",
        description: "2021 model, well maintained. Perfect for trails and city riding. Recently serviced with new brakes and tires.",
        price: 650,
        category: "Sports",
        condition: "Good",
        imageUrl: "https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=800&h=1000&fit=crop",
        sellerName: "Alex Johnson",
        sellerContact: "alex.j@example.com",
        location: "Portland, OR",
      },
      {
        title: "Sony WH-1000XM5 Headphones",
        description: "Top-rated noise-cancelling headphones. Used for 3 months, like new condition. All accessories included.",
        price: 320,
        category: "Electronics",
        condition: "Like New",
        imageUrl: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&h=1000&fit=crop",
        sellerName: "Emma Wilson",
        sellerContact: "emma.w@example.com",
        location: "Seattle, WA",
      },
      {
        title: "Modern Desk Lamp",
        description: "Minimalist LED desk lamp with adjustable brightness and color temperature. Perfect for work or study.",
        price: 45,
        category: "Home & Garden",
        condition: "New",
        imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&h=1000&fit=crop",
        sellerName: "David Park",
        sellerContact: "+1 555 0456",
        location: "Austin, TX",
      },
      {
        title: "Nintendo Switch OLED",
        description: "White OLED model with enhanced screen. Comes with 3 games: Zelda, Mario Kart, and Animal Crossing.",
        price: 320,
        category: "Toys & Games",
        condition: "Good",
        imageUrl: "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=800&h=1000&fit=crop",
        sellerName: "Jessica Martinez",
        sellerContact: "jessica.m@example.com",
        location: "Los Angeles, CA",
      },
      {
        title: "Espresso Machine - Breville Barista",
        description: "Professional-grade espresso machine. Makes cafe-quality coffee at home. Includes milk frother and grinder.",
        price: 425,
        category: "Home & Garden",
        condition: "Like New",
        imageUrl: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&h=1000&fit=crop",
        sellerName: "Chris Anderson",
        sellerContact: "chris.a@example.com",
        location: "Chicago, IL",
      },
      {
        title: "Yoga Mat Premium",
        description: "6mm thick, non-slip yoga mat. Eco-friendly material. Includes carrying strap.",
        price: 35,
        category: "Sports",
        condition: "Good",
        imageUrl: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&h=1000&fit=crop",
        sellerName: "Nina Patel",
        sellerContact: "+1 555 0789",
        location: "Denver, CO",
      },
    ];

    mockListingsData.forEach((listingData, index) => {
      const id = randomUUID();
      const listing: Listing = {
        ...listingData,
        id,
        userId: userIds[index],
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      };
      this.listings.set(id, listing);
    });
  }

  async getListings(): Promise<Listing[]> {
    return Array.from(this.listings.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getListing(id: string): Promise<Listing | undefined> {
    return this.listings.get(id);
  }

  async createListing(insertListing: InsertListing): Promise<Listing> {
    const id = randomUUID();
    const listing: Listing = {
      ...insertListing,
      id,
      createdAt: new Date(),
    };
    this.listings.set(id, listing);
    return listing;
  }

  async getMessages(listingId: string): Promise<Message[]> {
    const messages = this.messages.get(listingId) || [];
    return messages.sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      createdAt: new Date(),
    };
    
    const listingMessages = this.messages.get(insertMessage.listingId) || [];
    listingMessages.push(message);
    this.messages.set(insertMessage.listingId, listingMessages);
    
    return message;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByName(name: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.name === name);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      id,
      name: insertUser.name,
      bio: insertUser.bio || "",
      photoUrl: insertUser.photoUrl || "",
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, userData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updated: User = {
      ...user,
      ...userData,
    };
    this.users.set(id, updated);
    return updated;
  }

  async getUserListings(userId: string): Promise<Listing[]> {
    return Array.from(this.listings.values())
      .filter(l => l.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getUserReviews(userId: string): Promise<Review[]> {
    const userReviews = this.reviews.get(userId) || [];
    return userReviews.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = randomUUID();
    const review: Review = {
      ...insertReview,
      id,
      createdAt: new Date(),
    };
    
    const userReviews = this.reviews.get(insertReview.userId) || [];
    userReviews.push(review);
    this.reviews.set(insertReview.userId, userReviews);
    
    return review;
  }
}

export const storage = new MemStorage();
