export interface TourismContent {
  id: string;
  imageUrl: string | null;
  name: string;
  location: string;
  category: string;
  durationMinutes: number;
  isWishlisted: boolean;
}
