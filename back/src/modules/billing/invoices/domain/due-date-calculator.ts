export function calculateDueDate(issueDate: Date, dueDate?: Date): Date {
  if (dueDate) return dueDate;

  const date = new Date(issueDate);
  date.setDate(date.getDate() + 30);
  return date;
}
