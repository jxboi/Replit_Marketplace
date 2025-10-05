import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { ArrowLeft, MapPin, Clock, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type Listing } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import NavBar from "@/components/NavBar";
import ChatPanel from "@/components/ChatPanel";

export default function ListingDetail() {
  const [, params] = useRoute("/listing/:id");
  const id = params?.id;

  const { data: listing, isLoading } = useQuery<Listing>({
    queryKey: ["/api/listings", id],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <NavBar />
        <div className="flex items-center justify-center py-24">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background">
        <NavBar />
        <div className="flex flex-col items-center justify-center py-24">
          <p className="text-xl font-semibold text-foreground">Listing not found</p>
        </div>
      </div>
    );
  }

  const timeAgo = formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true });

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/">
          <a className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground" data-testid="link-back">
            <ArrowLeft className="h-4 w-4" />
            Back to listings
          </a>
        </Link>

        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className="overflow-hidden rounded-2xl bg-muted">
              <img
                src={listing.imageUrl}
                alt={listing.title}
                className="w-full object-cover"
                style={{ maxHeight: "600px" }}
                data-testid="img-listing"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader className="space-y-4">
                <div>
                  <Badge className="mb-3" data-testid="badge-category">{listing.category}</Badge>
                  <CardTitle className="text-3xl" data-testid="text-title">{listing.title}</CardTitle>
                </div>
                <p className="text-4xl font-bold text-foreground" data-testid="text-price">
                  ${listing.price.toLocaleString()}
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="mb-2 font-semibold text-foreground">Description</h3>
                  <p className="text-muted-foreground" data-testid="text-description">{listing.description}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-foreground">Condition:</span>
                    <Badge variant="secondary" data-testid="badge-condition">{listing.condition}</Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span data-testid="text-location">{listing.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span data-testid="text-time">Posted {timeAgo}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Seller</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium" data-testid="text-seller-name">{listing.sellerName}</p>
                      <p className="text-sm text-muted-foreground">{listing.location}</p>
                    </div>
                  </div>
                  <Link href={`/users/${listing.userId}`}>
                    <Button variant="outline" size="sm" data-testid="button-view-profile">
                      View Profile
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <ChatPanel listingId={listing.id} />
          </div>
        </div>
      </main>
    </div>
  );
}
