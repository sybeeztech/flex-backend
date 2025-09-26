// propertiesController.ts

import { Request, Response } from 'express';
import { HostawayService } from '../services/hostawayService';
import { ReviewNormalizationService } from '../services/reviewNormalizationService';
import { ApiResponse } from '../types';

export class PropertiesController {
  private hostawayService: HostawayService;

  constructor() {
    this.hostawayService = new HostawayService(true);
  }

  getProperties = async (req: Request, res: Response): Promise<void> => {
    try {
      // Fetch listings from API instead of mock data
      const listings = await this.hostawayService.fetchListings();
      const hostawayReviews = await this.hostawayService.fetchReviews();
      
      const normalizedReviews = hostawayReviews.map(review => 
        ReviewNormalizationService.normalizeReview(review)
      );

      // Combine listings with review metrics
      const propertiesWithMetrics = listings.map(listing => ({
        ...listing,
        metrics: ReviewNormalizationService.calculatePropertyMetrics(
          listing.id.toString(),
          normalizedReviews
        ),
      }));

      const response: ApiResponse<any> = {
        status: 'success',
        data: propertiesWithMetrics,
      };

      res.json(response);
    } catch (error) {
      console.error('Error fetching properties:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch properties',
      });
    }
  };

  getPropertyById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const listingId = parseInt(id);
      
      const listing = await this.hostawayService.fetchListingById(listingId);
      
      if (!listing) {
        res.status(404).json({
          status: 'error',
          message: 'Property not found',
        });
        return;
      }

      const propertyReviews = await this.hostawayService.fetchReviewsByProperty(id);
      const normalizedReviews = propertyReviews.map(review => 
        ReviewNormalizationService.normalizeReview(review)
      );

      const approvedReviews = normalizedReviews.filter(r => r.isApproved);
      const metrics = ReviewNormalizationService.calculatePropertyMetrics(id, normalizedReviews);

      const response: ApiResponse<any> = {
        status: 'success',
        data: {
          ...listing,
          reviews: approvedReviews,
          metrics,
        },
      };

      res.json(response);
    } catch (error) {
      console.error('Error fetching property:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch property',
      });
    }
  };

  getPropertyMetrics = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const propertyReviews = await this.hostawayService.fetchReviewsByProperty(id);
      const normalizedReviews = propertyReviews.map(review => 
        ReviewNormalizationService.normalizeReview(review)
      );

      const metrics = ReviewNormalizationService.calculatePropertyMetrics(id, normalizedReviews);

      const response: ApiResponse<any> = {
        status: 'success',
        data: metrics,
      };

      res.json(response);
    } catch (error) {
      console.error('Error fetching property metrics:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch property metrics',
      });
    }
  };
}