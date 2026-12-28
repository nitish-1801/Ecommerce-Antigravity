import Order from '../models/Order.js';
import Product from '../models/Product.js';

export const createOrder = async (req, res, next) => {
  const decrementedItems = [];

  try {
    const { orderItems, shippingAddress, paymentMethod } = req.body;

    // Aggregate quantities by product ID so duplicate line items cannot bypass stock checks
    const requestedQtyMap = new Map();
    for (const item of orderItems) {
      requestedQtyMap.set(item.product, (requestedQtyMap.get(item.product) || 0) + item.qty);
    }

    const productIds = Array.from(requestedQtyMap.keys());
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    const resolvedItems = [];
    let computedTotal = 0;

    for (const [productId, qty] of requestedQtyMap.entries()) {
      const product = productMap.get(productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${productId}` });
      }
      if (product.countInStock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.title}". Available: ${product.countInStock}`,
        });
      }

      resolvedItems.push({
        product: product._id,
        name: product.title,
        qty,
        price: product.price,
        image: product.imageUrl,
      });

      computedTotal += product.price * qty;
    }

    // Atomically decrement stock with rollback if any concurrent update runs short
    for (const item of resolvedItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, countInStock: { $gte: item.qty } },
        { $inc: { countInStock: -item.qty } },
        { new: true }
      );

      if (!updated) {
        for (const prev of decrementedItems) {
          await Product.findByIdAndUpdate(prev.product, { $inc: { countInStock: prev.qty } });
        }
        return res.status(400).json({
          message: `Insufficient stock for "${item.name}". Please review your cart.`,
        });
      }

      decrementedItems.push(item);
    }

    const isPaid = paymentMethod === 'MockCard';
    const order = await Order.create({
      user: req.user._id,
      orderItems: resolvedItems,
      shippingAddress,
      paymentMethod,
      totalPrice: Number(computedTotal.toFixed(2)),
      isPaid,
      paidAt: isPaid ? new Date() : null,
      isDelivered: false,
    });

    res.status(201).json(order);
  } catch (error) {
    // Best-effort stock rollback if order creation fails after decrement
    for (const prev of decrementedItems) {
      await Product.findByIdAndUpdate(prev.product, { $inc: { countInStock: prev.qty } }).catch(
        () => {}
      );
    }
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};
