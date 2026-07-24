export interface ChatBook {
  id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  sourceType: "library" | "peer";
  ownerId?: string;
  ownerName?: string;
  availabilityStatus: "available" | "borrowed" | "requested" | "unavailable";
  coverImage?: string;
  condition?: string;
  lendingDurationDays?: number;
  wishlistCount: number;
  borrowCount: number;
  rating?: number;
  review?: string;
}

export interface ChatResponse {
  intent: string;
  answer: string;
  books?: ChatBook[];
  quickActions?: string[];
}

const API_BASE_URL = "http://localhost:4000/api";

export async function sendChatMessage(message: string): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/ai/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message })
  });

  if (!response.ok) {
    throw new Error("Failed to get chatbot response");
  }

  return response.json();
}