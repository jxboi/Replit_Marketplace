import ListingCard from '../ListingCard'
import { type Listing } from "@shared/schema"

export default function ListingCardExample() {
  const mockListing: Listing = {
    id: "1",
    title: "iPhone 14 Pro Max 256GB - Space Black",
    description: "Excellent condition, barely used. Includes original box and accessories.",
    price: 899,
    category: "Electronics",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1678652197950-682930a4c096?w=400&h=500&fit=crop",
    sellerName: "John Doe",
    sellerContact: "john@example.com",
    location: "San Francisco, CA",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  }
  
  return (
    <div className="w-80">
      <ListingCard listing={mockListing} />
    </div>
  )
}
