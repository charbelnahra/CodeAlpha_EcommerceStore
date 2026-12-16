const prisma = require("../config/prisma");

// GET /api/cart
exports.getCart = async (req, res) => {
  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: req.user.id },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });

    if (!cart) {
      return res.json({
        cart: null,
        items: [],
        total: 0,
      });
    }

    const total = cart.items.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity,
      0,
    );

    res.json({
      cart,
      items: cart.items,
      total: Number(total.toFixed(2)),
    });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({ message: "Failed to retrieve cart" });
  }
};

// POST /api/cart/items
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (
      !Number.isInteger(Number(productId)) ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1
    ) {
      return res.status(400).json({
        message: "Valid productId and quantity are required",
      });
    }

    const parsedProductId = Number(productId);
    const parsedQuantity = Number(quantity);

    const product = await prisma.product.findFirst({
      where: {
        id: parsedProductId,
        isActive: true,
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const cart = await prisma.cart.upsert({
      where: { userId: req.user.id },
      update: {},
      create: { userId: req.user.id },
    });

    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: parsedProductId,
        },
      },
    });

    const newQuantity =
      (existingItem ? existingItem.quantity : 0) + parsedQuantity;

    if (newQuantity > product.stockQuantity) {
      return res.status(400).json({
        message: "Not enough stock available",
      });
    }

    const item = await prisma.cartItem.upsert({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: parsedProductId,
        },
      },
      update: {
        quantity: { increment: parsedQuantity },
      },
      create: {
        cartId: cart.id,
        productId: parsedProductId,
        quantity: parsedQuantity,
      },
      include: {
        product: true,
      },
    });

    res.status(201).json({
      message: "Product added to cart successfully",
      item,
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({ message: "Failed to add product to cart" });
  }
};

// PATCH /api/cart/items/:productId
exports.updateCartItem = async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    const { quantity } = req.body;

    if (
      !Number.isInteger(productId) ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1
    ) {
      return res.status(400).json({
        message: "A valid productId and positive quantity are required",
      });
    }

    const parsedQuantity = Number(quantity);

    const cart = await prisma.cart.findUnique({
      where: { userId: req.user.id },
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
      include: {
        product: true,
      },
    });

    if (!item) {
      return res.status(404).json({
        message: "Product not found in cart",
      });
    }

    if (!item.product.isActive || parsedQuantity > item.product.stockQuantity) {
      return res.status(400).json({
        message: "Requested quantity is unavailable",
      });
    }

    const updatedItem = await prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity: parsedQuantity },
      include: { product: true },
    });

    res.json({
      message: "Cart item updated successfully",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Update cart item error:", error);
    res.status(500).json({ message: "Failed to update cart item" });
  }
};

// DELETE /api/cart/items/:productId
exports.removeCartItem = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: req.user.id },
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    if (!item) {
      return res.status(404).json({
        message: "Product not found in cart",
      });
    }

    await prisma.cartItem.delete({
      where: { id: item.id },
    });

    res.json({ message: "Product removed from cart successfully" });
  } catch (error) {
    console.error("Remove cart item error:", error);
    res.status(500).json({ message: "Failed to remove cart item" });
  }
};

// DELETE /api/cart
exports.clearCart = async (req, res) => {
  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: req.user.id },
    });

    if (!cart) {
      return res.json({ message: "Cart is already empty" });
    }

    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    res.json({ message: "Cart cleared successfully" });
  } catch (error) {
    console.error("Clear cart error:", error);
    res.status(500).json({ message: "Failed to clear cart" });
  }
};
