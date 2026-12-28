import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

let app;
let User;
let Product;
let Order;
let mongoServer;
let adminToken;
let customerToken;
let sampleProduct;

before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-secret-key-for-integration-suite-min-32-chars';

  const [appMod, userMod, productMod, orderMod] = await Promise.all([
    import('../app.js'),
    import('../models/User.js'),
    import('../models/Product.js'),
    import('../models/Order.js'),
  ]);
  app = appMod.default;
  User = userMod.default;
  Product = productMod.default;
  Order = orderMod.default;

  if (process.env.MONGO_URI) {
    await mongoose.connect(process.env.MONGO_URI);
  } else {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }
});

after(async () => {
  await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.connection.close();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([Order.deleteMany({}), Product.deleteMany({}), User.deleteMany({})]);

  const adminUser = await User.create({
    name: 'Test Admin',
    email: 'admin@test.example',
    password: 'Password123!',
    role: 'admin',
  });

  await User.create({
    name: 'Test Customer',
    email: 'customer@test.example',
    password: 'Password123!',
    role: 'user',
  });

  sampleProduct = await Product.create({
    title: 'Studio Wireless Headphones',
    description: 'High-fidelity wireless headphones with ANC.',
    price: 150,
    category: 'Electronics',
    imageUrl: 'https://example.com/headphones.jpg',
    countInStock: 5,
    rating: 4.8,
    numReviews: 40,
  });

  await Product.create({
    title: 'Organic Cotton Tee',
    description: 'Heavyweight everyday crew neck t-shirt.',
    price: 40,
    category: 'Apparel',
    imageUrl: 'https://example.com/tee.jpg',
    countInStock: 20,
    rating: 4.5,
    numReviews: 12,
  });

  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: adminUser.email, password: 'Password123!' });
  adminToken = adminLogin.body.token;

  const customerLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'customer@test.example', password: 'Password123!' });
  customerToken = customerLogin.body.token;
});

describe('Health & Swagger Documentation', () => {
  it('GET /api/health returns ok status and uptime', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(typeof res.body.uptime, 'number');
  });

  it('GET /api-docs.json serves valid OpenAPI 3.0 spec with all routes and bearerAuth', async () => {
    const res = await request(app).get('/api-docs.json');
    assert.equal(res.status, 200);
    assert.match(res.body.openapi, /^3\.0\./);
    assert.equal(res.body.servers[0].url, '/');
    assert.ok(res.body.components.securitySchemes.bearerAuth);

    const expectedPaths = [
      '/api/health',
      '/api/auth/register',
      '/api/auth/login',
      '/api/products',
      '/api/products/{id}',
      '/api/orders',
      '/api/orders/myorders',
    ];
    for (const p of expectedPaths) {
      assert.ok(res.body.paths[p], `Missing OpenAPI path: ${p}`);
    }
  });
});

describe('Auth API', () => {
  it('POST /api/auth/register creates user with default user role even if role=admin is passed', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'New Buyer',
      email: 'buyer@test.example',
      password: 'Password123!',
      role: 'admin',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.user.email, 'buyer@test.example');
    assert.equal(res.body.user.role, 'user');
    assert.ok(res.body.token);
    assert.equal(res.body.user.password, undefined);
  });

  it('POST /api/auth/register rejects duplicate email and invalid payloads', async () => {
    const dup = await request(app).post('/api/auth/register').send({
      name: 'Dup User',
      email: 'customer@test.example',
      password: 'Password123!',
    });
    assert.equal(dup.status, 400);

    const bad = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    assert.equal(bad.status, 400);
    assert.ok(Array.isArray(bad.body.errors));
  });

  it('POST /api/auth/login succeeds with valid creds and fails with wrong password', async () => {
    const ok = await request(app).post('/api/auth/login').send({
      email: 'customer@test.example',
      password: 'Password123!',
    });
    assert.equal(ok.status, 200);
    assert.ok(ok.body.token);

    const fail = await request(app).post('/api/auth/login').send({
      email: 'customer@test.example',
      password: 'WrongPassword',
    });
    assert.equal(fail.status, 401);
  });
});

describe('Products API & Admin RBAC', () => {
  it('GET /api/products supports keyword search, category filter, and price sort', async () => {
    const all = await request(app).get('/api/products?sort=price_asc');
    assert.equal(all.status, 200);
    assert.equal(all.body.products.length, 2);
    assert.equal(all.body.products[0].price, 40);

    const filtered = await request(app).get('/api/products?category=Electronics&keyword=Studio');
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.products.length, 1);
    assert.equal(filtered.body.products[0].title, 'Studio Wireless Headphones');
  });

  it('GET /api/products/:id returns 400 on invalid id and 404 on unknown id', async () => {
    const invalid = await request(app).get('/api/products/not-a-valid-id');
    assert.equal(invalid.status, 400);

    const missing = await request(app).get('/api/products/675f1a2b3c4d5e6f7a8b9fff');
    assert.equal(missing.status, 404);
  });

  it('blocks unauthenticated and non-admin product mutations', async () => {
    const payload = {
      title: 'Ceramic Mug',
      description: 'Hand-glazed stoneware mug.',
      price: 24,
      category: 'Home & Living',
      imageUrl: 'https://example.com/mug.jpg',
      countInStock: 10,
    };

    const unauth = await request(app).post('/api/products').send(payload);
    assert.equal(unauth.status, 401);

    const forbidden = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${customerToken}`)
      .send(payload);
    assert.equal(forbidden.status, 403);
  });

  it('allows admin to create, update, and delete products', async () => {
    const created = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Ceramic Mug',
        description: 'Hand-glazed stoneware mug.',
        price: 24,
        category: 'Home & Living',
        imageUrl: 'https://example.com/mug.jpg',
        countInStock: 10,
      });

    assert.equal(created.status, 201);
    const id = created.body._id;

    const updated = await request(app)
      .put(`/api/products/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 29, countInStock: 15 });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.price, 29);
    assert.equal(updated.body.countInStock, 15);

    const deleted = await request(app)
      .delete(`/api/products/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(deleted.status, 200);

    const verify = await request(app).get(`/api/products/${id}`);
    assert.equal(verify.status, 404);
  });
});

describe('Orders API', () => {
  it('POST /api/orders computes totalPrice server-side, decrements stock, and returns in /myorders', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderItems: [
          {
            product: sampleProduct._id.toString(),
            name: 'Tampered Name',
            qty: 2,
            price: 0.01, // Intentionally tampered client price — server must ignore it
          },
        ],
        shippingAddress: {
          address: '100 Market St',
          city: 'San Francisco',
          postalCode: '94105',
          country: 'United States',
        },
        paymentMethod: 'MockCard',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.totalPrice, 300);
    assert.equal(res.body.isPaid, true);
    assert.equal(res.body.isDelivered, false);

    const refreshed = await Product.findById(sampleProduct._id);
    assert.equal(refreshed.countInStock, 3);

    const myOrders = await request(app)
      .get('/api/orders/myorders')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(myOrders.status, 200);
    assert.equal(myOrders.body.length, 1);
    assert.equal(myOrders.body[0]._id, res.body._id);
  });

  it('POST /api/orders rejects insufficient stock and unauthenticated calls', async () => {
    const unauth = await request(app).post('/api/orders').send({});
    assert.equal(unauth.status, 401);

    const tooMany = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderItems: [{ product: sampleProduct._id.toString(), qty: 99 }],
        shippingAddress: {
          address: '100 Market St',
          city: 'San Francisco',
          postalCode: '94105',
          country: 'United States',
        },
        paymentMethod: 'CashOnDelivery',
      });

    assert.equal(tooMany.status, 400);
  });
});
