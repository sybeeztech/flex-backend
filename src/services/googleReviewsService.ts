// services/googleReviewsService.ts
import { googleClient } from '../utils/apiClient';

export interface GooglePlaceResult {
  place_id: string;
  name: string;
  formatted_address: string;
  rating?: number;
  user_ratings_total?: number;
  reviews?: GoogleReview[];
}

export interface GoogleReview {
  author_name: string;
  rating: number;
  relative_time_description: string;
  time: number;
  text: string;
  language?: string;
}

export class GoogleReviewsService {
  async getGoogleReviewsForProperty(propertyId: Number, propertyName: string, address: string): Promise<GoogleReview[] | null> {
    try {
      console.log(`Searching Google reviews for: ${propertyName} at ${address}`);
      
      // Try searching with property name and address first
      const searchQuery = `${propertyName} ${address}`;
      
      // Search for places
      const searchResponse = await googleClient.post('/places:searchText', {},{
        headers: {
          'X-Goog-FieldMask': 'places.id,places.displayName,places.types'
        },
        params: {
          textQuery: searchQuery,
          includedType: 'lodging' // Array of types
        },
        
      });
      console.log(searchResponse.data.places)

      if (!searchResponse.data?.places || searchResponse.data?.places?.length === 0) {
        console.log('No Google Places results found');
        return null;
      }

      // Take the first result (most relevant)
      const place = searchResponse.data.places[0];
      console.log(`Found place: ${place.name} at ${place.formatted_address}`);

      // Get place details including reviews
      const detailsResponse = await googleClient.get(`/places/${place.id}`, {
        headers: {
          'X-Goog-FieldMask': 'reviews,displayName'
        },
        
      });

      const placeDetails = detailsResponse.data;
      console.log(placeDetails)
      
      if (!placeDetails.reviews || placeDetails.reviews?.length === 0) {
        console.log('No reviews found for this place');
        return null;
      }

      console.log(`Found ${placeDetails.reviews.length} reviews`);

      // Convert Google reviews to your format
    return placeDetails.reviews.map((review: any) => ({
      id: Math.floor(1000 + Math.random() * 9000),
      guestName: review.authorAttribution.displayName,
      rating: review.rating,
      relative_time_description: review.relativePublishTimeDescription,
      propertyName: propertyName, // Add display name here
      submittedAt: new Date(review.publishTime).getTime(),
      reviewText: review?.text?.text, // This is the actual review text
      channel:'Google',
     
    }));

    
    } catch (error) {
      console.error('Error fetching Google reviews:', error);
      return null;
    }
  }

  // Simple batch processing
  async getGoogleReviewsForProperties(properties: Array<{id: number, name: string, address: string}>): Promise<Map<number, GoogleReview[]>> {
    const results = new Map<number, GoogleReview[]>();
    
    for (const property of properties) {
      try {
        const reviews = await this.getGoogleReviewsForProperty(property.id, property.name, property.address);
        if (reviews && reviews.length > 0) {
          results.set(property.id, reviews);
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Error fetching reviews for property ${property.id}:`, error);
      }
    }
    
    return results;
  }
}