import { type Listing, type InsertListing, type Message, type InsertMessage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getListings(): Promise<Listing[]>;
  getListing(id: string): Promise<Listing | undefined>;
  createListing(listing: InsertListing): Promise<Listing>;
  getMessages(listingId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
}

export class MemStorage implements IStorage {
  private listings: Map<string, Listing>;
  private messages: Map<string, Message[]>;

  constructor() {
    this.listings = new Map();
    this.messages = new Map();
    this.seedData();
  }

  private seedData() {
    //todo: remove mock functionality
    const mockListings: InsertListing[] = [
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

    mockListings.forEach((listing) => {
      const id = randomUUID();
      const fullListing: Listing = {
        ...listing,
        id,
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      };
      this.listings.set(id, fullListing);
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
}

export const storage = new MemStorage();
