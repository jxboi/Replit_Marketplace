import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { insertListingSchema, type InsertListing } from "@shared/schema";
import { CATEGORIES } from "@/components/CategoryFilter";
import ImageUpload from "@/components/ImageUpload";
import NavBar from "@/components/NavBar";
import { queryClient } from "@/lib/queryClient";

const CONDITIONS = ["New", "Like New", "Good", "Fair", "Poor"];

export default function CreateListing() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const form = useForm<InsertListing>({
    resolver: zodResolver(insertListingSchema.extend({
      description: insertListingSchema.shape.description.optional().default(""),
      location: insertListingSchema.shape.location.optional().default(""),
      sellerName: insertListingSchema.shape.sellerName.optional().default("Anonymous"),
      sellerContact: insertListingSchema.shape.sellerContact.optional().default("Contact via marketplace"),
    })),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      category: "Other",
      condition: "Good",
      imageUrl: "",
      sellerName: "Anonymous",
      sellerContact: "Contact via marketplace",
      location: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertListing) => {
      let userId: string | undefined;
      
      try {
        const userResponse = await fetch(`/api/users?name=${encodeURIComponent(data.sellerName)}`);
        if (userResponse.ok) {
          const existingUser = await userResponse.json();
          userId = existingUser?.id;
        }
      } catch (error) {
        console.log("User not found, will create new user");
      }
      
      if (!userId) {
        const createUserResponse = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: data.sellerName }),
        });
        if (!createUserResponse.ok) throw new Error("Failed to create user");
        const newUser = await createUserResponse.json();
        userId = newUser.id;
      }
      
      const listingData = { ...data, userId };
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(listingData),
      });
      if (!response.ok) throw new Error("Failed to create listing");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/listings"] });
      toast({
        title: "Success!",
        description: "Your listing has been created.",
      });
      navigate("/");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create listing. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertListing) => {
    createMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate("/")}
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          data-testid="button-back"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to listings
        </button>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">List Your Item</CardTitle>
            <p className="text-sm text-muted-foreground">Just add a photo, name, and price</p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="imageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <ImageUpload value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          placeholder="What are you selling?"
                          className="h-12 text-base"
                          {...field}
                          data-testid="input-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-muted-foreground">$</span>
                          <Input
                            type="number"
                            placeholder="0"
                            className="h-12 pl-8 text-xl font-semibold"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-price"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder="Description (optional)"
                          className="min-h-20 resize-none text-base"
                          {...field}
                          data-testid="textarea-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full rounded-full h-12 text-base font-semibold"
                  disabled={createMutation.isPending}
                  data-testid="button-submit"
                >
                  {createMutation.isPending ? "Listing..." : "List Item"}
                </Button>

                <details className="text-sm">
                  <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                    More options
                  </summary>
                  <div className="mt-4 space-y-4 rounded-xl border p-4">
                    <FormField
                      control={form.control}
                      name="condition"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Condition</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-condition">
                                <SelectValue placeholder="Select condition" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {CONDITIONS.map((condition) => (
                                <SelectItem key={condition} value={condition}>
                                  {condition}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-category">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {CATEGORIES.filter(cat => cat !== "All").map((category) => (
                                <SelectItem key={category} value={category}>
                                  {category}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </details>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
