import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";
import asyncHandler from "../middlewares/asyncHandler.js";

// Utility Function
function calcPrices(orderItems) {
  const itemsPrice = orderItems.reduce(
    (acc, item) => acc + item.price * item.qty,
    0
  );

  const shippingPrice = itemsPrice > 100 ? 0 : 10;
  const taxRate = 0.15;
  const taxPrice = (itemsPrice * taxRate).toFixed(2);

  const totalPrice = (
    itemsPrice +
    shippingPrice +
    parseFloat(taxPrice)
  ).toFixed(2);

  return {
    itemsPrice: itemsPrice.toFixed(2),
    shippingPrice: shippingPrice.toFixed(2),
    taxPrice,
    totalPrice,
  };
}

const createOrder = asyncHandler(async (req, res) => {
  console.log('=== CREATE ORDER REQUEST ===');
  console.log('Request body:', JSON.stringify(req.body, null, 2));
  console.log('User:', req.user ? { id: req.user._id, username: req.user.username } : 'No user');
  
  const { orderItems, shippingAddress, paymentMethod } = req.body;

  // Check if user is authenticated
  if (!req.user || !req.user._id) {
    console.error('User not authenticated:', req.user);
    res.status(401);
    throw new Error("User not authenticated");
  }

  // Validate order items exist and is array
  if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
    res.status(400);
    throw new Error("No order items provided");
  }

  // Validate that all order items have _id field and are properly structured
  const invalidItems = orderItems.filter(item => !item || !item._id || typeof item._id !== 'string');
  if (invalidItems.length > 0) {
    console.error('Invalid items found:', invalidItems);
    res.status(400);
    throw new Error("Some order items are missing or have invalid product IDs");
  }

  // Validate required fields in cart items
  const itemsWithMissingFields = orderItems.filter(item => 
    !item.name || !item.image || typeof item.qty !== 'number' || typeof item.price !== 'number'
  );
  if (itemsWithMissingFields.length > 0) {
    console.error('Items with missing fields:', itemsWithMissingFields);
    res.status(400);
    throw new Error("Some order items are missing required fields (name, image, qty, or price)");
  }

  console.log('Fetching products from database for IDs:', orderItems.map(x => x._id));
  
  let itemsFromDB;
  try {
    itemsFromDB = await Product.find({
      _id: { $in: orderItems.map((x) => x._id) },
    });
    console.log(`Found ${itemsFromDB.length} products in database`);
  } catch (dbError) {
    console.error('Database error when fetching products:', dbError);
    res.status(500);
    throw new Error(`Database error: ${dbError.message}`);
  }

  const dbOrderItems = orderItems.map((itemFromClient) => {
    const matchingItemFromDB = itemsFromDB.find(
      (itemFromDB) => itemFromDB._id.toString() === itemFromClient._id
    );

    if (!matchingItemFromDB) {
      res.status(404);
      throw new Error(`Product not found: ${itemFromClient._id}`);
    }

    return {
      ...itemFromClient,
      product: itemFromClient._id,
      price: matchingItemFromDB.price,
      _id: undefined,
    };
  });

  const { itemsPrice, taxPrice, shippingPrice, totalPrice } =
    calcPrices(dbOrderItems);

  console.log('Creating new order with data:', {
    orderItems: dbOrderItems.length,
    user: req.user._id,
    shippingAddress: !!shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  });

  const order = new Order({
    orderItems: dbOrderItems,
    user: req.user._id,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  });

  try {
    const createdOrder = await order.save();
    console.log('Order created successfully:', createdOrder._id);
    res.status(201).json(createdOrder);
  } catch (saveError) {
    console.error('Error saving order:', saveError);
    res.status(500);
    throw new Error(`Failed to save order: ${saveError.message}`);
  }
});

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate("user", "id username");
  res.json(orders);
});

const getUserOrders = asyncHandler(async (req, res) => {
  // Check if user is authenticated
  if (!req.user || !req.user._id) {
    res.status(401);
    throw new Error("User not authenticated");
  }
  
  const orders = await Order.find({ user: req.user._id });
  res.json(orders);
});

const countTotalOrders = asyncHandler(async (req, res) => {
  const totalOrders = await Order.countDocuments();
  res.json({ totalOrders });
});

const calculateTotalSales = asyncHandler(async (req, res) => {
  const orders = await Order.find();
  const totalSales = orders.reduce((sum, order) => sum + order.totalPrice, 0);
  res.json({ totalSales });
});

const calcualteTotalSalesByDate = asyncHandler(async (req, res) => {
  const salesByDate = await Order.aggregate([
    {
      $match: {
        isPaid: true,
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$paidAt" },
        },
        totalSales: { $sum: "$totalPrice" },
      },
    },
  ]);

  res.json(salesByDate);
});

const findOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "username email"
  );

  if (order) {
    res.json(order);
  } else {
    res.status(404);
    throw new Error("Order not found");
  }
});

const markOrderAsPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (order) {
    order.isPaid = true;
    order.paidAt = Date.now();
    
    // Handle Razorpay payment data
    order.paymentResult = {
      razorpay_payment_id: req.body.details?.razorpay_payment_id || req.body.razorpay_payment_id,
      razorpay_order_id: req.body.details?.razorpay_order_id || req.body.razorpay_order_id,
      razorpay_signature: req.body.details?.razorpay_signature || req.body.razorpay_signature,
      status: "completed",
      update_time: new Date().toISOString(),
    };

    const updateOrder = await order.save();
    res.status(200).json(updateOrder);
  } else {
    res.status(404);
    throw new Error("Order not found");
  }
});

const markOrderAsDelivered = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (order) {
    order.isDelivered = true;
    order.deliveredAt = Date.now();

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } else {
    res.status(404);
    throw new Error("Order not found");
  }
});

export {
  createOrder,
  getAllOrders,
  getUserOrders,
  countTotalOrders,
  calculateTotalSales,
  calcualteTotalSalesByDate,
  findOrderById,
  markOrderAsPaid,
  markOrderAsDelivered,
};
