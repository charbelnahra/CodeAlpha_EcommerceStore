const prisma = require("../config/prisma");

// Get all images for a product
exports.getProductImages = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const images = await prisma.productImage.findMany({
      where: { productId },
      orderBy: { position: "asc" },
    });

    return res.status(200).json({
      total: images.length,
      images,
    });
  } catch (error) {
    console.error("Get product images error:", error);
    return res.status(500).json({
      message: "Could not retrieve product images",
    });
  }
};

// Add an image to a product (admin only)
exports.addProductImage = async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    const { imageUrl, position } = req.body;

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    if (!imageUrl || typeof imageUrl !== "string") {
      return res.status(400).json({ message: "Image URL is required" });
    }

    try {
      const parsedUrl = new URL(imageUrl);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Invalid protocol");
      }
    } catch {
      return res
        .status(400)
        .json({ message: "A valid HTTP or HTTPS image URL is required" });
    }

    if (
      position !== undefined &&
      (!Number.isInteger(position) || position < 0)
    ) {
      return res.status(400).json({
        message: "Position must be a non-negative integer",
      });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const image = await prisma.productImage.create({
      data: {
        productId,
        imageUrl: imageUrl.trim(),
        position: position ?? 0,
      },
    });

    return res.status(201).json({
      message: "Product image added successfully",
      image,
    });
  } catch (error) {
    console.error("Add product image error:", error);
    return res.status(500).json({
      message: "Could not add product image",
    });
  }
};

// Update an image (admin only)
exports.updateProductImage = async (req, res) => {
  try {
    const imageId = Number(req.params.imageId);
    const { imageUrl, position } = req.body;

    if (!Number.isInteger(imageId) || imageId <= 0) {
      return res.status(400).json({ message: "Invalid image ID" });
    }

    const data = {};

    if (imageUrl !== undefined) {
      if (typeof imageUrl !== "string" || !imageUrl.trim()) {
        return res.status(400).json({ message: "Invalid image URL" });
      }

      try {
        const parsedUrl = new URL(imageUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        return res
          .status(400)
          .json({ message: "A valid HTTP or HTTPS image URL is required" });
      }

      data.imageUrl = imageUrl.trim();
    }

    if (position !== undefined) {
      if (!Number.isInteger(position) || position < 0) {
        return res.status(400).json({
          message: "Position must be a non-negative integer",
        });
      }

      data.position = position;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        message: "Provide an image URL or position to update",
      });
    }

    const existingImage = await prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!existingImage) {
      return res.status(404).json({ message: "Image not found" });
    }

    const image = await prisma.productImage.update({
      where: { id: imageId },
      data,
    });

    return res.status(200).json({
      message: "Product image updated successfully",
      image,
    });
  } catch (error) {
    console.error("Update product image error:", error);
    return res.status(500).json({
      message: "Could not update product image",
    });
  }
};

// Delete an image (admin only)
exports.deleteProductImage = async (req, res) => {
  try {
    const imageId = Number(req.params.imageId);

    if (!Number.isInteger(imageId) || imageId <= 0) {
      return res.status(400).json({ message: "Invalid image ID" });
    }

    const existingImage = await prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!existingImage) {
      return res.status(404).json({ message: "Image not found" });
    }

    await prisma.productImage.delete({
      where: { id: imageId },
    });

    return res.status(200).json({
      message: "Product image deleted successfully",
    });
  } catch (error) {
    console.error("Delete product image error:", error);
    return res.status(500).json({
      message: "Could not delete product image",
    });
  }
};
