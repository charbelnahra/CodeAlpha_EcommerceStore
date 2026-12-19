const prisma = require("../config/prisma");

// ============================================================
// CREATE COUPON (ADMIN)
// POST /api/coupons
// ============================================================

exports.createCoupon = async (req, res) => {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      usageLimit,
      expiresAt,
    } = req.body;

    if (!code || !discountType || discountValue === undefined) {
      return res.status(400).json({
        message: "Code, discount type, and discount value are required",
      });
    }

    const normalizedCode = String(code).trim().toUpperCase();
    const value = Number(discountValue);

    if (!/^[A-Z0-9_-]+$/.test(normalizedCode)) {
      return res.status(400).json({
        message:
          "Coupon code can only contain letters, numbers, hyphens, and underscores",
      });
    }

    if (!["PERCENTAGE", "FIXED"].includes(discountType)) {
      return res.status(400).json({
        message: "Discount type must be PERCENTAGE or FIXED",
      });
    }

    if (!Number.isFinite(value) || value <= 0) {
      return res.status(400).json({
        message: "Discount value must be greater than zero",
      });
    }

    if (discountType === "PERCENTAGE" && value > 100) {
      return res.status(400).json({
        message: "Percentage discount cannot exceed 100",
      });
    }

    const optionalAmounts = [
      { name: "minOrderAmount", value: minOrderAmount },
      { name: "maxDiscount", value: maxDiscount },
    ];

    for (const amount of optionalAmounts) {
      if (
        amount.value !== undefined &&
        amount.value !== null &&
        (!Number.isFinite(Number(amount.value)) || Number(amount.value) < 0)
      ) {
        return res.status(400).json({
          message: `${amount.name} must be a non-negative number`,
        });
      }
    }

    if (
      usageLimit !== undefined &&
      usageLimit !== null &&
      (!Number.isInteger(Number(usageLimit)) || Number(usageLimit) <= 0)
    ) {
      return res.status(400).json({
        message: "Usage limit must be a positive integer",
      });
    }

    let expirationDate;

    if (expiresAt) {
      expirationDate = new Date(expiresAt);

      if (Number.isNaN(expirationDate.getTime())) {
        return res.status(400).json({
          message: "Invalid expiration date",
        });
      }

      if (expirationDate <= new Date()) {
        return res.status(400).json({
          message: "Expiration date must be in the future",
        });
      }
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: normalizedCode,
        description: description || null,
        discountType,
        discountValue: value,
        minOrderAmount:
          minOrderAmount !== undefined && minOrderAmount !== null
            ? Number(minOrderAmount)
            : null,
        maxDiscount:
          maxDiscount !== undefined && maxDiscount !== null
            ? Number(maxDiscount)
            : null,
        usageLimit:
          usageLimit !== undefined && usageLimit !== null
            ? Number(usageLimit)
            : null,
        expiresAt: expirationDate || null,
        createdBy: req.user.id,
        isActive: true,
      },
    });

    return res.status(201).json({
      message: "Coupon created successfully",
      coupon,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "A coupon with this code already exists",
      });
    }

    console.error("Create coupon error:", error);

    return res.status(500).json({
      message: "Failed to create coupon",
    });
  }
};

// ============================================================
// GET ALL COUPONS (ADMIN)
// GET /api/coupons
// ============================================================

exports.getAllCoupons = async (req, res) => {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      total: coupons.length,
      coupons,
    });
  } catch (error) {
    console.error("Get coupons error:", error);

    return res.status(500).json({
      message: "Failed to retrieve coupons",
    });
  }
};

// ============================================================
// VALIDATE COUPON (PUBLIC)
// POST /api/coupons/validate
// ============================================================

exports.validateCoupon = async (req, res) => {
  try {
    const { code, orderAmount } = req.body;

    if (!code || orderAmount === undefined) {
      return res.status(400).json({
        message: "Coupon code and order amount are required",
      });
    }

    const amount = Number(orderAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        message: "Order amount must be greater than zero",
      });
    }

    const coupon = await prisma.coupon.findUnique({
      where: {
        code: String(code).trim().toUpperCase(),
      },
    });

    if (!coupon || !coupon.isActive) {
      return res.status(404).json({
        message: "Invalid or inactive coupon",
      });
    }

    if (coupon.expiresAt && coupon.expiresAt <= new Date()) {
      return res.status(400).json({
        message: "This coupon has expired",
      });
    }

    if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) {
      return res.status(400).json({
        message: "This coupon has reached its usage limit",
      });
    }

    if (
      coupon.minOrderAmount !== null &&
      amount < Number(coupon.minOrderAmount)
    ) {
      return res.status(400).json({
        message: `Minimum order amount is ${coupon.minOrderAmount}`,
      });
    }

    let discountAmount;

    if (coupon.discountType === "PERCENTAGE") {
      discountAmount = amount * (Number(coupon.discountValue) / 100);

      if (coupon.maxDiscount !== null) {
        discountAmount = Math.min(discountAmount, Number(coupon.maxDiscount));
      }
    } else {
      discountAmount = Number(coupon.discountValue);
    }

    // A discount cannot exceed the order amount.
    discountAmount = Math.min(discountAmount, amount);
    discountAmount = Number(discountAmount.toFixed(2));

    const discountedTotal = Number((amount - discountAmount).toFixed(2));

    return res.status(200).json({
      message: "Coupon applied successfully",
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      orderAmount: Number(amount.toFixed(2)),
      discountAmount,
      discountedTotal,
    });
  } catch (error) {
    console.error("Validate coupon error:", error);

    return res.status(500).json({
      message: "Failed to validate coupon",
    });
  }
};

// ============================================================
// UPDATE COUPON (ADMIN)
// PATCH /api/coupons/:id
// ============================================================

exports.updateCoupon = async (req, res) => {
  try {
    const couponId = Number(req.params.id);

    if (!Number.isInteger(couponId) || couponId <= 0) {
      return res.status(400).json({
        message: "Invalid coupon ID",
      });
    }

    const {
      code,
      description,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      usageLimit,
      expiresAt,
      isActive,
    } = req.body;

    const existingCoupon = await prisma.coupon.findUnique({
      where: { id: couponId },
    });

    if (!existingCoupon) {
      return res.status(404).json({
        message: "Coupon not found",
      });
    }

    const data = {};

    if (code !== undefined) {
      const normalizedCode = String(code).trim().toUpperCase();

      if (!/^[A-Z0-9_-]+$/.test(normalizedCode)) {
        return res.status(400).json({
          message: "Invalid coupon code format",
        });
      }

      data.code = normalizedCode;
    }

    if (description !== undefined) {
      data.description = description || null;
    }

    if (discountType !== undefined) {
      if (!["PERCENTAGE", "FIXED"].includes(discountType)) {
        return res.status(400).json({
          message: "Invalid discount type",
        });
      }

      data.discountType = discountType;
    }

    if (discountValue !== undefined) {
      const value = Number(discountValue);

      if (!Number.isFinite(value) || value <= 0) {
        return res.status(400).json({
          message: "Discount value must be greater than zero",
        });
      }

      data.discountValue = value;
    }

    const finalType = data.discountType || existingCoupon.discountType;
    const finalValue =
      data.discountValue !== undefined
        ? data.discountValue
        : Number(existingCoupon.discountValue);

    if (finalType === "PERCENTAGE" && finalValue > 100) {
      return res.status(400).json({
        message: "Percentage discount cannot exceed 100",
      });
    }

    for (const field of ["minOrderAmount", "maxDiscount"]) {
      if (req.body[field] !== undefined) {
        if (
          req.body[field] !== null &&
          (!Number.isFinite(Number(req.body[field])) ||
            Number(req.body[field]) < 0)
        ) {
          return res.status(400).json({
            message: `${field} must be non-negative`,
          });
        }

        data[field] = req.body[field] === null ? null : Number(req.body[field]);
      }
    }

    if (usageLimit !== undefined) {
      if (
        usageLimit !== null &&
        (!Number.isInteger(Number(usageLimit)) || Number(usageLimit) <= 0)
      ) {
        return res.status(400).json({
          message: "Usage limit must be a positive integer",
        });
      }

      data.usageLimit = usageLimit === null ? null : Number(usageLimit);
    }

    if (expiresAt !== undefined) {
      if (expiresAt === null) {
        data.expiresAt = null;
      } else {
        const date = new Date(expiresAt);

        if (Number.isNaN(date.getTime())) {
          return res.status(400).json({
            message: "Invalid expiration date",
          });
        }

        data.expiresAt = date;
      }
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          message: "isActive must be true or false",
        });
      }

      data.isActive = isActive;
    }

    const updatedCoupon = await prisma.coupon.update({
      where: { id: couponId },
      data,
    });

    return res.status(200).json({
      message: "Coupon updated successfully",
      coupon: updatedCoupon,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "A coupon with this code already exists",
      });
    }

    console.error("Update coupon error:", error);

    return res.status(500).json({
      message: "Failed to update coupon",
    });
  }
};

// ============================================================
// DELETE COUPON (ADMIN)
// DELETE /api/coupons/:id
// Soft delete: deactivate coupon
// ============================================================

exports.deleteCoupon = async (req, res) => {
  try {
    const couponId = Number(req.params.id);

    if (!Number.isInteger(couponId) || couponId <= 0) {
      return res.status(400).json({
        message: "Invalid coupon ID",
      });
    }

    const coupon = await prisma.coupon.findUnique({
      where: { id: couponId },
    });

    if (!coupon) {
      return res.status(404).json({
        message: "Coupon not found",
      });
    }

    const updatedCoupon = await prisma.coupon.update({
      where: { id: couponId },
      data: { isActive: false },
    });

    return res.status(200).json({
      message: "Coupon deactivated successfully",
      coupon: updatedCoupon,
    });
  } catch (error) {
    console.error("Delete coupon error:", error);

    return res.status(500).json({
      message: "Failed to deactivate coupon",
    });
  }
};

// GET /api/coupons/admin/analytics
exports.getCouponAnalytics = async (req, res) => {
  try {
    const now = new Date();

    const [
      totalCoupons,
      activeCoupons,
      expiredCoupons,
      usageStats,
      mostUsedCoupons,
      discountStats,
    ] = await Promise.all([
      prisma.coupon.count(),

      prisma.coupon.count({
        where: {
          isActive: true,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
      }),

      prisma.coupon.count({
        where: {
          expiresAt: { lte: now },
        },
      }),

      prisma.coupon.aggregate({
        _sum: { usageCount: true },
      }),

      prisma.coupon.findMany({
        orderBy: { usageCount: "desc" },
        take: 5,
        select: {
          id: true,
          code: true,
          discountType: true,
          discountValue: true,
          usageCount: true,
          isActive: true,
        },
      }),

      prisma.order.aggregate({
        _sum: { discountAmount: true },
      }),
    ]);

    res.status(200).json({
      analytics: {
        totalCoupons,
        activeCoupons,
        expiredCoupons,
        totalUses: usageStats._sum.usageCount || 0,
        totalDiscountsGiven: discountStats._sum.discountAmount || 0,
        mostUsedCoupons,
      },
    });
  } catch (error) {
    console.error("Get coupon analytics error:", error);
    res.status(500).json({
      message: "Failed to retrieve coupon analytics",
    });
  }
};
