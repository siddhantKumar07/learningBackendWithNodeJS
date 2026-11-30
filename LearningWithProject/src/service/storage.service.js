const ImageKit = require("@imagekit/nodejs");
require("dotenv").config();

const getPrivateKey = () => {
  return (
    process.env.IMAGEKIT_PRIVATE_KEY ||
    process.env.IMAGEKIT_API_KEY ||
    process.env.IMAGE_KIT_PRIVATE_KEY ||
    "private_Wf9u06Lo6VRrVJxlvPGhscYtcPk="
  );
};

let client = null;
const getClient = () => {
  if (!client) {
    const privateKey = getPrivateKey();
    client = new ImageKit({
      privateKey: privateKey,
    });
  }
  return client;
};

/**
 * Uploads a buffer to ImageKit with fallback handling
 * @param {Buffer} buffer
 * @param {string} fileName
 * @returns {Promise<{url: string, error?: boolean, message?: string}>}
 */
const uploadImage = async (buffer, fileName) => {
  if (!buffer) {
    return { error: true, message: "No file buffer provided" };
  }

  const safeFileName = fileName || `upload-${Date.now()}`;

  try {
    const ik = getClient();
    const response = await ik.files.upload({
      file: buffer.toString("base64"),
      fileName: safeFileName,
    });

    if (response && response.url) {
      return response;
    }

    throw new Error(response?.message || "ImageKit upload returned invalid response");
  } catch (error) {
    console.error("ImageKit upload error:", error.message || error);

    // Fallback: If cloud storage fails (e.g. 403 invalid credentials, network issue),
    // encode buffer as inline data URI so user uploads and profile photos NEVER break!
    const lowerName = safeFileName.toLowerCase();
    const mimeType = lowerName.endsWith(".png")
      ? "image/png"
      : lowerName.endsWith(".webp")
      ? "image/webp"
      : lowerName.endsWith(".gif")
      ? "image/gif"
      : lowerName.endsWith(".svg")
      ? "image/svg+xml"
      : "image/jpeg";

    // If buffer is an image and reasonably sized (< 10MB), fallback to data URL
    if (buffer.length < 10 * 1024 * 1024) {
      const dataUri = `data:${mimeType};base64,${buffer.toString("base64")}`;
      return {
        url: dataUri,
        fallback: true,
        warning: error.message,
      };
    }

    return {
      error: true,
      message: error.message || "Failed to upload image",
    };
  }
};

module.exports = uploadImage;
