import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createOrderSchema = z.object({
  orderItems: z
    .array(
      z.object({
        product: z.string().regex(objectIdRegex, 'Invalid product ID'),
        name: z.string().trim().optional(),
        qty: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(99),
        price: z.coerce.number().min(0).optional(),
        image: z.string().trim().optional(),
      })
    )
    .min(1, 'Order must contain at least one item'),
  shippingAddress: z.object({
    address: z.string().trim().min(4, 'Street address is required').max(200),
    city: z.string().trim().min(2, 'City is required').max(100),
    postalCode: z.string().trim().min(3, 'Postal code is required').max(20),
    country: z.string().trim().min(2, 'Country is required').max(80),
  }),
  paymentMethod: z.enum(['MockCard', 'CashOnDelivery'], {
    errorMap: () => ({ message: 'Payment method must be MockCard or CashOnDelivery' }),
  }),
});
