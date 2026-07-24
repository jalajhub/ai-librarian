import type { Book, User } from '../types';

export const getRecommendations = (userId: string) => {
  const recommendations = [
    'Deep Work',
    'The Phoenix Project',
    'Atomic Habits',
    'Life 3.0'
  ];
  return recommendations;
};

export const naturalLanguageBookSearch = (query: string) => {
  const lower = query.toLowerCase();
  if (lower.includes('ai')) return ['AI 2041', 'Life 3.0', 'Deep Work'];
  if (lower.includes('colleague')) return ['Made to Stick', 'Life 3.0', 'The Design of Everyday Things'];
  if (lower.includes('leadership')) return ['The Phoenix Project', 'The Manager\'s Path', 'Radical Candor'];
  if (lower.includes('communication')) return ['Everybody Writes', 'How to Win Friends and Influence People'];
  return ['Atomic Habits', 'Deep Work', 'The Phoenix Project'];
};

export const generateReturnReminder = (book: Book, user: User) => {
  return `Hi ${user.name.split(' ')[0]}, just a gentle reminder that “${book.title}” is due soon. Please return it when convenient so others can enjoy it too.`;
};

export const generateBookSummary = (book: Book) => {
  return `A warm, practical read in ${book.category.toLowerCase()} that is especially useful for thoughtful collaboration and steady growth.`;
};
