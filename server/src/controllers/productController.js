const prisma = require("../config/prisma");

// GET /api/products
// Get all active products, with search and category filtering

// GET /api/products
// Search, filter, sort, and paginate products
exports.getProducts = async (req, res) => {
  try {
    const {
      search,
      categoryId,
      minPrice,
      maxPrice,
      inStock,
      sortBy = "createdAt",
      sortOrder = "desc",
      page = 1,
      limit = 10,
    } = req.query;

    // Pagination validation
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      !Number.isInteger(limitNumber) ||
      pageNumber < 1 ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters",
      });
    }

    // Sorting validation
    const allowedSortFields = ["createdAt", "price", "name"];

    if (
      !allowedSortFields.includes(sortBy) ||
      !["asc", "desc"].includes(sortOrder)
    ) {
      return res.status(400).json({
        message: "Invalid sorting parameters",
      });
    }

    // Build filters
    const where = {
      isActive: true,
    };

    // Search by name or description
    if (search !== undefined) {
      if (typeof search !== "string") {
        return res.status(400).json({
          message: "Invalid search parameter",
        });
      }

      const searchTerm = search.trim();

      if (searchTerm) {
        where.OR = [
          {
            name: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
          {
            description: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
        ];
      }
    }

    // Category filter
    if (categoryId !== undefined) {
      const parsedCategoryId = Number(categoryId);

      if (!Number.isInteger(parsedCategoryId) || parsedCategoryId < 1) {
        return res.status(400).json({
          message: "Invalid category ID",
        });
      }

      where.categoryId = parsedCategoryId;
    }

    // Minimum price filter
    if (minPrice !== undefined) {
      const parsedMinPrice = Number(minPrice);

      if (!Number.isFinite(parsedMinPrice) || parsedMinPrice < 0) {
        return res.status(400).json({
          message: "Invalid minimum price",
        });
      }

      where.price = {
        ...where.price,
        gte: parsedMinPrice,
      };
    }

    // Maximum price filter
    if (maxPrice !== undefined) {
      const parsedMaxPrice = Number(maxPrice);

      if (!Number.isFinite(parsedMaxPrice) || parsedMaxPrice < 0) {
        return res.status(400).json({
          message: "Invalid maximum price",
        });
      }

      where.price = {
        ...where.price,
        lte: parsedMaxPrice,
      };
    }

    // Validate price range
    if (
      where.price?.gte !== undefined &&
      where.price?.lte !== undefined &&
      where.price.gte > where.price.lte
    ) {
      return res.status(400).json({
        message: "Minimum price cannot exceed maximum price",
      });
    }

    // Stock availability filter
    if (inStock !== undefined) {
      if (inStock === "true") {
        where.stockQuantity = { gt: 0 };
      } else if (inStock === "false") {
        where.stockQuantity = 0;
      } else {
        return res.status(400).json({
          message: "inStock must be true or false",
        });
      }
    }

    // Retrieve products and total count
    const [products, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        include: {
          category: true,
          images: {
            orderBy: {
              position: "asc",
            },
          },
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip: (pageNumber - 1) * limitNumber,
        take: limitNumber,
      }),

      prisma.product.count({ where }),
    ]);

    return res.status(200).json({
      products,
      filters: {
        search: search || null,
        categoryId: categoryId || null,
        minPrice: minPrice || null,
        maxPrice: maxPrice || null,
        inStock: inStock ?? null,
        sortBy,
        sortOrder,
      },
      pagination: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(total / limitNumber),
      },
    });
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET /api/products/:id
exports.getProductById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const product = await prisma.product.findFirst({
      where: {
        id,
        isActive: true,
      },
      include: {
        category: true,
        images: {
          orderBy: {
            position: "asc",
          },
        },
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({ product });
  } catch (error) {
    console.error("Get product error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// POST /api/products
// Admin only
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, stockQuantity, categoryId, imageUrl } =
      req.body || {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      price === undefined ||
      categoryId === undefined
    ) {
      return res.status(400).json({
        message: "Name, description, price, and category are required",
      });
    }

    const parsedPrice = Number(price);
    const parsedStock = stockQuantity === undefined ? 0 : Number(stockQuantity);
    const parsedCategoryId = Number(categoryId);

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        message: "Price must be a valid non-negative number",
      });
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return res.status(400).json({
        message: "Stock quantity must be a non-negative integer",
      });
    }

    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId < 1) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    if (
      imageUrl !== undefined &&
      imageUrl !== null &&
      typeof imageUrl !== "string"
    ) {
      return res.status(400).json({
        message: "Image URL must be a string",
      });
    }

    const category = await prisma.category.findUnique({
      where: { id: parsedCategoryId },
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        description: description.trim(),
        price: parsedPrice,
        stockQuantity: parsedStock,
        categoryId: parsedCategoryId,
        imageUrl: imageUrl || null,
      },
      include: {
        category: true,
      },
    });

    return res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Create product error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// PUT /api/products/:id
// Admin only
exports.updateProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const {
      name,
      description,
      price,
      stockQuantity,
      categoryId,
      imageUrl,
      isActive,
    } = req.body || {};

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const data = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ message: "Invalid product name" });
      }
      data.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({ message: "Invalid description" });
      }
      data.description = description.trim();
    }

    if (price !== undefined) {
      const parsedPrice = Number(price);

      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ message: "Invalid price" });
      }

      data.price = parsedPrice;
    }

    if (stockQuantity !== undefined) {
      const parsedStock = Number(stockQuantity);

      if (!Number.isInteger(parsedStock) || parsedStock < 0) {
        return res.status(400).json({ message: "Invalid stock quantity" });
      }

      data.stockQuantity = parsedStock;
    }

    if (categoryId !== undefined) {
      const parsedCategoryId = Number(categoryId);

      if (!Number.isInteger(parsedCategoryId) || parsedCategoryId < 1) {
        return res.status(400).json({ message: "Invalid category ID" });
      }

      const category = await prisma.category.findUnique({
        where: { id: parsedCategoryId },
      });

      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }

      data.categoryId = parsedCategoryId;
    }

    if (imageUrl !== undefined) {
      if (imageUrl !== null && typeof imageUrl !== "string") {
        return res.status(400).json({ message: "Invalid image URL" });
      }

      data.imageUrl = imageUrl;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res
          .status(400)
          .json({ message: "isActive must be true or false" });
      }

      data.isActive = isActive;
    }

    // Record a stock movement if this update changes the stock.
    const product = await prisma.$transaction(async (tx) => {
      const before = await tx.product.findUnique({
        where: { id },
        select: { stockQuantity: true },
      });

      const updated = await tx.product.update({
        where: { id },
        data,
        include: {
          category: true,
        },
      });

      if (updated.stockQuantity !== before.stockQuantity) {
        await tx.stockMovement.create({
          data: {
            productId: id,
            adminId: req.user.id,
            previousQuantity: before.stockQuantity,
            newQuantity: updated.stockQuantity,
            changeAmount: updated.stockQuantity - before.stockQuantity,
            reason: "Product update",
          },
        });
      }

      return updated;
    });

    return res.status(200).json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// DELETE /api/products/:id
// Soft delete: product becomes inactive instead of being permanently removed
exports.deleteProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    await prisma.product.update({
      where: { id },
      data: { isActive: false },
    });

    return res.status(200).json({
      message: "Product deactivated successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET /api/products/admin/low-stock
// Get active products with stock at or below the threshold
exports.getLowStockProducts = async (req, res) => {
  try {
    const threshold = Number(req.query.threshold ?? 5);

    if (!Number.isInteger(threshold) || threshold < 0) {
      return res.status(400).json({
        message: "Threshold must be a non-negative integer",
      });
    }

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        stockQuantity: {
          lte: threshold,
        },
      },
      include: {
        category: true,
      },
      orderBy: {
        stockQuantity: "asc",
      },
    });

    return res.status(200).json({
      total: products.length,
      threshold,
      products,
    });
  } catch (error) {
    console.error("Get low-stock products error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// PATCH /api/products/:id/stock
// Admin only: Update product stock quantity

exports.updateProductStock = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { stockQuantity, reason } = req.body || {};

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const parsedStock = Number(stockQuantity);

    if (
      stockQuantity === undefined ||
      stockQuantity === null ||
      stockQuantity === "" ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      return res.status(400).json({
        message: "Stock quantity must be a non-negative integer",
      });
    }

    if (reason !== undefined && reason !== null && typeof reason !== "string") {
      return res.status(400).json({
        message: "Reason must be a string",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingProduct = await tx.product.findUnique({
        where: { id },
      });

      if (!existingProduct) {
        return null;
      }

      const previousQuantity = existingProduct.stockQuantity;

      const product = await tx.product.update({
        where: { id },
        data: {
          stockQuantity: parsedStock,
        },
      });

      const movement = await tx.stockMovement.create({
        data: {
          productId: id,
          adminId: req.user.id,
          previousQuantity,
          newQuantity: parsedStock,
          changeAmount: parsedStock - previousQuantity,
          reason: reason?.trim() || null,
        },
      });

      return { product, movement };
    });

    if (!result) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({
      message: "Stock updated and movement recorded successfully",
      product: result.product,
      movement: result.movement,
    });
  } catch (error) {
    console.error("Update product stock error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET /api/products/admin/stock-history
// Admin only: View stock movement history
exports.getStockHistory = async (req, res) => {
  try {
    const { productId, page = 1, limit = 10 } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters",
      });
    }

    const where = {};

    if (productId !== undefined) {
      const parsedProductId = Number(productId);

      if (!Number.isInteger(parsedProductId) || parsedProductId < 1) {
        return res.status(400).json({
          message: "Invalid product ID",
        });
      }

      where.productId = parsedProductId;
    }

    const [movements, total] = await prisma.$transaction([
      prisma.stockMovement.findMany({
        where,
        include: {
          product: {
            select: {
              id: true,
              name: true,
            },
          },
          admin: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (pageNumber - 1) * limitNumber,
        take: limitNumber,
      }),

      prisma.stockMovement.count({ where }),
    ]);

    return res.status(200).json({
      total,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(total / limitNumber),
      },
      movements,
    });
  } catch (error) {
    console.error("Get stock history error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
