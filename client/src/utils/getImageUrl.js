const BASE_URL = `${import.meta.env.VITE_API_URL}/api/products`";

export default function getImageUrl(image, imageUrl) {
  if (imageUrl) return imageUrl; // cloudinary or external
  if (image) return `${BASE_URL}${image}`; // local upload
  return "/placeholder.png"; // fallback
}
