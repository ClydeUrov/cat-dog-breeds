"use client"

import type React from "react"
import { type DogBreed, type CatBreed } from "@/lib/api"
import Link from 'next/link'
import { Card, CardContent } from './ui/card'
import Image from 'next/image'


interface BreedCardProps {
    breed: DogBreed | CatBreed
    type: "dog" | "cat"
}

export function BreedCard({ breed, type }: BreedCardProps) {
    const breedId = typeof breed.id === "string" ? breed.id : breed.id.toString();

    const imageUrl: string =
    typeof breed.image?.url === "string"
        ? breed.image.url
        : `/placeholder.svg?height=300&width=400&query=${encodeURIComponent(
            breed.name + " " + type
        )}`;
    return (
        <Link href={`/breed/${type}/${breedId}`} className="block">
            <Card className="group cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105 h-full">
                <CardContent className="p-0 h-full flex flex-col">
                <div className="relative aspect-[4/3] overflow-hidden rounded-t-lg">
                    <Image
                        src={imageUrl || "/placeholder.svg"}
                        alt={`${breed.name} ${type}`}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-110"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        loading="lazy"
                    />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                    <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {breed.name}
                    </h3>
                    <p className="text-sm text-muted-foreground capitalize mt-1">{type}</p>
                    </div>
                    {breed.temperament && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                        {breed.temperament.split(",").slice(0, 3).join(", ")}
                    </p>
                    )}
                </div>
                </CardContent>
            </Card>
        </Link>
    )
}