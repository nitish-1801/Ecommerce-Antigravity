import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const idParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid MongoDB ObjectId'),
});

export const productQuerySchema = z.object({
  keyword: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  sort: z.enum(['price_asc', 'price_desc', 'newest', 'rating']).optional(),
});

export const createProductSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(120),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(2000),
  price: z.coerce.number().finite().min(0, 'Price cannot be negative'),
  category: z.string().trim().min(2, 'Category is required').max(60),
  imageUrl: z.string().trim().url('Image URL must be a valid URL'),
  countInStock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  rating: z.coerce.number().min(0).max(5).optional().default(0),
  numReviews: z.coerce.number().int().min(0).optional().default(0),
});

export const updateProductSchema = createProductSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });
