// Uploading a file is a two-step dance:
//   1. ask OUR server for a signature (a permission slip, only given to admins)
//   2. send the file straight to Cloudinary with that slip

// Step 2. Uses XMLHttpRequest because, unlike fetch, it can report progress.
export function uploadToCloudinary({ file, signature, onProgress }) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);
    form.append("api_key", signature.apiKey);
    form.append("timestamp", String(signature.timestamp));
    form.append("signature", signature.signature);
    form.append("folder", signature.folder);
    form.append("allowed_formats", signature.allowedFormats);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", signature.uploadUrl);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      let body = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        // not JSON
      }
      if (xhr.status >= 200 && xhr.status < 300 && body.secure_url) resolve(body);
      else reject(new Error(body?.error?.message || "The upload failed. Please try again."));
    };

    xhr.onerror = () =>
      reject(new Error("Network problem. Please check your connection and try again."));

    xhr.send(form);
  });
}
