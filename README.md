# AI Librarian

## One Office. One Shared Shelf.

Office Library & Book Trackeris a community-driven workplace library platform that brings together an organization's official library catalogue and employee-owned books into a single searchable experience. The platform encourages knowledge sharing, improves discoverability of available books, and makes borrowing simple through digital workflows and AI-assisted discovery.

---

# [HUMAN-FILL] Problem Statement

Many organizations maintain a physical library, but employees often have limited visibility into available books. At the same time, employees frequently own books they are willing to share with colleagues, yet there is no centralized platform to list or discover them.

As a result:

- Office library books remain underutilized.
- Employee-owned books are difficult to discover.
- There is no unified borrowing experience.
- Employees have limited insight into which books are available or popular.

Office Library & Book Trackeraddresses this challenge by creating a unified catalogue that combines office library resources with peer-shared books while supporting borrowing, wishlists, and AI-powered discovery.

---

# [HUMAN-FILL] Solution Overview

Office Library & Book Trackeris a full-stack web application that combines:

- Official office library books
- Employee-owned shared books
- Borrow request workflows
- Wishlist and demand tracking
- AI-powered book discovery

The platform aims to create a collaborative learning environment where employees can easily discover, borrow, and share knowledge resources.

---

# [HUMAN-FILL] Target Users

### Employees

Employees looking to:

- Discover books
- Borrow books
- Build learning plans
- Share reading recommendations

### Book Owners

Employees willing to:

- Share personal books
- Manage availability
- Approve borrow requests

### Library Administrators

Administrators who:

- Manage office library inventory
- Monitor borrowing activity
- Track demand and wishlist trends

---

# [HUMAN-FILL] User Persona

**Primary Persona:** Workplace Learner

An employee who wants to continuously learn, improve professional skills, and discover valuable books without needing to know whether they belong to the office library or another employee.

**Pain Points**

- Difficult to discover available books.
- Limited knowledge of the office library.
- No easy way to share personal books.
- No recommendation system.

**Goals**

- Find relevant books quickly.
- Borrow books easily.
- Learn from colleagues' recommendations.
- Follow structured learning journeys.

---

# [AI-FILL] Key Implemented Features

## Authentication

Implemented authentication flow including:

- Login
- Signup
- Session persistence
- User profile management

Stored user information includes:

- Name
- Email
- Department
- Avatar
- Role

---

## Unified Catalogue

Users can browse books from:

- Office Library
- Peer Collections

Book information includes:

- Title
- Author
- Category
- Description
- Availability
- Source Type
- Borrow Count
- Wishlist Count

---

## Book Management

Users can:

- Add books
- View book details
- Browse categories
- Manage availability

---

## Borrow Request Workflow

Supported request statuses:

- Pending
- Approved
- Rejected
- Returned

Borrow requests track:

- Requester
- Owner
- Due Date
- Request Status

---

## Wishlist Management

Users can:

- Add wishlist items
- Upvote wishlist entries
- Suggest books not currently available

---

## Admin Experience

Administrative views include:

- Book visibility
- Borrow request monitoring
- Wishlist tracking

---

# [AI-FILL] AI Features

## Office Library & Book Tracker
An AI-powered conversational assistant integrated with the book catalogue.

Capabilities include:

### Natural Language Search

Examples:

```text
Show books shared by colleagues
```

```text
Find fiction books
```

```text
Recommend books for AI Engineer
```

### Availability Assistance

Examples:

```text
Is The Alchemist available?
```

### Learning Path Generation

Examples:

```text
Create a learning path for Full Stack Developer
```

### Recommendation Engine

Recommendations are generated using:

- Book categories
- Popular titles
- Borrow statistics
- Catalogue metadata

---

# [AI-FILL] Technology Stack

## Frontend

- React
- TypeScript
- React Router
- Tailwind CSS
- Context API

## Backend

- Node.js
- Express.js
- TypeScript

## Database

- MongoDB
- Mongoose

## Authentication

- JWT-based Authentication

---

# [AI-FILL] Data Model

## User

```ts
{
  id,
  name,
  email,
  passwordHash,
  department,
  role,
  avatar,
  joinedDate
}
```

## Book

```ts
{
  id,
  title,
  author,
  category,
  description,
  sourceType,
  ownerId,
  ownerName,
  availabilityStatus,
  coverImage,
  wishlistCount,
  borrowCount
}
```

## Borrow Request

```ts
{
  id,
  bookId,
  requesterId,
  ownerId,
  dueDate,
  status
}
```

## Wishlist Item

```ts
{
  id,
  title,
  author,
  type,
  reason,
  upvotes
}
```

---

# [HUMAN-FILL] Impact

Office Library & Book Trackerincreases the visibility and utilization of existing learning resources within an organization.

Benefits include:

- Improved knowledge sharing
- Better discovery of available books
- Increased employee engagement
- Reduced duplication of book purchases
- Stronger internal learning culture

---

# [HUMAN-FILL] Demo Flow

1. User login/signup into AI Librarian.
2. User opens the book catalogue.
3. User searches for a book or category.
4. User checks book availability.
5. User submits a borrow request.
6. User interacts with the AI Librarian.
7. AI recommends books and learning paths.
8. Admin reviews borrowing and wishlist trends.

---

# [AI-FILL] Project Structure

```text
client/
├── components/
├── context/
├── pages/
├── services/
├── types/
└── App.tsx

server/
├── models/
├── routes/
├── controllers/
├── services/
├── middleware/
└── app.ts
```

---

# [HUMAN-FILL] Future Enhancements

## Microsoft Ecosystem Integration

- Microsoft Entra ID Login
- Microsoft Teams Integration
- Outlook Reminder Notifications
- Viva Learning Integration

## AI Enhancements

- Azure OpenAI Integration
- Semantic Search
- Personalized Recommendations
- Reading Behavior Analytics
- Conversational Learning Assistant

## Platform Enhancements

- QR Code Based Borrowing
- Barcode Scanning
- Real-Time Notifications
- Extension Requests
- Mobile Application

---

# Installation

## Frontend

```bash
cd client
npm install
npm run dev
```

## Backend

```bash
cd server
npm install
npm run dev
```

---

# Environment Variables

Backend:

```env
PORT=4000
MONGO_URI=<your_mongodb_connection_string>
JWT_SECRET=<your_jwt_secret>
```

Frontend:

```env
VITE_API_BASE_URL=http://localhost:4000/api
```

---

# Vision

Office Library & Book Trackertransforms a traditional office library into a collaborative learning ecosystem by combining physical resources, personal collections, and AI-powered discovery into one unified experience.