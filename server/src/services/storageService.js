/**
 * Storage abstraction layer.
 * Uses local disk storage in development and can be swapped for S3/R2/GCS
 * by implementing uploadBuffer() / getPublicUrl() for the cloud provider.
 */
export const buildPublicAssetUrl = (req, folder, filename) => {
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  return `${baseUrl}/uploads/${folder}/${filename}`;
};
