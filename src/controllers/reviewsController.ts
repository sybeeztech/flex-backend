// reviewsController.ts
import { Request, Response } from 'express';
import { HostawayService } from '../services/hostawayService';
import { ReviewNormalizationService } from '../services/reviewNormalizationService';
import { ReviewStorageService } from '../services/reviewStorageService';
import { ApiResponse } from '../types';
import { GoogleReviewsService } from '../services/googleReviewsService';

export class ReviewsController {
  private hostawayService: HostawayService;
  private reviewStorage: ReviewStorageService;
  private googleReviewsService: GoogleReviewsService;
  private googleReviewsStorage: Map<number, any[]> = new Map(); // Simple storage for Google reviews
  private googleReviewsCache: { data: any[], lastFetched: Date } | null = null;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes cache

  constructor() {
    this.hostawayService = new HostawayService(false);
    this.reviewStorage = ReviewStorageService.getInstance();
    this.googleReviewsService = new GoogleReviewsService();
  }

  getReviews = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        propertyId,
        channel,
        minRating,
        maxRating,
        status,
        isApproved,
        search,
        includeGoogle,
        sortBy = 'submittedAt',
        sortOrder = 'desc',
        page = '1',
        limit = '20',
      } = req.query;

      console.log('Fetching reviews with includeGoogle:', includeGoogle);

      // Fetch reviews from Hostaway
      const hostawayReviews = await this.hostawayService.fetchReviews();
      
      // Normalize Hostaway reviews
      let allReviews = hostawayReviews.map(review => {
        const normalized = ReviewNormalizationService.normalizeReview(review);
        return {
          ...normalized,
          isApproved: this.reviewStorage.getReviewApproval(review.id),
          source: 'hostaway' as const
        };
      });

      // Include Google reviews if requested or if it's the first load
      if (includeGoogle === 'true' || includeGoogle === undefined) {
        try {
          const googleReviews = await this.fetchAllGoogleReviews();
          console.log('Google reviews found:', googleReviews.length);
          allReviews = [...allReviews, ...googleReviews];
        } catch (error) {
          console.error('Error fetching Google reviews:', error);
          // Continue with Hostaway reviews only
        }
      }

      // Apply filters and sorting
      const filteredReviews = ReviewNormalizationService.filterAndSortReviews(
        allReviews,
        {
          propertyId: propertyId as string,
          channel: channel as string,
          minRating: minRating ? Number(minRating) : undefined,
          maxRating: maxRating ? Number(maxRating) : undefined,
          status: status as string,
          isApproved: isApproved ? isApproved === 'true' : undefined,
          searchTerm: search as string,
        },
        sortBy as string,
        sortOrder as 'asc' | 'desc'
      );

      // Pagination
      const pageNum = Math.max(1, parseInt(page as string));
      const limitNum = Math.min(100, Math.max(1, parseInt(limit as string)));
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;
      const paginatedReviews = filteredReviews.slice(startIndex, endIndex);

      const response: ApiResponse<any> = {
        status: 'success',
        data: paginatedReviews,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: filteredReviews.length,
          totalPages: Math.ceil(filteredReviews.length / limitNum),
        },
      };

      res.json(response);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch reviews',
      });
    }
  };

  getReviewById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const review = await this.hostawayService.fetchReviewById(Number(id));
      
      if (!review) {
        res.status(404).json({
          status: 'error',
          message: 'Review not found',
        });
        return;
      }

      const normalizedReview = ReviewNormalizationService.normalizeReview(review);
      // Add the stored approval status
      const reviewWithApproval = {
        ...normalizedReview,
        isApproved: this.reviewStorage.getReviewApproval(review.id)
      };
      
      const response: ApiResponse<any> = {
        status: 'success',
        data: reviewWithApproval,
      };

      res.json(response);
    } catch (error) {
      console.error('Error fetching review:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch review',
      });
    }
  };

  updateReviewApproval = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { isApproved } = req.body;

      // Validate input
      if (typeof isApproved !== 'boolean') {
        res.status(400).json({
          status: 'error',
          message: 'isApproved must be a boolean value',
        });
        return;
      }

      // Store the approval status
      this.reviewStorage.updateReviewApproval(Number(id), isApproved);
      
      const response: ApiResponse<any> = {
        status: 'success',
        message: `Review ${id} approval status updated to ${isApproved}`,
        data: { 
          id: Number(id), 
          isApproved,
          updatedAt: new Date().toISOString()
        },
      };

      res.json(response);
    } catch (error) {
      console.error('Error updating review:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to update review',
      });
    }
  };

  // getReviewsSummary = async (req: Request, res: Response): Promise<void> => {
  //   try {
  //     const hostawayReviews = await this.hostawayService.fetchReviews();
      
  //     // Normalize reviews and add approval status
  //     const normalizedReviews = hostawayReviews.map(review => {
  //       const normalized = ReviewNormalizationService.normalizeReview(review);
  //       return {
  //         ...normalized,
  //         isApproved: this.reviewStorage.getReviewApproval(review.id)
  //       };
  //     });

  //     const totalReviews = normalizedReviews.length;
  //     const approvedReviews = normalizedReviews.filter(r => r.isApproved).length;
  //     const ratingsWithValues = normalizedReviews.filter(r => r.rating !== null);
  //     const averageRating = ratingsWithValues.length > 0 
  //       ? ratingsWithValues.reduce((sum, r) => sum + (r.rating || 0), 0) / ratingsWithValues.length 
  //       : 0;

  //     const channelBreakdown = normalizedReviews.reduce((acc, review) => {
  //       acc[review.channel] = (acc[review.channel] || 0) + 1;
  //       return acc;
  //     }, {} as Record<string, number>);

  //     const response: ApiResponse<any> = {
  //       status: 'success',
  //       data: {
  //         totalReviews,
  //         approvedReviews,
  //         approvalRate: Number(((approvedReviews / totalReviews) * 100).toFixed(1)),
  //         averageRating: Number(averageRating.toFixed(1)),
  //         averageRating5Point: ReviewNormalizationService.convertTo5PointScale(averageRating),
  //         channelBreakdown,
  //       },
  //     };

  //     res.json(response);
  //   } catch (error) {
  //     console.error('Error fetching reviews summary:', error);
  //     res.status(500).json({
  //       status: 'error',
  //       message: 'Failed to fetch reviews summary',
  //     });
  //   }
  // };

  // New method to sync Google reviews
  
  
  syncGoogleReviews = async (req: Request, res: Response): Promise<void> => {
    try {
      const { propertyId } = req.params;

      // Get property details from Hostaway listings
      const property = await this.getPropertyDetails(Number(propertyId));
      
      if (!property) {
        res.status(404).json({
          status: 'error',
          message: 'Property not found',
        });
        return;
      }

      console.log(`Fetching Google reviews for property: ${property.name}, ${property.address}`);

      const googleReviews = await this.googleReviewsService.getGoogleReviewsForProperty(
        Number(propertyId),
        property.name,
        property.address
      );

      if (!googleReviews) {
        res.status(404).json({
          status: 'error',
          message: 'No Google reviews found for this property',
        });
        return;
      }

      // Store Google reviews directly
      this.googleReviewsStorage.set(Number(propertyId), googleReviews);

      const response: ApiResponse<any> = {
        status: 'success',
        message: `Successfully synced ${googleReviews.length} Google reviews`,
        data: {
          propertyId: Number(propertyId),
          reviewsCount: googleReviews.length,
          reviews: googleReviews.slice(0, 5) // Return first 5 as sample
        },
      };

      res.json(response);
    } catch (error) {
      console.error('Error syncing Google reviews:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to sync Google reviews',
      });
    }
  };

  // Method to get Google reviews for a specific property
  getGoogleReviewsForProperty = async (req: Request, res: Response): Promise<void> => {
    try {
      const { propertyId } = req.params;

      // Get property details from Hostaway listings
      const property = await this.getPropertyDetails(Number(propertyId));
      
      if (!property) {
        res.status(404).json({
          status: 'error',
          message: 'Property not found',
        });
        return;
      }

      console.log(`Fetching Google reviews for property: ${property.name}, ${property.address}`);

      // Fetch directly from Google API
      const googleReviews = await this.googleReviewsService.getGoogleReviewsForProperty(
        Number(propertyId),
        property.name,
        property.address
      );

      if (!googleReviews || googleReviews.length === 0) {
        res.status(404).json({
          status: 'error',
          message: 'No Google reviews found for this property',
        });
        return;
      }

      // Store the fetched reviews directly
      this.googleReviewsStorage.set(Number(propertyId), googleReviews);

      const response: ApiResponse<any> = {
        status: 'success',
        data: {
          propertyId: Number(propertyId),
          reviews: googleReviews,
          source: 'google_api'
        },
      };

      res.json(response);
    } catch (error) {
      console.error('Error fetching Google reviews:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch Google reviews',
      });
    }
  };

  // Implement the missing methods
  private async getPropertyDetails(propertyId: number): Promise<{name: string; address: string} | null> {
    try {
      // Fetch listings from Hostaway API
      const listings = await this.hostawayService.fetchListings();
      const property = listings.find(listing => listing.id === propertyId);
      
      if (!property) {
        console.log(`Property ${propertyId} not found in listings`);
        return null;
      }

      return {
        name: property.name || `Property ${propertyId}`,
        address: property.address || `${propertyId} Unknown Address`
      };
    } catch (error) {
      console.error('Error fetching property details:', error);
      return null;
    }
  }

  // New method to fetch all Google reviews for all properties
 // Replace the fetchAllGoogleReviews method:
private async fetchAllGoogleReviews(): Promise<any[]> {
  try {
    // Check cache first, but always update approval status
    if (this.googleReviewsCache && 
        Date.now() - this.googleReviewsCache.lastFetched.getTime() < this.CACHE_DURATION) {
      console.log(`Returning ${this.googleReviewsCache.data.length} cached Google reviews`);
      // Update approval status from current storage
      const updatedReviews = this.googleReviewsCache.data.map(review => ({
        ...review,
        isApproved: this.reviewStorage.getReviewApproval(review.id)
      }));
      return updatedReviews;
    }

    const allGoogleReviews: any[] = [];
    
    // Get all stored Google reviews from our simple storage
    this.googleReviewsStorage.forEach((reviews, propertyId) => {
      const reviewsWithProperty = reviews.map((review: any) => ({
        ...review,
        propertyId: propertyId.toString(),
        source: 'google',
        // Use the review's own ID that was generated during mapping
        isApproved: this.reviewStorage.getReviewApproval(review.id)
      }));
      allGoogleReviews.push(...reviewsWithProperty);
    });

    // If no stored reviews, try to fetch for a few properties
    if (allGoogleReviews.length === 0) {
      console.log('No stored Google reviews found, fetching for first few properties...');
      const listings = await this.hostawayService.fetchListings();
      
      // Limit to first 3 properties to avoid rate limiting
      for (const listing of listings.slice(0, 3)) {
        try {
          const googleReviews = await this.googleReviewsService.getGoogleReviewsForProperty(
            listing.id,
            listing.name,
            listing.address
          );
          
          if (googleReviews && googleReviews.length > 0) {
            // Store the reviews
            this.googleReviewsStorage.set(listing.id, googleReviews);
            
            // Add to result - use the IDs that were already generated
            const reviewsWithProperty = googleReviews.map((review: any) => ({
              ...review,
              propertyId: listing.id.toString(),
              source: 'google',
              isApproved: this.reviewStorage.getReviewApproval(review.id) // Use the review's ID
            }));
            allGoogleReviews.push(...reviewsWithProperty);
          }

          // Small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error) {
          console.error(`Error fetching Google reviews for property ${listing.id}:`, error);
          // Continue with next property
        }
      }
    }

    // Update cache - but don't cache approval status, we'll update it on retrieval
    this.googleReviewsCache = {
      data: allGoogleReviews.map(review => ({
        ...review,
        isApproved: false // Reset approval status in cache
      })),
      lastFetched: new Date()
    };

    console.log(`Returning ${allGoogleReviews.length} Google reviews`);
    return allGoogleReviews;
  } catch (error) {
    console.error('Error in fetchAllGoogleReviews:', error);
    return [];
  }
}

  // Simple storage method (no cache logic)
  private storeGoogleReviews(propertyId: number, reviews: any[]): void {
    this.googleReviewsStorage.set(propertyId, reviews);
    console.log(`Stored ${reviews.length} Google reviews for property ${propertyId}`);
  }

  getReviewsSummary = async (req: Request, res: Response): Promise<void> => {
    try {
      // const { includeGoogle } = req.query;
      
      // Fetch reviews from Hostaway
      const hostawayReviews = await this.hostawayService.fetchReviews();
      
      // Normalize Hostaway reviews and add approval status
      const normalizedHostawayReviews = hostawayReviews.map(review => {
        const normalized = ReviewNormalizationService.normalizeReview(review);
        return {
          ...normalized,
          isApproved: this.reviewStorage.getReviewApproval(review.id),
          source: 'hostaway' as const
        };
      });
  
      let allReviews = [...normalizedHostawayReviews];
  
      // Include Google reviews if requested
      // if (includeGoogle === 'true') {
        try {
          const googleReviews = await this.fetchAllGoogleReviews();
          console.log('Including Google reviews in summary:', googleReviews.length);
          allReviews = [...allReviews, ...googleReviews];
        } catch (error) {
          console.error('Error fetching Google reviews for summary:', error);
          // Continue with Hostaway reviews only
        }
      // }
  
      // Calculate summary statistics including both sources
      const totalReviews = allReviews.length;
      const approvedReviews = allReviews.filter(r => r.isApproved).length;
      const ratingsWithValues = allReviews.filter(r => r.rating !== null);
      const averageRating = ratingsWithValues.length > 0 
        ? ratingsWithValues.reduce((sum, r) => sum + (r.rating || 0), 0) / ratingsWithValues.length 
        : 0;
  
      // Channel breakdown including Google
      const channelBreakdown = allReviews.reduce((acc, review) => {
        acc[review.channel] = (acc[review.channel] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
  
      // Source breakdown (Hostaway vs Google)
      const sourceBreakdown = allReviews.reduce((acc, review) => {
        const source = (review as any).source || 'hostaway'; // Default to hostaway for backward compatibility
        acc[source] = (acc[source] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
  
      // Rating distribution
      const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      allReviews.forEach(review => {
        if (review.rating !== null) {
          const rating5Point = ReviewNormalizationService.convertTo5PointScale(review.rating);
          if (rating5Point >= 1 && rating5Point <= 5) {
            ratingDistribution[rating5Point as keyof typeof ratingDistribution]++;
          }
        }
      });
  
      // Recent reviews (last 5)
      const recentReviews = allReviews
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
        .slice(0, 5);
  
      const response: ApiResponse<any> = {
        status: 'success',
        data: {
          totalReviews,
          approvedReviews,
          approvalRate: totalReviews > 0 ? Number(((approvedReviews / totalReviews) * 100).toFixed(1)) : 0,
          averageRating: Number(averageRating.toFixed(1)),
          averageRating5Point: ReviewNormalizationService.convertTo5PointScale(averageRating),
          channelBreakdown,
          sourceBreakdown,
          ratingDistribution,
          recentReviews: recentReviews.map(review => ({
            id: review.id,
            guestName: review.guestName,
            rating: review.rating,
            rating5Point: review.rating5Point,
            reviewText: review.reviewText?.substring(0, 100) + (review.reviewText?.length > 100 ? '...' : ''),
            channel: review.channel,
            source: (review as any).source || 'hostaway',
            submittedAt: review.submittedAt,
            isApproved: review.isApproved
          })),
          // Property-wise breakdown
          propertiesBreakdown: this.calculatePropertiesBreakdown(allReviews),
          // Trend analysis (simplified - compares last 30 days vs previous 30 days)
          trend: await this.calculateTrendAnalysis(allReviews),
        },
      };
  
      res.json(response);
    } catch (error) {
      console.error('Error fetching reviews summary:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch reviews summary',
      });
    }
  };
  
  // Helper method to calculate breakdown by property
  private calculatePropertiesBreakdown(reviews: any[]): Record<string, any> {
    const propertiesMap: Record<string, any> = {};
    
    reviews.forEach(review => {
      const propertyId = review.propertyId;
      
      if (!propertiesMap[propertyId]) {
        propertiesMap[propertyId] = {
          propertyId,
          propertyName: review.propertyName,
          totalReviews: 0,
          approvedReviews: 0,
          averageRating: 0,
          ratingSum: 0,
          ratingCount: 0,
          channels: {} as Record<string, number>,
          sources: {} as Record<string, number>
        };
      }
      
      const property = propertiesMap[propertyId];
      property.totalReviews++;
      
      if (review.isApproved) {
        property.approvedReviews++;
      }
      
      if (review.rating !== null) {
        property.ratingSum += review.rating;
        property.ratingCount++;
        property.averageRating = property.ratingCount > 0 ? property.ratingSum / property.ratingCount : 0;
      }
      
      // Channel breakdown
      property.channels[review.channel] = (property.channels[review.channel] || 0) + 1;
      
      // Source breakdown
      const source = (review as any).source || 'hostaway';
      property.sources[source] = (property.sources[source] || 0) + 1;
    });
    
    // Convert to array and calculate final averages
    return Object.values(propertiesMap).map((property: any) => ({
      ...property,
      approvalRate: property.totalReviews > 0 ? Number(((property.approvedReviews / property.totalReviews) * 100).toFixed(1)) : 0,
      averageRating: Number(property.averageRating.toFixed(1)),
      averageRating5Point: ReviewNormalizationService.convertTo5PointScale(property.averageRating)
    }));
  }
  
  // Helper method for trend analysis
  private async calculateTrendAnalysis(reviews: any[]): Promise<any> {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    
    const recentReviews = reviews.filter(review => 
      new Date(review.submittedAt) >= thirtyDaysAgo
    );
    
    const previousReviews = reviews.filter(review => 
      new Date(review.submittedAt) >= sixtyDaysAgo && 
      new Date(review.submittedAt) < thirtyDaysAgo
    );
    
    const recentAverage = recentReviews.length > 0 
      ? recentReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / recentReviews.length 
      : 0;
      
    const previousAverage = previousReviews.length > 0 
      ? previousReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / previousReviews.length 
      : 0;
    
    const trend = recentAverage > previousAverage ? 'improving' : 
                 recentAverage < previousAverage ? 'declining' : 'stable';
    
    return {
      trend,
      recentPeriod: {
        start: thirtyDaysAgo.toISOString(),
        end: now.toISOString(),
        reviewCount: recentReviews.length,
        averageRating: Number(recentAverage.toFixed(1))
      },
      previousPeriod: {
        start: sixtyDaysAgo.toISOString(),
        end: thirtyDaysAgo.toISOString(),
        reviewCount: previousReviews.length,
        averageRating: Number(previousAverage.toFixed(1))
      },
      change: Number((recentAverage - previousAverage).toFixed(1)),
      changePercentage: previousAverage > 0 ? Number((((recentAverage - previousAverage) / previousAverage) * 100).toFixed(1)) : 0
    };
  }
}