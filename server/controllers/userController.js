// userController.js - User profile and account management
import User from "../models/User.js";
import { uploadToCloudinary } from "../utils/cloudinary.js";
import { logger } from "../utils/logger.js";

/**
 * Get current user profile
 * GET /api/users/profile
 */
export const getCurrentUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password -refreshToken")
      .populate("doctorProfile")
      .populate("patientProfile");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    logger.error(`Error fetching user profile: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching profile",
      error: error.message,
    });
  }
};

/**
 * Update user profile
 * PUT /api/users/profile
 */
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email, phone, bio } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if email is already in use
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already in use",
        });
      }
    }

    // Update fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (bio) user.bio = bio;

    await user.save();

    logger.info(`User profile ${userId} updated`);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    logger.error(`Error updating user profile: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error updating profile",
      error: error.message,
    });
  }
};

/**
 * Upload avatar
 * POST /api/users/avatar
 */
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file provided",
      });
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: "Only image files are allowed (jpeg, png, webp, gif)",
      });
    }

    // Validate file size (max 5MB)
    if (req.file.size > 5 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: "Image must be smaller than 5MB",
      });
    }

    let avatarUrl;

    // Check if Cloudinary is properly configured
    const cloudinaryConfigured =
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloudinary_cloud_name' &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_KEY !== 'your_cloudinary_api_key' &&
      process.env.CLOUDINARY_API_SECRET &&
      process.env.CLOUDINARY_API_SECRET !== 'your_cloudinary_api_secret';

    if (cloudinaryConfigured) {
      // Upload to Cloudinary
      const fileBuffer = req.file.buffer;
      const fileName = `avatar_${req.user.id}_${Date.now()}`;
      const result = await uploadToCloudinary(fileBuffer, fileName);
      avatarUrl = result.secure_url;
      logger.info(`Avatar uploaded to Cloudinary for user ${req.user.id}`);
    } else {
      // Fallback: Store as Base64 data URL in MongoDB
      const base64 = req.file.buffer.toString('base64');
      avatarUrl = `data:${req.file.mimetype};base64,${base64}`;
      logger.info(`Avatar stored as Base64 for user ${req.user.id} (Cloudinary not configured)`);
    }

    // Update user avatar in DB
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: avatarUrl },
      { new: true }
    ).select('-password -refreshToken');

    logger.info(`Avatar updated for user ${req.user.id}`);

    res.status(200).json({
      success: true,
      message: "Avatar uploaded successfully",
      data: user,
    });
  } catch (error) {
    logger.error(`Error uploading avatar: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error uploading avatar",
      error: error.message,
    });
  }
};


/**
 * Change password
 * PUT /api/users/change-password
 */
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New passwords do not match",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const user = await User.findById(userId).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Verify current password
    const isPasswordCorrect = await user.matchPassword(currentPassword);

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Hash new password
    user.password = newPassword;
    await user.save();

    logger.info(`Password changed for user ${userId}`);

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    logger.error(`Error changing password: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error changing password",
      error: error.message,
    });
  }
};

/**
 * Get user by ID
 * GET /api/users/:id
 */
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password -refreshToken")
      .populate("doctorProfile")
      .populate("patientProfile");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    logger.error(`Error fetching user: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching user",
      error: error.message,
    });
  }
};

/**
 * Search users
 * GET /api/users/search
 */
export const searchUsers = async (req, res) => {
  try {
    const { query, role } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    let filter = {
      $or: [
        { name: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
      ],
    };

    if (role) {
      filter.role = role;
    }

    const users = await User.find(filter)
      .select("-password -refreshToken")
      .limit(20);

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    logger.error(`Error searching users: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error searching users",
      error: error.message,
    });
  }
};

/**
 * Delete account
 * DELETE /api/users/account
 */
export const deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;
    const userId = req.user.id;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    const user = await User.findById(userId).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Verify password
    const isPasswordCorrect = await user.matchPassword(password);

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Password is incorrect",
      });
    }

    // Delete user
    await User.findByIdAndDelete(userId);

    logger.info(`Account deleted for user ${userId}`);

    res.status(200).json({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    logger.error(`Error deleting account: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error deleting account",
      error: error.message,
    });
  }
};

/**
 * Get public profile
 * GET /api/users/public/:id
 */
export const getPublicProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("name email avatar role bio doctorProfile")
      .populate("doctorProfile", "specialization yearsOfExperience rating");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    logger.error(`Error fetching public profile: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching profile",
      error: error.message,
    });
  }
};

/**
 * Update notification preferences
 * PUT /api/users/notification-preferences
 */
export const updateNotificationPreferences = async (req, res) => {
  try {
    const userId = req.user.id;
    const preferences = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { notificationPreferences: preferences },
      { new: true }
    );

    logger.info(`Notification preferences updated for user ${userId}`);

    res.status(200).json({
      success: true,
      message: "Preferences updated successfully",
      data: user,
    });
  } catch (error) {
    logger.error(`Error updating preferences: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error updating preferences",
      error: error.message,
    });
  }
};

/**
 * Add funds to wallet
 * POST /api/users/wallet/add
 */
export const addWalletFunds = async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount } = req.body;

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid positive amount",
      });
    }

    if (Number(amount) > 10000) {
      return res.status(400).json({
        success: false,
        message: "Maximum single top-up is $10,000",
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $inc: { walletBalance: Number(amount) } },
      { new: true }
    ).select('-password -refreshToken');

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    logger.info(`Wallet funded: user ${userId} added $${amount}. New balance: $${user.walletBalance}`);

    res.status(200).json({
      success: true,
      message: `$${Number(amount).toFixed(2)} added to wallet`,
      data: {
        walletBalance: user.walletBalance,
        user,
      },
    });
  } catch (error) {
    logger.error(`Error adding wallet funds: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error adding funds",
      error: error.message,
    });
  }
};

/**
 * Get wallet balance
 * GET /api/users/wallet/balance
 */
export const getWalletBalance = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('walletBalance');

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      data: { walletBalance: user.walletBalance || 0 },
    });
  } catch (error) {
    logger.error(`Error fetching wallet balance: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching balance",
      error: error.message,
    });
  }
};
