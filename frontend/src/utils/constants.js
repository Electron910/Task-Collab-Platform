export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
export const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export const PRIORITIES = [
  { value: 'low', label: 'Low', color: '#10b981' },
  { value: 'medium', label: 'Medium', color: '#3b82f6' },
  { value: 'high', label: 'High', color: '#f59e0b' },
  { value: 'urgent', label: 'Urgent', color: '#ef4444' }
];

export const BOARD_COLORS = [
  '#6366f1', '#ec4899', '#f59e0b', '#10b981',
  '#3b82f6', '#8b5cf6', '#ef4444', '#06b6d4',
  '#84cc16', '#f97316', '#14b8a6', '#a855f7'
];

export const LABEL_COLORS = [
  { name: 'red', bg: '#fef2f2', color: '#ef4444' },
  { name: 'blue', bg: '#eff6ff', color: '#3b82f6' },
  { name: 'green', bg: '#f0fdf4', color: '#10b981' },
  { name: 'yellow', bg: '#fffbeb', color: '#f59e0b' },
  { name: 'purple', bg: '#faf5ff', color: '#8b5cf6' },
  { name: 'pink', bg: '#fdf2f8', color: '#ec4899' }
];

export const ACTIVITY_MESSAGES = {
  board_created: (meta) => `created board "${meta.title}"`,
  board_updated: () => 'updated board settings',
  board_archived: () => 'archived the board',
  list_created: (meta) => `created list "${meta.title}"`,
  list_updated: (meta) => `updated list "${meta.title || ''}"`,
  list_deleted: (meta) => `deleted list "${meta.title}"`,
  task_created: (meta) => `created task "${meta.title}"`,
  task_updated: (meta) => `updated task "${meta.title}"`,
  task_deleted: (meta) => `deleted task "${meta.title}"`,
  task_moved: (meta) => `moved task "${meta.title}"`,
  task_assigned: (meta) => `assigned task "${meta.title}"`,
  task_unassigned: (meta) => `unassigned task "${meta.title}"`,
  task_completed: (meta) => `completed task "${meta.title}"`,
  task_reopened: (meta) => `reopened task "${meta.title}"`,
  member_added: (meta) => `added ${meta.memberName || meta.memberEmail} to the board`,
  member_removed: () => 'removed a member from the board'
};