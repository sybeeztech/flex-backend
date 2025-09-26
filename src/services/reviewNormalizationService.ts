import { HostawayReview, NormalizedReview, PropertyMetrics } from '../types';

export class ReviewNormalizationService {
  static normalizeReview(review: HostawayReview): NormalizedReview {
    return {
      id: review.id,
      propertyId: review.listingId, 
      propertyName: review.listingName,
      guestName: review.guestName,
      rating: review.rating,
      rating5Point: this.convertTo5PointScale(review.rating),
      reviewText: review.publicReview,
      channel: review.channel || 'Direct',
      status: review.status,
      isApproved: review.isApproved,
      submittedAt: review.submittedAt,
      categories: review.reviewCategory,
      checkInDate: review.checkInDate,
      checkOutDate: review.checkOutDate,
      type: review.type,
    };
  }

  static convertTo5PointScale(rating: number | null): number {
    if (rating === null) return 0;
    return Math.round((rating / 10) * 5);
  }

  static calculatePropertyMetrics(
    propertyId: string,
    reviews: NormalizedReview[]
  ): PropertyMetrics {
    const propertyReviews = reviews.filter(r => r.propertyId === propertyId);
    const approvedReviews = propertyReviews.filter(r => r.isApproved);
    
    const totalReviews = propertyReviews.length;
    const ratingsWithValues = propertyReviews.filter(r => r.rating !== null);
    const averageRating = ratingsWithValues.length > 0 
      ? ratingsWithValues.reduce((sum, r) => sum + (r.rating || 0), 0) / ratingsWithValues.length 
      : 0;

    const approvalRate = totalReviews > 0 ? (approvedReviews.length / totalReviews) * 100 : 0;

    // Channel breakdown
    const channelBreakdown = propertyReviews.reduce((acc, review) => {
      acc[review.channel] = (acc[review.channel] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Category averages
    const categoryAverages = propertyReviews.reduce((acc, review) => {
      review.categories.forEach(category => {
        if (!acc[category.category]) {
          acc[category.category] = { total: 0, count: 0 };
        }
        acc[category.category].total += category.rating;
        acc[category.category].count += 1;
      });
      return acc;
    }, {} as Record<string, { total: number; count: number }>);

    // Calculate average for each category and create a new object
    const categoryAveragesFinal: Record<string, number> = {};
    Object.keys(categoryAverages).forEach(category => {
      const categoryData = categoryAverages[category];
      categoryAveragesFinal[category] = categoryData.total / categoryData.count;
    });

    // Determine trend (simplified - in real app, would compare with previous period)
    const trend = averageRating >= 8 ? 'improving' : averageRating <= 6 ? 'declining' : 'stable';

    return {
      propertyId,
      totalReviews,
      averageRating: Number(averageRating.toFixed(1)),
      approvalRate: Number(approvalRate.toFixed(1)),
      channelBreakdown,
      categoryAverages: categoryAveragesFinal,
      recentReviews: propertyReviews.slice(-5).reverse(),
      trend,
    };
  }

  static filterAndSortReviews(
    reviews: NormalizedReview[],
    filters: {
      propertyId?: string;
      channel?: string;
      minRating?: number;
      maxRating?: number;
      status?: string;
      isApproved?: boolean;
      searchTerm?: string;
    },
    sortBy: string = 'submittedAt',
    sortOrder: 'asc' | 'desc' = 'desc'
  ): NormalizedReview[] {
    let filtered = reviews.filter(review => {
      if (filters.propertyId && review.propertyId !== filters.propertyId) return false;
      if (filters.channel && review.channel !== filters.channel) return false;
      if (filters.minRating && (review.rating || 0) < filters.minRating) return false;
      if (filters.maxRating && (review.rating || 0) > filters.maxRating) return false;
      if (filters.status && review.status !== filters.status) return false;
      if (filters.isApproved !== undefined && review.isApproved !== filters.isApproved) return false;
      if (filters.searchTerm) {
        const term = filters.searchTerm.toLowerCase();
        if (!review.guestName.toLowerCase().includes(term) &&
            !review.reviewText.toLowerCase().includes(term) &&
            !review.propertyName.toLowerCase().includes(term)) {
          return false;
        }
      }
      return true;
    });

    // Sort results
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'rating':
          aValue = a.rating || 0;
          bValue = b.rating || 0;
          break;
        case 'guestName':
          aValue = a.guestName;
          bValue = b.guestName;
          break;
        case 'propertyName':
          aValue = a.propertyName;
          bValue = b.propertyName;
          break;
        case 'channel':
          aValue = a.channel;
          bValue = b.channel;
          break;
        default: // submittedAt
          aValue = new Date(a.submittedAt).getTime();
          bValue = new Date(b.submittedAt).getTime();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }
}