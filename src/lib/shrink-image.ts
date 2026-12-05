/** Phone photos are 3–10 MB; the server takes 4 MB per request. 1600 px on the long side keeps contract text readable. */
const LONG_SIDE = 1600;

export async function shrinkImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file); // throws where the browser cannot decode (e.g. HEIC outside Safari)
  const scale = Math.min(1, LONG_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
  if (!blob) throw new Error("toBlob failed");
  return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}
