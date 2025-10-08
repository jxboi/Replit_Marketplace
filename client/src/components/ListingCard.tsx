import { type Listing } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

interface ListingCardProps {
  listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const timeAgo = formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true });
  
  return (
    <Link href={`/listing/${listing.id}`}>
      <a data-testid={`link-listing-${listing.id}`}>
        <Card className="group overflow-hidden border transition-all hover:scale-[1.02] hover:shadow-md">
          <div className="relative aspect-[4/5] overflow-hidden bg-muted">
            <img
              src={listing.imageUrl}
              alt={listing.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              data-testid={`img-listing-${listing.id}`}
            />
            <div className="absolute left-3 top-3">
              <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm" data-testid={`badge-condition-${listing.id}`}>
                {listing.condition}
              </Badge>
            </div>
          </div>
          <div className="space-y-2 p-4">
            <h3 className="line-clamp-2 min-h-[3.5rem] text-lg font-semibold leading-tight text-foreground" data-testid={`text-title-${listing.id}`}>
              {listing.title}
            </h3>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-2xl font-bold text-foreground" data-testid={`text-price-${listing.id}`}>
                ${listing.price.toLocaleString()}
              </p>
              <span className="text-xs text-muted-foreground" data-testid={`text-time-${listing.id}`}>
                {timeAgo}
              </span>
            </div>
          </div>
        </Card>
      </a>
    </Link>
  );
}
