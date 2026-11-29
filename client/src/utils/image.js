// Ask Cloudinary for a resized, modern-format copy; other hosts are left as-is.
export function imageAt(url, width) {
  if (!url?.startsWith("https://res.cloudinary.com/")) {
    return url;
  }
  return url.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);
}

// Vercel rejects request bodies over 4.5 MB, so leave headroom for other fields.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export async function shrinkImage(file, maxSide = 2000) {
  if (file.size <= 1.5 * 1024 * 1024) {
    return file;
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
  if (!blob || blob.size >= file.size) {
    return file;
  }
  return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, { type: "image/jpeg" });
}
