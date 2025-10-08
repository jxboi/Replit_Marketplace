import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Star, 
  Package, 
  Edit, 
  Save, 
  X, 
  User as UserIcon,
  MessageSquare
} from "lucide-react";
import { Link } from "wouter";
import type { User, Listing, Review } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertReviewSchema } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";

const reviewFormSchema = insertReviewSchema.omit({ userId: true });
type ReviewFormData = z.infer<typeof reviewFormSchema>;

export default function UserProfile() {
  const [, params] = useRoute("/users/:id");
  const userId = params?.id;
  const [isEditing, setIsEditing] = useState(false);
  const [editedBio, setEditedBio] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);
  const { toast } = useToast();

  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
  });

  const { data: listings = [], isLoading: listingsLoading } = useQuery<Listing[]>({
    queryKey: ["/api/users", userId, "listings"],
    enabled: !!userId,
  });

  const { data: reviews = [], isLoading: reviewsLoading } = useQuery<Review[]>({
    queryKey: ["/api/users", userId, "reviews"],
    enabled: !!userId,
  });

  const updateUserMutation = useMutation({
    mutationFn: async (data: { bio: string }) => {
      return await apiRequest("PATCH", `/api/users/${userId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId] });
      setIsEditing(false);
      toast({ title: "Profile updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update profile", variant: "destructive" });
    },
  });

  const form = useForm<ReviewFormData>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      reviewerName: "",
      rating: 5,
      comment: "",
    },
  });

  const createReviewMutation = useMutation({
    mutationFn: async (data: ReviewFormData) => {
      return await apiRequest("POST", `/api/users/${userId}/reviews`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "reviews"] });
      setShowReviewForm(false);
      form.reset();
      toast({ title: "Review posted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to post review", variant: "destructive" });
    },
  });

  const handleEditBio = () => {
    setEditedBio(user?.bio || "");
    setIsEditing(true);
  };

  const handleSaveBio = () => {
    updateUserMutation.mutate({ bio: editedBio });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedBio("");
  };

  const onSubmitReview = (data: ReviewFormData) => {
    createReviewMutation.mutate(data);
  };

  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  if (userLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold">User not found</h2>
          <Link href="/">
            <Button variant="outline" data-testid="button-back-home">Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <Card data-testid="card-user-header">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <Avatar className="h-24 w-24 flex-shrink-0" data-testid="avatar-user">
                <AvatarImage src={user.photoUrl} alt={user.name} />
                <AvatarFallback className="text-2xl">
                  {user.photoUrl ? <UserIcon className="h-12 w-12" /> : user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-4">
                <div>
                  <h1 className="text-3xl font-bold" data-testid="text-user-name">{user.name}</h1>
                  <div className="flex items-center gap-2 mt-2">
                    {reviews.length > 0 && (
                      <div className="flex items-center gap-1" data-testid="div-rating">
                        <Star className="h-5 w-5 fill-primary text-primary" />
                        <span className="font-semibold">{averageRating.toFixed(1)}</span>
                        <span className="text-muted-foreground text-sm">
                          ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
                        </span>
                      </div>
                    )}
                    <Badge variant="secondary">
                      <Package className="h-3 w-3 mr-1" />
                      {listings.length} {listings.length === 1 ? "listing" : "listings"}
                    </Badge>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-muted-foreground">About</h3>
                    {!isEditing && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={handleEditBio}
                        data-testid="button-edit-bio"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  
                  {isEditing ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editedBio}
                        onChange={(e) => setEditedBio(e.target.value)}
                        placeholder="Tell us about yourself..."
                        className="min-h-20"
                        data-testid="textarea-bio"
                      />
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          onClick={handleSaveBio}
                          disabled={updateUserMutation.isPending}
                          data-testid="button-save-bio"
                        >
                          <Save className="h-4 w-4 mr-1" />
                          Save
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={handleCancelEdit}
                          data-testid="button-cancel-edit"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground" data-testid="text-bio">
                      {user.bio || "No bio yet"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-lg">Listings</CardTitle>
              <Package className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {listingsLoading ? (
                <div className="text-sm text-muted-foreground text-center py-8">
                  Loading listings...
                </div>
              ) : listings.length === 0 ? (
                <div className="text-sm text-muted-foreground text-center py-8">
                  No listings yet
                </div>
              ) : (
                <div className="space-y-3" data-testid="div-listings">
                  {listings.map((listing) => (
                    <Link key={listing.id} href={`/listing/${listing.id}`}>
                      <div 
                        className="flex gap-3 p-3 rounded-lg border hover-elevate active-elevate-2 cursor-pointer"
                        data-testid={`listing-${listing.id}`}
                      >
                        <img
                          src={listing.imageUrl}
                          alt={listing.title}
                          className="w-16 h-16 object-cover rounded-md flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm truncate">{listing.title}</h4>
                          <p className="text-lg font-bold text-primary">${listing.price}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-lg">Reviews</CardTitle>
              <div className="flex items-center gap-2">
                {!showReviewForm && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setShowReviewForm(true)}
                    data-testid="button-add-review"
                  >
                    <MessageSquare className="h-4 w-4 mr-1" />
                    Add Review
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {showReviewForm && (
                <div className="mb-4 p-4 border rounded-lg" data-testid="div-review-form">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmitReview)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="reviewerName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Your Name</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Enter your name" 
                                {...field} 
                                data-testid="input-reviewer-name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="rating"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rating</FormLabel>
                            <FormControl>
                              <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => field.onChange(star)}
                                    className="focus:outline-none"
                                    data-testid={`button-star-${star}`}
                                  >
                                    <Star
                                      className={`h-6 w-6 ${
                                        star <= field.value
                                          ? "fill-primary text-primary"
                                          : "text-muted-foreground"
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="comment"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Comment</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Share your experience..."
                                {...field}
                                data-testid="textarea-review-comment"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex gap-2">
                        <Button 
                          type="submit" 
                          disabled={createReviewMutation.isPending}
                          data-testid="button-submit-review"
                        >
                          Post Review
                        </Button>
                        <Button 
                          type="button" 
                          variant="outline"
                          onClick={() => setShowReviewForm(false)}
                          data-testid="button-cancel-review"
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              )}

              {reviewsLoading ? (
                <div className="text-sm text-muted-foreground text-center py-8">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="text-sm text-muted-foreground text-center py-8">
                  No reviews yet
                </div>
              ) : (
                <div className="space-y-4" data-testid="div-reviews">
                  {reviews.map((review) => (
                    <div key={review.id} className="space-y-2" data-testid={`review-${review.id}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{review.reviewerName}</span>
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.rating
                                    ? "fill-primary text-primary"
                                    : "text-muted-foreground"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{review.comment}</p>
                      {reviews.indexOf(review) < reviews.length - 1 && (
                        <Separator className="mt-4" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
