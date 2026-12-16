const prisma = require("../config/prisma");

// Get all addresses belonging to the logged-in user
exports.getAddresses = async (req, res) => {
  try {
    const addresses = await prisma.address.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });

    res.status(200).json({
      total: addresses.length,
      addresses,
    });
  } catch (error) {
    console.error("Get addresses error:", error);

    res.status(500).json({
      message: "Failed to retrieve addresses",
    });
  }
};

// Add a new address
exports.createAddress = async (req, res) => {
  try {
    const { fullName, phone, street, city, country, postalCode, isDefault } =
      req.body;

    if (
      !fullName?.trim() ||
      !phone?.trim() ||
      !street?.trim() ||
      !city?.trim() ||
      !country?.trim()
    ) {
      return res.status(400).json({
        message: "Full name, phone, street, city and country are required",
      });
    }

    if (isDefault !== undefined && typeof isDefault !== "boolean") {
      return res.status(400).json({
        message: "isDefault must be true or false",
      });
    }

    const shouldBeDefault = isDefault === true;

    const address = await prisma.$transaction(async (tx) => {
      if (shouldBeDefault) {
        await tx.address.updateMany({
          where: { userId: req.user.id },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          userId: req.user.id,
          fullName: fullName.trim(),
          phone: phone.trim(),
          street: street.trim(),
          city: city.trim(),
          country: country.trim(),
          postalCode: postalCode?.trim() || null,
          isDefault: shouldBeDefault,
        },
      });
    });

    res.status(201).json({
      message: "Address created successfully",
      address,
    });
  } catch (error) {
    console.error("Create address error:", error);

    res.status(500).json({
      message: "Failed to create address",
    });
  }
};

// Update an existing address
exports.updateAddress = async (req, res) => {
  try {
    const addressId = Number(req.params.id);

    if (!Number.isInteger(addressId) || addressId <= 0) {
      return res.status(400).json({
        message: "Invalid address ID",
      });
    }

    const { fullName, phone, street, city, country, postalCode, isDefault } =
      req.body;

    if (
      fullName !== undefined &&
      (typeof fullName !== "string" || !fullName.trim())
    ) {
      return res.status(400).json({
        message: "Full name cannot be empty",
      });
    }

    if (phone !== undefined && (typeof phone !== "string" || !phone.trim())) {
      return res.status(400).json({
        message: "Phone cannot be empty",
      });
    }

    if (
      street !== undefined &&
      (typeof street !== "string" || !street.trim())
    ) {
      return res.status(400).json({
        message: "Street cannot be empty",
      });
    }

    if (city !== undefined && (typeof city !== "string" || !city.trim())) {
      return res.status(400).json({
        message: "City cannot be empty",
      });
    }

    if (
      country !== undefined &&
      (typeof country !== "string" || !country.trim())
    ) {
      return res.status(400).json({
        message: "Country cannot be empty",
      });
    }

    if (
      postalCode !== undefined &&
      postalCode !== null &&
      typeof postalCode !== "string"
    ) {
      return res.status(400).json({
        message: "Postal code must be a string",
      });
    }

    if (isDefault !== undefined && typeof isDefault !== "boolean") {
      return res.status(400).json({
        message: "isDefault must be true or false",
      });
    }

    const existingAddress = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: req.user.id,
      },
    });

    if (!existingAddress) {
      return res.status(404).json({
        message: "Address not found",
      });
    }

    const data = {};

    if (fullName !== undefined) data.fullName = fullName.trim();
    if (phone !== undefined) data.phone = phone.trim();
    if (street !== undefined) data.street = street.trim();
    if (city !== undefined) data.city = city.trim();
    if (country !== undefined) data.country = country.trim();
    if (postalCode !== undefined) {
      data.postalCode = postalCode?.trim() || null;
    }

    const updatedAddress = await prisma.$transaction(async (tx) => {
      if (isDefault === true) {
        await tx.address.updateMany({
          where: { userId: req.user.id },
          data: { isDefault: false },
        });

        data.isDefault = true;
      }

      if (isDefault === false) {
        data.isDefault = false;
      }

      return tx.address.update({
        where: { id: addressId },
        data,
      });
    });

    res.status(200).json({
      message: "Address updated successfully",
      address: updatedAddress,
    });
  } catch (error) {
    console.error("Update address error:", error);

    res.status(500).json({
      message: "Failed to update address",
    });
  }
};

// Delete an address
exports.deleteAddress = async (req, res) => {
  try {
    const addressId = Number(req.params.id);

    if (!Number.isInteger(addressId) || addressId <= 0) {
      return res.status(400).json({
        message: "Invalid address ID",
      });
    }

    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: req.user.id,
      },
    });

    if (!address) {
      return res.status(404).json({
        message: "Address not found",
      });
    }

    await prisma.address.delete({
      where: { id: addressId },
    });

    res.status(200).json({
      message: "Address deleted successfully",
    });
  } catch (error) {
    console.error("Delete address error:", error);

    res.status(500).json({
      message: "Failed to delete address",
    });
  }
};

// Set an address as the default address
exports.setDefaultAddress = async (req, res) => {
  try {
    const addressId = Number(req.params.id);

    if (!Number.isInteger(addressId) || addressId <= 0) {
      return res.status(400).json({
        message: "Invalid address ID",
      });
    }

    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: req.user.id,
      },
    });

    if (!address) {
      return res.status(404).json({
        message: "Address not found",
      });
    }

    const updatedAddress = await prisma.$transaction(async (tx) => {
      await tx.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });

      return tx.address.update({
        where: { id: addressId },
        data: { isDefault: true },
      });
    });

    res.status(200).json({
      message: "Default address updated successfully",
      address: updatedAddress,
    });
  } catch (error) {
    console.error("Set default address error:", error);

    res.status(500).json({
      message: "Failed to set default address",
    });
  }
};
