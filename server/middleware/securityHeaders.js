// Safety headers added to EVERY answer from the API. They tell the visitor's
// browser to be careful. This API only ever sends data (JSON), never web pages,
// so we can be very strict.

export function securityHeaders(req, res, next) {
  // Do not guess what kind of file this is: trust what we say it is
  res.set("X-Content-Type-Options", "nosniff");
  // Nobody may put our answers inside a frame on their website
  res.set("X-Frame-Options", "DENY");
  // This API sends no pages, so nothing on it may load scripts, images or frames
  res.set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  // Do not tell other sites where the visitor came from
  res.set("Referrer-Policy", "no-referrer");
  // This API never needs the camera, microphone or location
  res.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  // Only ever talk to this server over a secure (https) connection
  res.set("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
  next();
}
