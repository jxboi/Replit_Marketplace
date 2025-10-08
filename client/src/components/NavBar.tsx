import { Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";

interface NavBarProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
  showSearch?: boolean;
}

export default function NavBar({ onSearch, searchQuery = "", showSearch = true }: NavBarProps) {
  return (
    <nav className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/">
            <a className="text-xl font-semibold text-foreground" data-testid="link-home">
              Marketplace
            </a>
          </Link>

          {showSearch && (
            <div className="hidden flex-1 max-w-md sm:block">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search for items..."
                  className="h-10 rounded-full bg-muted pl-11 pr-4 border-0 focus-visible:ring-2"
                  value={searchQuery}
                  onChange={(e) => onSearch?.(e.target.value)}
                  data-testid="input-search"
                />
              </div>
            </div>
          )}

          <Link href="/create">
            <a data-testid="link-create">
              <Button className="rounded-full" data-testid="button-sell">
                <Plus className="mr-2 h-4 w-4" />
                Sell
              </Button>
            </a>
          </Link>
        </div>

        {showSearch && (
          <div className="pb-3 sm:hidden">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search for items..."
                className="h-10 rounded-full bg-muted pl-11 pr-4 border-0 focus-visible:ring-2"
                value={searchQuery}
                onChange={(e) => onSearch?.(e.target.value)}
                data-testid="input-search-mobile"
              />
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
