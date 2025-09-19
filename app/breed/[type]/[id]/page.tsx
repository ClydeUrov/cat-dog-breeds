"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Loader2 } from "lucide-react"
import {
  getDogBreedById,
  getCatBreedById,
  getDogBreedImages,
  getCatBreedImages,
  type DogBreed,
  type CatBreed,
  type DogImage,
  type CatImage,
} from "@/lib/api"

export default function BreedDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { type, id } = params as { type: "dog" | "cat"; id: string }

  const [breed, setBreed] = useState<DogBreed | CatBreed | null>(null)
  const [images, setImages] = useState<(DogImage | CatImage)[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchBreedData = async () => {
      try {
        setLoading(true)
        setError(null)

        let breedData: DogBreed | CatBreed | null = null
        let breedImages: (DogImage | CatImage)[] = []

        if (type === "dog") {
          breedData = await getDogBreedById(id)
          if (breedData) {
            breedImages = await getDogBreedImages(id, 8)
          }
        } else if (type === "cat") {
          breedData = await getCatBreedById(id)
          if (breedData) {
            breedImages = await getCatBreedImages(id, 8)
          }
        }

        if (!breedData) {
          setError("Breed not found")
          return
        }

        setBreed(breedData)
        setImages(breedImages)
      } catch (err) {
        setError("Failed to fetch breed information")
        console.error("Error fetching breed data:", err)
      } finally {
        setLoading(false)
      }
    }

    if (type && id) {
      fetchBreedData()
    }
  }, [type, id])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
              <p className="text-muted-foreground">Loading breed information...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !breed) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <p className="text-destructive mb-4">{error || "Breed not found"}</p>
              <Button onClick={() => router.push("/")} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const isDog = type === "dog"
  const dogBreed = isDog ? (breed as DogBreed) : null
  const catBreed = !isDog ? (breed as CatBreed) : null

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Navigation */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>

        {/* Breed Header */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
            <Image
              src={
                    typeof breed.image?.url === "string"
                    ? breed.image.url
                    : `/placeholder.svg?height=400&width=600&query=${encodeURIComponent(
                        breed.name + " " + type
                        )}`
                }
              alt={`${breed.name} ${type}`}
              fill
              className="object-cover"
              priority
            />
          </div>

          <div className="flex flex-col justify-center">
            <div className="mb-4">
              <Badge variant="secondary" className="mb-2 capitalize">
                {type}
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">{breed.name}</h1>
            </div>

            <div className="space-y-4">
              {breed.origin && (
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Origin</h3>
                  <p className="text-muted-foreground">{breed.origin}</p>
                </div>
              )}

              {breed.life_span && (
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Life Span</h3>
                  <p className="text-muted-foreground">{breed.life_span}</p>
                </div>
              )}

              {breed.temperament && (
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Temperament</h3>
                  <p className="text-muted-foreground">{breed.temperament}</p>
                </div>
              )}

              {dogBreed?.bred_for && (
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Bred For</h3>
                  <p className="text-muted-foreground">{dogBreed.bred_for}</p>
                </div>
              )}

              {dogBreed?.breed_group && (
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Breed Group</h3>
                  <p className="text-muted-foreground">{dogBreed.breed_group}</p>
                </div>
              )}

              {catBreed?.description && (
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Description</h3>
                  <p className="text-muted-foreground text-pretty">{catBreed.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Image Gallery */}
        {images.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>More Photos of {breed.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div key={image.id || index} className="relative aspect-square rounded-lg overflow-hidden">
                    <Image
                      src={image.url || "/placeholder.svg"}
                      alt={`${breed.name} ${index + 1}`}
                      fill
                      className="object-cover hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {images.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No additional images available for this breed.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}