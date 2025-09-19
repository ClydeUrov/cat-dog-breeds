'use client'

import { useEffect, useState } from 'react';
import { SearchBar } from '@/components/search-bar';
import { CatBreed, DogBreed, getRandomCatBreeds, getRandomDogBreeds } from '@/lib/api';
import Image from "next/image";
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { BreedCard } from '@/components/breed-card';

export default function Home() {
  const [dogBreeds, setDogBreeds] = useState<DogBreed[]>([])
  const [catBreeds, setCatBreeds] = useState<CatBreed[]>([])
  const [filteredDogs, setFilteredDogs] = useState<DogBreed[]>([])
  const [filteredCats, setFilteredCats] = useState<CatBreed[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSearchActive, setIsSearchActive] = useState(false)

  const fetchBreeds = async () => {
    try {
      setLoading(true)
      setError(null)

      const [dogs, cats] = await Promise.all([getRandomDogBreeds(8), getRandomCatBreeds(8)])

      setDogBreeds(dogs)
      setCatBreeds(cats)

      // Reset search when fetching new breeds
      if (!isSearchActive) {
        setFilteredDogs([])
        setFilteredCats([])
      }
    } catch (err) {
      setError("Failed to fetch breeds. Please try again.")
      console.error("Error fetching breeds:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBreeds()
  }, [])

    // Use filtered results if search is active, otherwise use all breeds
  const displayDogs = isSearchActive ? filteredDogs : dogBreeds
  const displayCats = isSearchActive ? filteredCats : catBreeds

  // Combine and shuffle breeds for display
  const allBreeds = [
    ...displayDogs.map((breed) => ({ ...breed, type: "dog" as const })),
    ...displayCats.map((breed) => ({ ...breed, type: "cat" as const })),
  ].sort(() => Math.random() - 0.5)

  console.log(allBreeds);

  const handleSearchResults = (results: { dogs: DogBreed[]; cats: CatBreed[] }) => {
    setFilteredDogs(results.dogs)
    setFilteredCats(results.cats)
    setIsSearchActive(true)
  }

  const handleClearSearch = () => {
    setFilteredDogs([])
    setFilteredCats([])
    setIsSearchActive(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
              <p className="text-muted-foreground">Loading adorable pets...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <p className="text-destructive mb-4">{error}</p>
              <Button onClick={fetchBreeds}>Try Again</Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4 text-balance">
            Discover Amazing Pet Breeds
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty mb-8">
            Explore a curated collection of dog and cat breeds from around the world. Click on any breed to learn more
            about their characteristics and see beautiful photos.
          </p>

          <div className="mb-6">
            <SearchBar onSearchResults={handleSearchResults} onClearSearch={handleClearSearch} />
          </div>

          <div className="flex justify-center gap-4">
            <Button onClick={fetchBreeds} variant="outline">
              Refresh Breeds
            </Button>
            {isSearchActive && (
              <Button onClick={handleClearSearch} variant="secondary">
                Clear Search
              </Button>
            )}
          </div>
        </div>
      {isSearchActive && (
        <div className="mb-6 text-center">
          <p className="text-muted-foreground">
            Found {allBreeds.length} breed{allBreeds.length !== 1 ? "s" : ""} matching your search
          </p>
        </div>
      )}

      {/* Breeds Grid */}
        {allBreeds.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {allBreeds.map((breed) => (
              <BreedCard key={`${breed.type}-${breed.id}`} breed={breed} type={breed.type} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {isSearchActive
                ? "No breeds found matching your search."
                : "No breeds found. Please try refreshing the page."}
            </p>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-border text-center">
          <p className="text-muted-foreground">
            Data provided by{" "}
            <a
              href="https://thedogapi.com"
              className="text-primary hover:underline"
              target="_blank"
              rel="noreferrer noopener"
            >
              The Dog API
            </a>{" "}
            and{" "}
            <a
              href="https://thecatapi.com"
              className="text-primary hover:underline"
              target="_blank"
              rel="noreferrer noopener"
            >
              The Cat API
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
