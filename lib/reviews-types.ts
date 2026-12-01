export interface ReviewMedia {
  url: string;
  type: "image" | "video";
}

export interface UserReview {
  id: string;
  name: string;
  email?: string;
  city?: string;
  orderId?: string;
  product?: string;
  rating: number; // 1-5
  text: string;
  media: ReviewMedia[];
  status: "pending" | "approved" | "hidden";
  createdAt: string;
}
