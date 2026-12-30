/**
 * Downscale large images/cutouts on a canvas before uploading so they stay
 * well below Vercel's 4.5 MB serverless payload limit while preserving alpha.
 */
export function shrinkBlobForUpload(blob, maxDim = 1400) {
  return new Promise((resolve) => {
    if (!blob || blob.size <= 2.5 * 1024 * 1024) {
      resolve(blob);
      return;
    }
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (out) => resolve(out && out.size < blob.size ? out : blob),
        "image/webp",
        0.92
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(blob);
    };
    img.src = url;
  });
}

/**
 * Safely parse fetch responses even when a proxy/host returns plain-text 413/502 errors.
 */
export async function parseJsonResponse(res) {
  const rawText = await res.text();
  let data = {};
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error(
      res.ok
        ? "Invalid server response."
        : `Server error (${res.status}). Try a smaller photo or retry.`
    );
  }
  if (!res.ok) {
    throw new Error(data.error || "Processing failed");
  }
  return data;
}
