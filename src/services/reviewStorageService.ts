// services/reviewStorageService.ts
interface StoredReview {
    id: number;
    isApproved: boolean;
    lastUpdated: Date;
  }
  
  export class ReviewStorageService {
    private static instance: ReviewStorageService;
    private reviews: Map<number, StoredReview> = new Map();
  
    private constructor() {}
  
    static getInstance(): ReviewStorageService {
      if (!ReviewStorageService.instance) {
        ReviewStorageService.instance = new ReviewStorageService();
      }
      return ReviewStorageService.instance;
    }
  
    updateReviewApproval(reviewId: number, isApproved: boolean): void {
      this.reviews.set(reviewId, {
        id: reviewId,
        isApproved,
        lastUpdated: new Date()
      });
    }
  
    getReviewApproval(reviewId: number): boolean {
      const review = this.reviews.get(reviewId);
      return review ? review.isApproved : false; // Default to false if not set
    }
  
    getAllReviewApprovals(): Map<number, boolean> {
      const approvals = new Map<number, boolean>();
      this.reviews.forEach((review, id) => {
        approvals.set(id, review.isApproved);
      });
      return approvals;
    }
  }