const ImageKit = require("@imagekit/nodejs");
const { toFile } = ImageKit;
require("dotenv").config();

// Lazily configure ImageKit (only when used)
let imageKitClient = null;

const getImageKitClient = () => {
  if (imageKitClient) return imageKitClient;

  const { IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, IMAGEKIT_URL_ENDPOINT } =
    process.env;

  if (!IMAGEKIT_PUBLIC_KEY || !IMAGEKIT_PRIVATE_KEY || !IMAGEKIT_URL_ENDPOINT) {
    throw new Error(
      "ImageKit env vars are missing. Please set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT.",
    );
  }

  imageKitClient = ImageKit({
    publicKey: IMAGEKIT_PUBLIC_KEY,
    privateKey: IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: IMAGEKIT_URL_ENDPOINT,
  });

  return imageKitClient;
};

// Upload image to ImageKit
const uploadImage = async (file, folder, fileName) => {
  try {
    const imageKit = getImageKitClient();
    const uploadFile = await toFile(
      file.buffer,
      fileName || file.originalname,
      { type: file.mimetype },
    );
    const result = await imageKit.files.upload({
      file: uploadFile,
      fileName: fileName || file.originalname,
      folder: `/blog-platform/${folder}`,
      useUniqueFileName: true,
    });

    return {
      success: true,
      fileId: result.fileId,
      url: result.url,
      width: result.width,
      height: result.height,
      size: result.size,
    };
  } catch (error) {
    console.error("Error uploading image to ImageKit:", error);
    throw error;
  }
};

// Delete image from ImageKit
const deleteImage = async (fileId) => {
  try {
    const imageKit = getImageKitClient();
    const result = await imageKit.files.delete(fileId);
    return { success: true, message: "Image deleted successfully" };
  } catch (error) {
    console.error("Error deleting image from ImageKit:", error);
    throw error;
  }
};

// Get optimized image URL with transformations
const getImageUrl = (fileId, transformations = {}) => {
  try {
    const { width, height, quality = 90, format = "auto" } = transformations;

    const params = {
      width,
      height,
      quality,
      format,
    };

    const imageKit = getImageKitClient();
    const src = `${process.env.IMAGEKIT_URL_ENDPOINT}/blog-platform/${fileId}`;
    return imageKit.helper.buildSrc({
      src,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
      transformation: [params],
    });
  } catch (error) {
    console.error("Error generating image URL:", error);
    throw error;
  }
};

// Thumbnail generation
const getThumbnailUrl = (fileId, width = 200, height = 200) => {
  const imageKit = getImageKitClient();
  const src = `${process.env.IMAGEKIT_URL_ENDPOINT}/blog-platform/${fileId}`;
  return imageKit.helper.buildSrc({
    src,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
    transformation: [
      {
        width,
        height,
        format: "auto",
        quality: 80,
      },
    ],
  });
};

module.exports = {
  uploadImage,
  deleteImage,
  getImageUrl,
  getThumbnailUrl,
};
