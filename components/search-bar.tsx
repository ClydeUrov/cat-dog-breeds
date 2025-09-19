"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import { type DogBreed, type CatBreed, searchBreeds } from "@/lib/api";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Search, X } from "lucide-react";
import { Input } from "./ui/input";
import Image from 'next/image';

interface SearchBarProps {
  onSearchResults: (results: { dogs: DogBreed[]; cats: CatBreed[] }) => void;
  onClearSearch: () => void;
}

export function SearchBar({ onSearchResults, onClearSearch }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{
    dogs: DogBreed[];
    cats: CatBreed[];
  }>({ dogs: [], cats: [] });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const searchTimeout = setTimeout(async () => {
      if (query.trim().length >= 2) {
        setIsSearching(true);
        try {
          const results = await searchBreeds(query.trim());
          setSuggestions(results);
          setShowSuggestions(true);
        } catch (error) {
          console.error("Search error:", error);
          setSuggestions({ dogs: [], cats: [] });
        } finally {
          setIsSearching(false);
        }
      } else {
        setSuggestions({ dogs: [], cats: [] });
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [query]);

  const handleSearch = async () => {
    if (query.trim().length >= 2) {
      setIsSearching(true);
      try {
        const results = await searchBreeds(query.trim());
        onSearchResults(results);
        setShowSuggestions(false);
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsSearching(false);
      }
    }
  };

  const handleClear = () => {
    setQuery("");
    setSuggestions({ dogs: [], cats: [] });
    setShowSuggestions(false);
    onClearSearch();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  type Suggestion = (DogBreed | CatBreed) & { type: "dog" | "cat" };

  const allSuggestions: Suggestion[] = [
    ...suggestions.dogs.map((breed) => ({ ...breed, type: "dog" as const })),
    ...suggestions.cats.map((breed) => ({ ...breed, type: "cat" as const })),
  ].slice(0, 6);

  return (
    <div ref={searchRef} className="relative w-full max-w-md mx-auto">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search for dog or cat breeds..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          onFocus={() => query.length >= 2 && setShowSuggestions(true)}
          className="pl-10 pr-20"
        />
        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-1">
          {query && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSearch}
            disabled={isSearching}
            className="h-6 px-2"
          >
            {isSearching ? "..." : "Go"}
          </Button>
        </div>
      </div>

      {/* Autocomplete Suggestions */}
      {showSuggestions && allSuggestions.length > 0 && (
        <Card className="absolute top-full left-0 right-0 mt-2 z-50 max-h-96 overflow-y-auto">
          <CardContent className="p-2">
            <div className="grid gap-2">
              {allSuggestions.map((breed) => (
                <div
                  key={`${breed.type}-${breed.id}`}
                  className="flex items-center gap-3 p-2 rounded-md hover:bg-accent cursor-pointer transition-colors"
                  onClick={() => {
                    onSearchResults({
                      dogs: breed.type === "dog" ? [breed as DogBreed] : [],
                      cats: breed.type === "cat" ? [breed as CatBreed] : [],
                    });
                    setShowSuggestions(false);
                    setQuery(breed.name);
                  }}
                >
                  <div className="w-12 h-12 relative rounded-md overflow-hidden flex-shrink-0">
                    <Image
                        src={
                            breed.image?.url ||
                            breed.reference_image_id
                                ? breed.type === "dog"
                                ? `https://cdn2.thedogapi.com/images/${breed.reference_image_id}.jpg`
                                : `https://cdn2.thecatapi.com/images/${breed.reference_image_id}.jpg`
                                : `/placeholder.svg?height=48&width=48&query=${encodeURIComponent(
                                    `${breed.name} ${breed.type}`
                                )}`
                        }
                        alt={`${breed.name} ${breed.type}`}
                        fill
                        className="object-cover"
                        sizes="48px"
                        loading="lazy"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{breed.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {breed.type}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Results */}
      {showSuggestions &&
        query.length >= 2 &&
        allSuggestions.length === 0 &&
        !isSearching && (
          <Card className="absolute top-full left-0 right-0 mt-2 z-50">
            <CardContent className="p-4 text-center">
              <p className="text-sm text-muted-foreground">
                No breeds found matching &quot;{query}&quot;
              </p>
            </CardContent>
          </Card>
        )}
    </div>
  );
}
