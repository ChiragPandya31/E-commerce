const BASE_URL = "http://localhost:5000";

export default function getImageUrl(image, imageUrl) {
  if (imageUrl) return imageUrl; // cloudinary or external
  if (image) return `${BASE_URL}${image}`; // local upload
  return "/placeholder.png"; // fallback
}
                                                                                                                    