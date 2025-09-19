export interface DogBreed {
  id: number;
  name: string;
  temperament?: string;
  origin?: string;
  reference_image_id?: string;
  life_span?: string;
  bred_for?: string;
  breed_group?: string;
  image?: {
    id: string;
    width: number;
    height: number;
    url: number;
  };
}

export interface CatBreed {
  id: string;
  name: string;
  description?: string;
  temperament?: string;
  origin?: string;
  life_span?: string;
  reference_image_id?: string;
  image?: {
    id: string;
    width: number;
    height: number;
    url: string;
  };
}

export interface DogImage {
  id: string
  url: string
  width: number
  height: number
}

export interface CatImage {
  id: string
  url: string
  width: number
  height: number
}

const DOG_API_BASE = "https://api.thedogapi.com/v1";
const CAT_API_BASE = "https://api.thecatapi.com/v1";

// Fetch random dog breeds
export async function getRandomDogBreeds(limit = 10): Promise<DogBreed[]> {
  try {
    const response = await fetch(
      `${DOG_API_BASE}/breeds?limit=${limit}&page=0`
    );
    if (!response.ok) throw new Error("Failed to fetch dog breeds");

    const breeds: DogBreed[] = await response.json();

    // Fetch images for breeds that have reference_image_id
    const breedsWithImages = await Promise.all(
      breeds.map(async (breed) => {
        if (breed.reference_image_id) {
          try {
            const imageResponse = await fetch(
              `${DOG_API_BASE}/images/${breed.reference_image_id}`
            );
            if (imageResponse.ok) {
              const image = await imageResponse.json();
              return { ...breed, image };
            }
          } catch (error) {
            console.error(
              `Failed to fetch image for dog breed ${breed.name}:`,
              error
            );
          }
        }
        return breed;
      })
    );

    return breedsWithImages;
  } catch (error) {
    console.error("Error fetching dog breeds:", error);
    return [];
  }
}

// Fetch random cat breeds
export async function getRandomCatBreeds(limit = 10): Promise<CatBreed[]> {
  try {
    const response = await fetch(
      `${CAT_API_BASE}/breeds?limit=${limit}&page=0`
    );
    if (!response.ok) throw new Error("Failed to fetch cat breeds");

    const breeds: CatBreed[] = await response.json();

    // Fetch images for breeds that have reference_image_id
    const breedsWithImages = await Promise.all(
      breeds.map(async (breed) => {
        if (breed.reference_image_id) {
          try {
            const imageResponse = await fetch(
              `${CAT_API_BASE}/images/${breed.reference_image_id}`
            );
            if (imageResponse.ok) {
              const image = await imageResponse.json();
              return { ...breed, image };
            }
          } catch (error) {
            console.error(
              `Failed to fetch image for cat breed ${breed.name}:`,
              error
            );
          }
        }
        return breed;
      })
    );

    return breedsWithImages;
  } catch (error) {
    console.error("Error fetching cat breeds:", error);
    return [];
  }
}

// Fetch specific dog breed by ID
export async function getDogBreedById(id: string): Promise<DogBreed | null> {
  try {
    const response = await fetch(`${DOG_API_BASE}/breeds/${id}`);
    if (!response.ok) throw new Error("Failed to fetch dog breed");

    const breed: DogBreed = await response.json();

    // Fetch image if reference_image_id exists
    if (breed.reference_image_id) {
      try {
        const imageResponse = await fetch(
          `${DOG_API_BASE}/images/${breed.reference_image_id}`
        );
        if (imageResponse.ok) {
          const image = await imageResponse.json();
          breed.image = image;
        }
      } catch (error) {
        console.error(
          `Failed to fetch image for dog breed ${breed.name}:`,
          error
        );
      }
    }

    return breed;
  } catch (error) {
    console.error("Error fetching dog breed:", error);
    return null;
  }
}

// Fetch specific cat breed by ID
export async function getCatBreedById(id: string): Promise<CatBreed | null> {
  try {
    const response = await fetch(`${CAT_API_BASE}/breeds/${id}`);
    if (!response.ok) throw new Error("Failed to fetch cat breed");

    const breed: CatBreed = await response.json();

    // Fetch image if reference_image_id exists
    if (breed.reference_image_id) {
      try {
        const imageResponse = await fetch(
          `${CAT_API_BASE}/images/${breed.reference_image_id}`
        );
        if (imageResponse.ok) {
          const image = await imageResponse.json();
          breed.image = image;
        }
      } catch (error) {
        console.error(
          `Failed to fetch image for cat breed ${breed.name}:`,
          error
        );
      }
    }

    return breed;
  } catch (error) {
    console.error("Error fetching cat breed:", error);
    return null;
  }
}

// Fetch multiple images for a dog breed
export async function getDogBreedImages(
  breedId: string,
  limit = 8
): Promise<DogImage[]> {
  try {
    const response = await fetch(
      `${DOG_API_BASE}/images/search?breed_ids=${breedId}&limit=${limit}`
    );
    if (!response.ok) throw new Error("Failed to fetch dog breed images");

    return await response.json();
  } catch (error) {
    console.error("Error fetching dog breed images:", error);
    return [];
  }
}

// Fetch multiple images for a cat breed
export async function getCatBreedImages(
  breedId: string,
  limit = 8
): Promise<CatImage[]> {
  try {
    const response = await fetch(
      `${CAT_API_BASE}/images/search?breed_ids=${breedId}&limit=${limit}`
    );
    if (!response.ok) throw new Error("Failed to fetch cat breed images");

    return await response.json();
  } catch (error) {
    console.error("Error fetching cat breed images:", error);
    return [];
  }
}

// Search breeds by name
export async function searchBreeds(
  query: string
): Promise<{ dogs: DogBreed[]; cats: CatBreed[] }> {
  try {
    const [dogResponse, catResponse] = await Promise.all([
      fetch(`${DOG_API_BASE}/breeds/search?q=${encodeURIComponent(query)}`),
      fetch(`${CAT_API_BASE}/breeds/search?q=${encodeURIComponent(query)}`),
    ]);

    const dogs: DogBreed[] = dogResponse.ok ? await dogResponse.json() : [];
    const cats: CatBreed[] = catResponse.ok ? await catResponse.json() : [];

    return { dogs, cats };
  } catch (error) {
    console.error("Error searching breeds:", error);
    return { dogs: [], cats: [] };
  }
}
