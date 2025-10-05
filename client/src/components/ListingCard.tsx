import { type Listing } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { MapPin, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";

interface ListingCardProps {
  listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const timeAgo = formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true });

  return (
    <Link href={`/listing/${listing.id}`}>
      <a data-testid={`link-listing-${listing.id}`}>
        <Card className="group overflow-hidden border transition-transform hover:scale-[1.02]">
          <div className="aspect-[4/5] overflow-hidden rounded-t-2xl bg-muted">
            <img
              src={listing.imageUrl}
              alt={listing.title}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
              data-testid={`img-listing-${listing.id}`}
            />
          </div>
          <div className="space-y-2 p-4">
            <h3 className="line-clamp-2 text-lg font-semibold text-foreground" data-testid={`text-title-${listing.id}`}>
              {listing.title}
            </h3>
            <p className="text-xl font-bold text-foreground" data-testid={`text-price-${listing.id}`}>
              ${listing.price.toLocaleString()}
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                <span className="line-clamp-1">{listing.location}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                <span>{timeAgo}</span>
              </div>
            </div>
          </div>
        </Card>
      </a>
    </Link>
  );
}
