const Property = require("../models/property");
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

// Upload a single image buffer to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "estatex/properties",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      }
    );

    Readable.from(fileBuffer).pipe(uploadStream);
  });
};

// Upload property images
const uploadPropertyImages = async (req, res) => {
  const uploadedImages = [];

  try {
    const { id } = req.params;

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    if (property.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to upload images for this property.",
      });
    }

    if (property.status === "SOLD") {
      return res.status(400).json({
        success: false,
        message: "Cannot upload images to a sold property.",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one image.",
      });
    }
    const currentImageCount = property.images.length;
    const newImageCount = req.files.length;

    if (currentImageCount + newImageCount > 10) {
    return res.status(400).json({
        success: false,
        message: `You can upload only ${
        10 - currentImageCount
        } more images. Maximum limit is 10 images per property.`,
    });
    }

    for (const file of req.files) {
      const image = await uploadToCloudinary(file.buffer);
      uploadedImages.push(image);
    }

    property.images.push(...uploadedImages);
    await property.save();

    return res.status(200).json({
      success: true,
      message: "Property images uploaded successfully.",
      data: property.images,
    });
  } catch (error) {
    // Remove uploaded Cloudinary images if the operation fails
    await Promise.all(
      uploadedImages.map((image) =>
        cloudinary.uploader.destroy(image.publicId)
      )
    );

    console.error("Property image upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to upload property images.",
    });
  }
};


// Delete a property image
const deletePropertyImage = async (req, res) => {
  try {
    const { id, imageId } = req.params;

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    if (property.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this image.",
      });
    }

    if (property.status === "SOLD") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete images from a sold property.",
      });
    }

    const image = property.images.id(imageId);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found.",
      });
    }

    const result = await cloudinary.uploader.destroy(
      image.publicId,
      { resource_type: "image" }
    );

    if (result.result !== "ok" && result.result !== "not found") {
      return res.status(502).json({
        success: false,
        message: "Unable to delete image from Cloudinary.",
      });
    }

    image.deleteOne();
    await property.save();

    return res.status(200).json({
      success: true,
      message: "Property image deleted successfully.",
      data: property.images,
    });
  } catch (error) {
    console.error("Delete property image error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete property image.",
    });
  }
};

module.exports = { uploadPropertyImages, deletePropertyImage };
