import Book, { IBookDocument } from "../models/Book";
import BorrowRequest from "../models/BorrowRequest";
import WishlistItem from "../models/WishlistItem";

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

function normalize(value: string): string {
  return value.toLowerCase().trim();
}

function includesAny(text: string, keywords: string[]): boolean {
  return keywords.some((keyword) => text.includes(keyword));
}

function serializeBook(book: IBookDocument): ChatBook {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    category: book.category,
    description: book.description,
    sourceType: book.sourceType,
    ownerId: book.ownerId,
    ownerName: book.ownerName,
    availabilityStatus: book.availabilityStatus,
    coverImage: book.coverImage,
    condition: book.condition,
    lendingDurationDays: book.lendingDurationDays,
    wishlistCount: book.wishlistCount,
    borrowCount: book.borrowCount,
    rating: book.rating,
    review: book.review
  };
}

function getBookScore(book: IBookDocument, message: string): number {
  const query = normalize(message);

  const title = normalize(book.title || "");
  const author = normalize(book.author || "");
  const category = normalize(book.category || "");
  const description = normalize(book.description || "");
  const ownerName = normalize(book.ownerName || "");
  const review = normalize(book.review || "");

  let score = 0;

  if (query.includes(title) || title.includes(query)) score += 20;
  if (query.includes(author) || author.includes(query)) score += 12;
  if (query.includes(category) || category.includes(query)) score += 10;
  if (query.includes(ownerName) || ownerName.includes(query)) score += 8;

  const words = query.split(/\s+/).filter(Boolean);

  for (const word of words) {
    if (title.includes(word)) score += 6;
    if (author.includes(word)) score += 5;
    if (category.includes(word)) score += 5;
    if (description.includes(word)) score += 2;
    if (ownerName.includes(word)) score += 2;
    if (review.includes(word)) score += 2;
  }

  if (query.includes("available") && book.availabilityStatus === "available") {
    score += 10;
  }

  if (query.includes("borrowed") && book.availabilityStatus === "borrowed") {
    score += 10;
  }

  if (
    includesAny(query, ["peer", "colleague", "shared", "personal"]) &&
    book.sourceType === "peer"
  ) {
    score += 10;
  }

  if (
    includesAny(query, ["library", "office library", "official"]) &&
    book.sourceType === "library"
  ) {
    score += 10;
  }

  if (includesAny(query, ["popular", "trending", "most borrowed"])) {
    score += book.borrowCount + book.wishlistCount;
  }

  return score;
}

function formatBookList(books: IBookDocument[]): string {
  if (!books.length) {
    return "I could not find matching books right now.";
  }

  return books
    .map((book, index) => {
      const source =
        book.sourceType === "library"
          ? "Office Library"
          : `Shared by ${book.ownerName || "a colleague"}`;

      return `${index + 1}. ${book.title} by ${book.author} • ${book.category} • ${book.availabilityStatus} • ${source}`;
    })
    .join("\n");
}

async function findBookFromMessage(message: string): Promise<IBookDocument | null> {
  const allBooks = await Book.find();

  const exactMatch = allBooks.find((book) =>
    normalize(message).includes(normalize(book.title))
  );

  if (exactMatch) {
    return exactMatch;
  }

  const rankedBooks = allBooks
    .map((book) => ({
      book,
      score: getBookScore(book, message)
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return rankedBooks.length ? rankedBooks[0].book : null;
}

function buildBookSummary(book: IBookDocument): string {
  const source =
    book.sourceType === "library"
      ? "from the Office Library"
      : `shared by ${book.ownerName || "a colleague"}`;

  const categoryTips: Record<string, string> = {
    Fiction:
      "This is a good choice for reflection, storytelling, creativity, and a meaningful reading break.",
    "Artificial Intelligence":
      "This is useful for employees interested in AI, future technology, automation, and intelligent systems.",
    AI:
      "This is useful for employees interested in AI, future technology, automation, and intelligent systems.",
    Productivity:
      "This can help with habits, focus, discipline, and better daily work routines.",
    Leadership:
      "This can help readers understand teams, trust, ownership, and people-focused leadership.",
    Communication:
      "This can help employees communicate ideas more clearly and confidently.",
    Cloud:
      "This is useful for cloud, DevOps, scalable systems, and modern technology operations.",
    "Software Engineering":
      "This is useful for developers who want to improve code quality, architecture, and engineering practices.",
    Business:
      "This is useful for strategy, decision-making, and understanding business impact.",
    "Personal Development":
      "This is useful for growth, mindset, habits, and self-improvement."
  };

  return `"${book.title}" by ${book.author} is a ${book.category} book ${source}.

${book.description}

AI take:
${categoryTips[book.category] || "This book can help employees learn, reflect, and grow through shared reading."}`;
}

async function getAvailabilityAnswer(book: IBookDocument): Promise<string> {
  const source =
    book.sourceType === "library"
      ? "the Office Library"
      : `${book.ownerName || "a colleague"}'s shared collection`;

  if (book.availabilityStatus === "available") {
    return `Yes, "${book.title}" is currently available from ${source}. You can request it now.`;
  }

  if (book.availabilityStatus === "borrowed") {
    const alternatives = await Book.find({
      id: { $ne: book.id },
      category: book.category,
      availabilityStatus: "available"
    }).limit(3);

    const alternativeText = alternatives.length
      ? `\n\nSimilar available books:\n${formatBookList(alternatives)}`
      : "";

    return `"${book.title}" is currently borrowed from ${source}.${alternativeText}`;
  }

  if (book.availabilityStatus === "requested") {
    return `"${book.title}" already has a pending request. You can wishlist it or check similar available books.`;
  }

  return `"${book.title}" is currently unavailable. You can wishlist it so admins know it is in demand.`;
}

async function recommendBooksForGoal(message: string): Promise<IBookDocument[]> {
  const query = normalize(message);

  let categories: string[] = [];

  if (
    includesAny(query, [
      "ai",
      "artificial intelligence",
      "generative ai",
      "machine learning",
      "llm",
      "chatbot"
    ])
  ) {
    categories = [
      "Artificial Intelligence",
      "AI",
      "Technology",
      "Software Engineering",
      "Cloud"
    ];
  } else if (
    includesAny(query, [
      "developer",
      "software",
      "coding",
      "fullstack",
      "full stack",
      "engineer"
    ])
  ) {
    categories = [
      "Software Engineering",
      "Technology",
      "Cloud",
      "Productivity"
    ];
  } else if (
    includesAny(query, ["leader", "leadership", "manager", "team lead"])
  ) {
    categories = ["Leadership", "Communication", "Business"];
  } else if (
    includesAny(query, ["communication", "presentation", "storytelling"])
  ) {
    categories = ["Communication", "Leadership", "Business"];
  } else if (
    includesAny(query, ["habit", "focus", "productivity", "growth", "mindset"])
  ) {
    categories = ["Productivity", "Personal Development", "Fiction"];
  } else if (
    includesAny(query, ["fiction", "story", "novel", "relax", "break"])
  ) {
    categories = ["Fiction"];
  }

  if (categories.length) {
    return Book.find({
      category: { $in: categories }
    })
      .sort({ borrowCount: -1, wishlistCount: -1, rating: -1 })
      .limit(5);
  }

  return Book.find()
    .sort({ borrowCount: -1, wishlistCount: -1, rating: -1 })
    .limit(5);
}

function buildLearningPath(books: IBookDocument[]): string {
  if (!books.length) {
    return "I could not build a reading path yet because I did not find enough matching books.";
  }

  const reasons = [
    "Start here to build interest and foundation.",
    "Read this next to deepen your understanding.",
    "Use this to connect ideas with practical work.",
    "This helps you mature your thinking.",
    "Finish with this to broaden your perspective."
  ];

  return [
    "Here is a smart reading path for your goal:",
    "",
    ...books.map((book, index) => {
      return `${index + 1}. ${book.title} • ${reasons[index] || "Useful next step for your goal."}`;
    })
  ].join("\n");
}

async function generateReminder(message: string): Promise<string> {
  const book = await findBookFromMessage(message);

  if (!book) {
    return "Please mention the book name and I can generate a friendly return reminder.";
  }

  const request = await BorrowRequest.findOne({
    $or: [
      { bookId: book.id },
      { bookTitle: book.title }
    ],
    status: { $in: ["approved", "overdue", "pending"] }
  }).sort({ updatedAt: -1 });

  if (!request) {
    return `"${book.title}" does not have an active borrow request right now.`;
  }

  if (request.status === "overdue") {
    return `Hi ${request.requesterName}, gentle reminder that "${request.bookTitle}" is overdue. Please return it when convenient so another colleague can enjoy it too. If you need more time, please connect with ${request.ownerName}.`;
  }

  if (request.status === "pending") {
    return `"${request.bookTitle}" is still pending approval. Once approved, I can generate a return reminder.`;
  }

  return `Hi ${request.requesterName}, just a friendly reminder that "${request.bookTitle}" is due on ${request.dueDate}. Hope you are enjoying the read. Please return it on time so others can benefit from it too.`;
}

async function getAdminInsights(): Promise<string> {
  const popularBooks = await Book.find()
    .sort({ borrowCount: -1, wishlistCount: -1, rating: -1 })
    .limit(5);

  const overdueRequests = await BorrowRequest.find({
    status: "overdue"
  }).limit(5);

  let mostWantedText = "Wishlist data is not available yet.";

  try {
    const mostWanted = await WishlistItem.find({
      type: "missing"
    })
      .sort({ upvotes: -1 })
      .limit(5);

    if (mostWanted.length) {
      mostWantedText = mostWanted
        .map(
          (item, index) =>
            `${index + 1}. ${item.title} by ${item.author} • ${item.upvotes} upvotes`
        )
        .join("\n");
    }
  } catch {
    mostWantedText = "Wishlist model is not connected yet.";
  }

  const popularText = popularBooks.length
    ? popularBooks
        .map(
          (book, index) =>
            `${index + 1}. ${book.title} • ${book.borrowCount} borrows • ${book.wishlistCount} wishlists`
        )
        .join("\n")
    : "No popular book data found yet.";

  const overdueText = overdueRequests.length
    ? overdueRequests
        .map(
          (request) =>
            `${request.bookTitle} is overdue. Borrower: ${request.requesterName}`
        )
        .join("\n")
    : "No overdue books found.";

  return [
    "Here are AI-powered library insights:",
    "",
    "Most wanted missing books:",
    mostWantedText,
    "",
    "Most popular books:",
    popularText,
    "",
    "Overdue attention:",
    overdueText
  ].join("\n");
}

export async function handleLibraryChat(
  message: string
): Promise<ChatResponse> {
  const query = normalize(message);

  if (!query) {
    return {
      intent: "empty",
      answer:
        "Ask me anything about books, recommendations, availability, peer sharing, reminders, or wishlist trends.",
      quickActions: [
        "Show available books",
        "Recommend books for AI Engineer",
        "Find books shared by colleagues",
        "Which books should library buy next?"
      ]
    };
  }

  if (includesAny(query, ["hi", "hello", "hey"])) {
    return {
      intent: "greeting",
      answer:
        "Hi! I am your ShelfBridge AI Librarian. I can help you discover books, check availability, recommend reading paths, find peer-shared books, and generate return reminders.",
      quickActions: [
        "Show available books",
        "Recommend books for becoming an AI engineer",
        "Find books shared by colleagues",
        "Which books should library buy next?"
      ]
    };
  }

  if (
    includesAny(query, ["summary", "summarize", "tell me about", "what is"])
  ) {
    const book = await findBookFromMessage(message);

    if (book) {
      return {
        intent: "book_summary",
        answer: buildBookSummary(book),
        books: [serializeBook(book)],
        quickActions: [
          `Is ${book.title} available?`,
          `Recommend similar books to ${book.title}`,
          `Generate reminder for ${book.title}`
        ]
      };
    }
  }

  if (
    includesAny(query, [
      "available",
      "availability",
      "can i borrow",
      "is",
      "borrow"
    ])
  ) {
    const book = await findBookFromMessage(message);

    if (book) {
      return {
        intent: "availability",
        answer: await getAvailabilityAnswer(book),
        books: [serializeBook(book)],
        quickActions: [
          "Show similar available books",
          "Find peer shared books",
          "Show popular books"
        ]
      };
    }
  }

  if (
    includesAny(query, [
      "recommend",
      "suggest",
      "what should i read",
      "learning path",
      "become",
      "career goal"
    ])
  ) {
    const recommendedBooks = await recommendBooksForGoal(message);

    if (includesAny(query, ["path", "journey", "become", "goal"])) {
      return {
        intent: "learning_path",
        answer: buildLearningPath(recommendedBooks),
        books: recommendedBooks.map(serializeBook),
        quickActions: [
          "Show only available books",
          "Summarize first book",
          "Find peer shared books"
        ]
      };
    }

    return {
      intent: "recommendation",
      answer: [
        "Here are smart recommendations for you:",
        "",
        formatBookList(recommendedBooks)
      ].join("\n"),
      books: recommendedBooks.map(serializeBook),
      quickActions: [
        "Create AI Engineer reading path",
        "Show available books",
        "Show most popular books"
      ]
    };
  }

  if (includesAny(query, ["reminder", "return reminder", "due", "overdue"])) {
    return {
      intent: "reminder",
      answer: await generateReminder(message),
      quickActions: [
        "Show overdue books",
        "Show borrow requests",
        "Generate reminder for The Alchemist"
      ]
    };
  }

  if (
    includesAny(query, [
      "most wanted",
      "buy next",
      "library buy",
      "wishlist trend",
      "admin insight",
      "insight"
    ])
  ) {
    return {
      intent: "admin_insights",
      answer: await getAdminInsights(),
      quickActions: [
        "Show most popular books",
        "Show missing books",
        "Show overdue books"
      ]
    };
  }

  if (includesAny(query, ["popular", "trending", "most borrowed"])) {
    const popularBooks = await Book.find()
      .sort({ borrowCount: -1, wishlistCount: -1, rating: -1 })
      .limit(5);

    return {
      intent: "popular_books",
      answer: `These are the most popular books right now:\n\n${formatBookList(
        popularBooks
      )}`,
      books: popularBooks.map(serializeBook),
      quickActions: [
        "Show available popular books",
        "Recommend for my role",
        "Show most wishlisted books"
      ]
    };
  }

  if (
    includesAny(query, ["peer", "colleague", "shared by", "personal books"])
  ) {
    const peerBooks = await Book.find({
      sourceType: "peer"
    })
      .sort({ updatedAt: -1 })
      .limit(8);

    return {
      intent: "peer_books",
      answer: `Here are books shared by colleagues:\n\n${formatBookList(
        peerBooks
      )}`,
      books: peerBooks.map(serializeBook),
      quickActions: [
        "Show only available peer books",
        "How to add my own book?",
        "Most popular peer books"
      ]
    };
  }

  const allBooks = await Book.find();

  const rankedBooks = allBooks
    .map((book) => ({
      book,
      score: getBookScore(book, message)
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.book)
    .slice(0, 5);

  if (rankedBooks.length) {
    return {
      intent: "search",
      answer: `I found these matching books:\n\n${formatBookList(rankedBooks)}`,
      books: rankedBooks.map(serializeBook),
      quickActions: [
        "Show only available results",
        "Recommend similar books",
        "Show summaries"
      ]
    };
  }

  return {
    intent: "fallback",
    answer:
      "I could not find an exact match, but I can help you search by title, author, topic, availability, or peer-shared books. Try asking: “Is The Alchemist available?”, “Show available fiction books”, or “Recommend books for AI Engineer.”",
    quickActions: [
      "Recommend books for AI Engineer",
      "Show available books",
      "Find books shared by colleagues",
      "Which books should library buy next?"
    ]
  };
}