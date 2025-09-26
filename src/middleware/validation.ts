import { Request, Response, NextFunction } from 'express';

export const validateReviewQuery = (req: Request, res: Response, next: NextFunction) => {
  const { minRating, maxRating, page, limit } = req.query;
  
  if (minRating && isNaN(Number(minRating))) {
    res.status(400).json({ error: 'minRating must be a number' });
    return;
  }
  
  if (maxRating && isNaN(Number(maxRating))) {
    res.status(400).json({ error: 'maxRating must be a number' });
    return;
  }
  
  if (page && (isNaN(Number(page)) || Number(page) < 1)) {
    res.status(400).json({ error: 'page must be a positive number' });
    return;
  }
  
  if (limit && (isNaN(Number(limit)) || Number(limit) < 1 || Number(limit) > 100)) {
    res.status(400).json({ error: 'limit must be between 1 and 100' });
    return;
  }
  
  next();
};