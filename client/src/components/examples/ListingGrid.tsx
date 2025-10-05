import ListingGrid from '../ListingGrid'
import { type Listing } from "@shared/schema"

export default function ListingGridExample() {
  const mockListings: Listing[] = [
    {
      id: "1",
      title: "iPhone 14 Pro Max",
      description: "Great condition",
      price: 899,
      category: "Electronics",
      condition: "Like New",
      imageUrl: "https://images.unsplash.com/photo-1678652197950-682930a4c096?w=400&h=500&fit=crop",
      sellerName: "John",
      sellerContact: "john@example.com",
      location: "San Francisco",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      id: "2",
      title: "Vintage Leather Jacket",
      description: "Classic style",
      price: 150,
      category: "Fashion",
      condition: "Good",
      imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=500&fit=crop",
      sellerName: "Sarah",
      sellerContact: "sarah@example.com",
      location: "New York",
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    },
  ]
  
  return <ListingGrid listings={mockListings} />
}
