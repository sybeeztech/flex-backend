// hostawayService.ts

import { hostawayClient } from '../utils/apiClient';
import { HostawayReview, HostawayListing, NormalizedReview } from '../types';
import mockData from '../data/mockData.json';

interface HostawayMockResponse {
  status: string;
  result: HostawayReview[];
}

interface HostawayListingsResponse {
  status: string;
  result: HostawayListing[];
}

export class HostawayService {
  private useMockData: boolean;

  constructor(useMockData: boolean = true) {
    this.useMockData = useMockData;
  }

  // Existing reviews methods
  async fetchReviews(): Promise<HostawayReview[]> {
    try {
      const response = await hostawayClient.get('/reviews');
      
      if (response.data.result.length === 0) { 
        return this.getMockReviews();
      }
      return response.data.result;
    } catch (error) {
      console.error('Hostaway API Error:', error);
      return this.getMockReviews();
    }
  }

  async fetchReviewById(reviewId: number): Promise<HostawayReview | null> {
    const reviews = await this.fetchReviews();
    return reviews.find(review => review.id === reviewId) || null;
  }

  async fetchReviewsByProperty(propertyId: string): Promise<HostawayReview[]> {
    const reviews = await this.fetchReviews();
    return reviews.filter(review => review.listingId === propertyId);
  }

  // New listings methods
  async fetchListings(): Promise<HostawayListing[]> {
    try {
      const response = await hostawayClient.get('/listings');
      
      // if (response.data.result.length === 0) { 
      //   return this.getMockListings();
      // }
      return response.data.result;
    } catch (error) {
      console.error('Hostaway Listings API Error:', error);
      return this.getMockListings();
    }
  }

  async fetchListingById(listingId: number): Promise<HostawayListing | null> {
    const listings = await this.fetchListings();
    return listings.find(listing => listing.id === listingId) || null;
  }

  private getMockReviews(): HostawayReview[] {
    const mockResponse = mockData as HostawayMockResponse;
    
    if (mockResponse.status === 'success') {
      return mockResponse.result;
    }
    
    console.warn('Mock reviews data structure is invalid, returning empty array');
    return [];
  }

  private getMockListings(): HostawayListing[] {
    // For now, return empty array - we'll add mock listings if needed
    console.warn('No mock listings available, returning empty array');
    return [];
  }
}