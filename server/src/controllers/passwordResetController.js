const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");

// Request a password reset
exports.requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    // Prevent account enumeration
    const genericMessage =
      "If the account exists, a password reset link will be sent.";

    if (!user) {
      return res.status(200).json({
        message: genericMessage,
      });
    }

    // Delete previous unused tokens
    await prisma.passwordResetToken.deleteMany({
      where: {
        userId: user.id,
        usedAt: null,
      },
    });

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only its SHA-256 hash
    const tokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    // Email delivery must be connected separately.
    // Never return the raw token in the API response.

    return res.status(200).json({
      message: genericMessage,
    });
  } catch (error) {
    console.error("Password reset request error:", error);

    return res.status(500).json({
      message: "Could not process password reset request",
    });
  }
};

// Reset password using the token
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body || {};

    if (typeof token !== "string" || typeof newPassword !== "string") {
      return res.status(400).json({
        message: "Token and new password are required",
      });
    }

    // Validate token format (32 random bytes = 64 hex characters)
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        message: "Invalid reset token",
      });
    }

    if (newPassword.length < 8 || Buffer.byteLength(newPassword, "utf8") > 72) {
      return res.status(400).json({
        message: "Password must be at least 8 characters and at most 72 bytes",
      });
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!resetRecord || resetRecord.usedAt) {
      return res.status(400).json({
        message: "Invalid or already-used reset token",
      });
    }

    if (resetRecord.expiresAt <= new Date()) {
      return res.status(400).json({
        message: "Reset token has expired",
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    // Update password and invalidate all reset tokens atomically
    await prisma.$transaction(async (tx) => {
      const now = new Date();

      const result = await tx.passwordResetToken.updateMany({
        where: {
          id: resetRecord.id,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: {
          usedAt: now,
        },
      });

      if (result.count !== 1) {
        throw new Error("RESET_TOKEN_INVALID");
      }

      await tx.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash, passwordChangedAt: now },
      });

      // Invalidate every other unused reset token for this user
      await tx.passwordResetToken.updateMany({
        where: {
          userId: resetRecord.userId,
          usedAt: null,
        },
        data: {
          usedAt: now,
        },
      });
    });

    return res.status(200).json({
      message: "Password reset successfully. You can now log in.",
    });
  } catch (error) {
    if (error.message === "RESET_TOKEN_INVALID") {
      return res.status(400).json({
        message: "Invalid, expired, or already-used reset token",
      });
    }

    console.error("Password reset error:", error);

    return res.status(500).json({
      message: "Could not reset password",
    });
  }
};
