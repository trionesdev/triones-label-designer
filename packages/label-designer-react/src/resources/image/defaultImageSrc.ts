const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 200 150">
  <rect width="200" height="150" fill="#f5f5f5"/>
  <rect x="60" y="35" width="80" height="60" rx="4" fill="#dcdcdc"/>
  <circle cx="85" cy="55" r="8" fill="#bfbfbf"/>
  <path d="M60 95 L95 70 L115 85 L140 60 L140 95 Z" fill="#bfbfbf"/>
</svg>`

export const DEFAULT_IMAGE_SRC =
  `data:image/svg+xml,${encodeURIComponent(svg)}`
