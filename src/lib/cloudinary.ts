import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/** When several photos go up at once, one connection sometimes hangs. Three short tries fit in Netlify's 60 seconds; the default is one try of a minute. */
export async function uploadJerseyImage(dataUri: string): Promise<{ url: string; publicId: string }> {
  const upload = () =>
    cloudinary.uploader.upload(dataUri, {
      folder: "lka/jerseys",
      timeout: 12_000,
      transformation: [{ width: 1600, height: 1600, crop: "limit", quality: "auto:good", fetch_format: "auto" }],
    });
  const result = await upload().catch(upload).catch(upload);
  return { url: result.secure_url, publicId: result.public_id };
}

export async function destroyImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}
