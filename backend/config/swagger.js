import path from 'node:path';
import { fileURLToPath } from 'node:url';
import swaggerJsdoc from 'swagger-jsdoc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Atelier Goods — MERN E-Commerce API',
      version: '1.0.0',
      description:
        'Production-ready REST API for the Atelier Goods e-commerce platform. Use **Authorize** with a JWT obtained from `POST /api/auth/login` or `POST /api/auth/register` to test protected endpoints.',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: '/',
        description: 'Relative base path (works on localhost:5000 and behind Nginx on EC2)',
      },
    ],
    tags: [
      { name: 'Health', description: 'EC2 uptime and readiness checks' },
      { name: 'Auth', description: 'User registration and JWT authentication' },
      { name: 'Products', description: 'Catalog browsing and admin product management' },
      { name: 'Orders', description: 'Order creation and customer order history' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Paste the JWT token returned by /api/auth/login or /api/auth/register (without the "Bearer " prefix).',
        },
      },
      schemas: {
        HealthResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'ok' },
            uptime: { type: 'number', example: 142.87 },
            timestamp: { type: 'string', format: 'date-time' },
          },
          required: ['status', 'uptime'],
        },
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '675f1a2b3c4d5e6f7a8b9c01' },
            name: { type: 'string', example: 'Jane Doe' },
            email: { type: 'string', format: 'email', example: 'customer@store.example' },
            role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
          required: ['_id', 'name', 'email', 'role'],
        },
        RegisterInput: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', minLength: 2, maxLength: 80, example: 'Alex Rivera' },
            email: { type: 'string', format: 'email', example: 'alex@example.com' },
            password: { type: 'string', minLength: 6, maxLength: 100, example: 'Secret@123' },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'admin@store.example' },
            password: { type: 'string', example: 'Admin@12345' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/User' },
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          },
          required: ['user', 'token'],
        },
        Product: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '675f1a2b3c4d5e6f7a8b9c10' },
            title: { type: 'string', example: 'Studio Wireless Headphones' },
            description: {
              type: 'string',
              example: 'Active noise-cancelling over-ear headphones with 40-hour battery life.',
            },
            price: { type: 'number', minimum: 0, example: 189.0 },
            category: { type: 'string', example: 'Electronics' },
            imageUrl: {
              type: 'string',
              format: 'uri',
              example: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
            },
            countInStock: { type: 'integer', minimum: 0, example: 24 },
            rating: { type: 'number', minimum: 0, maximum: 5, example: 4.8 },
            numReviews: { type: 'integer', minimum: 0, example: 128 },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
          required: ['_id', 'title', 'description', 'price', 'category', 'imageUrl', 'countInStock'],
        },
        ProductInput: {
          type: 'object',
          required: ['title', 'description', 'price', 'category', 'imageUrl', 'countInStock'],
          properties: {
            title: { type: 'string', minLength: 2, maxLength: 120, example: 'Minimalist Ceramic Lamp' },
            description: {
              type: 'string',
              minLength: 5,
              maxLength: 2000,
              example: 'Matte stoneware table lamp with warm dimmable LED bulb.',
            },
            price: { type: 'number', minimum: 0, example: 94.0 },
            category: { type: 'string', minLength: 2, maxLength: 60, example: 'Home & Living' },
            imageUrl: {
              type: 'string',
              format: 'uri',
              example: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
            },
            countInStock: { type: 'integer', minimum: 0, example: 15 },
            rating: { type: 'number', minimum: 0, maximum: 5, example: 4.6 },
            numReviews: { type: 'integer', minimum: 0, example: 32 },
          },
        },
        ProductListResponse: {
          type: 'object',
          properties: {
            products: {
              type: 'array',
              items: { $ref: '#/components/schemas/Product' },
            },
            total: { type: 'integer', example: 8 },
            categories: {
              type: 'array',
              items: { type: 'string' },
              example: ['Accessories', 'Apparel', 'Electronics', 'Home & Living'],
            },
          },
        },
        OrderItem: {
          type: 'object',
          properties: {
            product: { type: 'string', example: '675f1a2b3c4d5e6f7a8b9c10' },
            name: { type: 'string', example: 'Studio Wireless Headphones' },
            qty: { type: 'integer', minimum: 1, example: 2 },
            price: { type: 'number', minimum: 0, example: 189.0 },
            image: { type: 'string', format: 'uri' },
          },
          required: ['product', 'name', 'qty', 'price', 'image'],
        },
        ShippingAddress: {
          type: 'object',
          required: ['address', 'city', 'postalCode', 'country'],
          properties: {
            address: { type: 'string', example: '742 Evergreen Terrace' },
            city: { type: 'string', example: 'Seattle' },
            postalCode: { type: 'string', example: '98101' },
            country: { type: 'string', example: 'United States' },
          },
        },
        Order: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '675f1a2b3c4d5e6f7a8b9c99' },
            user: { type: 'string', example: '675f1a2b3c4d5e6f7a8b9c01' },
            orderItems: {
              type: 'array',
              items: { $ref: '#/components/schemas/OrderItem' },
            },
            shippingAddress: { $ref: '#/components/schemas/ShippingAddress' },
            paymentMethod: {
              type: 'string',
              enum: ['MockCard', 'CashOnDelivery'],
              example: 'MockCard',
            },
            totalPrice: { type: 'number', minimum: 0, example: 378.0 },
            isPaid: { type: 'boolean', example: true },
            paidAt: { type: 'string', format: 'date-time', nullable: true },
            isDelivered: { type: 'boolean', example: false },
            deliveredAt: { type: 'string', format: 'date-time', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
          required: ['_id', 'user', 'orderItems', 'shippingAddress', 'paymentMethod', 'totalPrice', 'isPaid', 'isDelivered'],
        },
        CreateOrderInput: {
          type: 'object',
          required: ['orderItems', 'shippingAddress', 'paymentMethod'],
          properties: {
            orderItems: {
              type: 'array',
              minItems: 1,
              items: {
                type: 'object',
                required: ['product', 'qty'],
                properties: {
                  product: { type: 'string', example: '675f1a2b3c4d5e6f7a8b9c10' },
                  name: { type: 'string', example: 'Studio Wireless Headphones' },
                  qty: { type: 'integer', minimum: 1, example: 1 },
                  price: { type: 'number', minimum: 0, example: 189.0 },
                  image: { type: 'string' },
                },
              },
            },
            shippingAddress: { $ref: '#/components/schemas/ShippingAddress' },
            paymentMethod: {
              type: 'string',
              enum: ['MockCard', 'CashOnDelivery'],
              example: 'MockCard',
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Validation failed' },
            errors: {
              type: 'array',
              nullable: true,
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string', example: 'email' },
                  message: { type: 'string', example: 'Please provide a valid email address' },
                },
              },
            },
          },
          required: ['message'],
        },
      },
    },
  },
  apis: [path.join(__dirname, '../routes/*.js')],
};

export const swaggerSpec = swaggerJsdoc(options);
