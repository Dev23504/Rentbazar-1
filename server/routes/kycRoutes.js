
const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const Kyc = require("../models/Kyc");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, WEBP or PDF files are allowed."));
    }
  },
});

const getUserId = (req) => req.user?._id || req.user?.id;

const uploadToCloudinary = (file, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `rentbazar/kyc/${folder}`,
        resource_type: "auto",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );

    stream.end(file.buffer);
  });

const kycFields =
  "name phone email address productId drivingLicenseUrl addressProofUrl selfieUrl status rejectionReason createdAt reviewedAt";

const checkExistingKyc = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const productId = String(req.body.productId || "").trim();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required.",
      });
    }

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    const existingKyc = await Kyc.findOne({
      user: userId,
      productId,
      status: { $in: ["pending", "verified"] },
    }).sort({ createdAt: -1 });

    if (existingKyc) {
      return res.status(existingKyc.status === "verified" ? 200 : 409).json({
        success: true,
        alreadyVerified: existingKyc.status === "verified",
        alreadyPending: existingKyc.status === "pending",
        message:
          existingKyc.status === "verified"
            ? "KYC already verified for this product."
            : "KYC for this product is already pending admin approval.",
        verificationId: existingKyc._id,
        productId,
        status: existingKyc.status,
      });
    }

    next();
  } catch (error) {
    console.error("CHECK EXISTING KYC ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check existing KYC.",
    });
  }
};

router.post(
  "/submit",
  authMiddleware,
  upload.fields([
    { name: "drivingLicense", maxCount: 1 },
    { name: "addressProof", maxCount: 1 },
    { name: "selfie", maxCount: 1 },
  ]),
  checkExistingKyc,
  async (req, res) => {
    try {
      const userId = getUserId(req);
      const { name, phone, email, address } = req.body;
      const productId = String(req.body.productId || "").trim();

      if (
        !name?.trim() ||
        !phone?.trim() ||
        !email?.trim() ||
        !address?.trim() ||
        !productId
      ) {
        return res.status(400).json({
          success: false,
          message: "All fields are required.",
        });
      }

      if (!/^[6-9]\d{9}$/.test(phone.trim())) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid Indian mobile number.",
        });
      }

      const files = req.files || {};

      if (
        !files.drivingLicense?.[0] ||
        !files.addressProof?.[0] ||
        !files.selfie?.[0]
      ) {
        return res.status(400).json({
          success: false,
          message: "All three documents are required.",
        });
      }

      const [
        drivingLicenseUrl,
        addressProofUrl,
        selfieUrl,
      ] = await Promise.all([
        uploadToCloudinary(files.drivingLicense[0], "driving-license"),
        uploadToCloudinary(files.addressProof[0], "address-proof"),
        uploadToCloudinary(files.selfie[0], "selfie"),
      ]);

      const kyc = await Kyc.create({
        user: userId,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        address: address.trim(),
        productId,
        drivingLicenseUrl,
        addressProofUrl,
        selfieUrl,
        status: "pending",
      });

      return res.status(201).json({
        success: true,
        message: "KYC submitted successfully. Waiting for admin approval.",
        verificationId: kyc._id,
        productId,
        status: "pending",
      });
    } catch (error) {
      console.error("KYC submission error:", error);

      return res.status(500).json({
        success: false,
        message: error.message || "Unable to submit KYC.",
      });
    }
  }
);

router.get("/my-status", authMiddleware, async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required.",
      });
    }

    const requests = await Kyc.find({ user: userId })
      .select(kycFields)
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    console.error("MY KYC STATUS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your KYC requests.",
    });
  }
});

router.get("/status/:id", authMiddleware, async (req, res) => {
  try {
    const userId = getUserId(req);

    const kyc = await Kyc.findOne({
      _id: req.params.id,
      user: userId,
    })
      .select(kycFields)
      .lean();

    if (!kyc) {
      return res.status(404).json({
        success: false,
        message: "KYC request not found.",
      });
    }

    return res.status(200).json({
      success: true,
      request: kyc,
      verificationId: kyc._id,
      productId: kyc.productId,
      status: kyc.status,
      rejectionReason: kyc.rejectionReason,
      submittedAt: kyc.createdAt,
      reviewedAt: kyc.reviewedAt,
    });
  } catch (error) {
    console.error("KYC status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch KYC status.",
    });
  }
});

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Each file must be 5 MB or smaller."
          : error.message,
    });
  }

  if (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "File upload failed.",
    });
  }

  next();
});

module.exports = router;
