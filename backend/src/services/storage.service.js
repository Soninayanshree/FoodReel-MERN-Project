const ImageKit = require("imagekit");
const env = require("../config/env");

// Initialize ImageKit instance
const imagekit = new ImageKit({
    publicKey: env.IMAGEKIT_PUBLIC_KEY,
    privateKey: env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: env.IMAGEKIT_URL_ENDPOINT,
});

// Upload file to ImageKit
async function uploadFile(file, fileName) {
    const result = await imagekit.upload({
        file: file,
        fileName: fileName,
    });

    return result;
}

// Delete file from ImageKit safely
async function deleteFile(fileId) {
    if (!fileId) return null;
    try {
        return await imagekit.deleteFile(fileId);
    } catch (error) {
        console.error("ImageKit delete error:", error.message);
        return null;
    }
}

module.exports = {
    uploadFile,
    deleteFile,
};
