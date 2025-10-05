import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertListingSchema, insertMessageSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/listings", async (req, res) => {
    try {
      const listings = await storage.getListings();
      res.json(listings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch listings" });
    }
  });

  app.get("/api/listings/:id", async (req, res) => {
    try {
      const listing = await storage.getListing(req.params.id);
      if (!listing) {
        return res.status(404).json({ error: "Listing not found" });
      }
      res.json(listing);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch listing" });
    }
  });

  app.post("/api/listings", async (req, res) => {
    try {
      const result = insertListingSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid listing data" });
      }
      const listing = await storage.createListing(result.data);
      res.status(201).json(listing);
    } catch (error) {
      res.status(500).json({ error: "Failed to create listing" });
    }
  });

  app.get("/api/listings/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getMessages(req.params.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/listings/:id/messages", async (req, res) => {
    try {
      const listing = await storage.getListing(req.params.id);
      if (!listing) {
        return res.status(404).json({ error: "Listing not found" });
      }
      
      const messageData = {
        ...req.body,
        listingId: req.params.id,
      };
      const result = insertMessageSchema.safeParse(messageData);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid message data" });
      }
      const message = await storage.createMessage(result.data);
      
      broadcastMessage(req.params.id, message);
      
      res.status(201).json(message);
    } catch (error) {
      res.status(500).json({ error: "Failed to create message" });
    }
  });

  const httpServer = createServer(app);
  
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  
  const listingRooms = new Map<string, Set<WebSocket>>();
  
  wss.on("connection", (ws, req) => {
    const url = new URL(req.url || "", `http://${req.headers.host}`);
    const listingId = url.searchParams.get("listingId");
    
    if (!listingId) {
      ws.close();
      return;
    }
    
    if (!listingRooms.has(listingId)) {
      listingRooms.set(listingId, new Set());
    }
    listingRooms.get(listingId)!.add(ws);
    
    ws.on("close", () => {
      const room = listingRooms.get(listingId);
      if (room) {
        room.delete(ws);
        if (room.size === 0) {
          listingRooms.delete(listingId);
        }
      }
    });
  });
  
  function broadcastMessage(listingId: string, message: any) {
    const room = listingRooms.get(listingId);
    if (room) {
      const messageStr = JSON.stringify({ type: "new_message", message });
      room.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(messageStr);
        }
      });
    }
  }
  
  return httpServer;
}
