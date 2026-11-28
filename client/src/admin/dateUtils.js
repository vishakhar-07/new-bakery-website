// Kya ye date aaj (local timezone me) ki hai?
export const isSameLocalDay = (date, ref = new Date()) => {
  if (!date) return false;
  const d = new Date(date);
  return (
    d.getFullYear() === ref.getFullYear() &&
    d.getMonth() === ref.getMonth() &&
    d.getDate() === ref.getDate()
  );
};

// from / to "YYYY-MM-DD" format me aate hain (date input se).
// Dono khali ho to sab records pass ho jate hain.
export const inDateRange = (date, from, to) => {
  if (!from && !to) return true;
  if (!date) return false;

  const d = new Date(date);
  if (from && d < new Date(`${from}T00:00:00`)) return false;
  if (to && d > new Date(`${to}T23:59:59.999`)) return false;
  return true;
};