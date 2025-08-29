export function monthsSince(dateString) {
  const now = new Date();
  const past = new Date(dateString);

  let months =
    (now.getFullYear() - past.getFullYear()) * 12 +
    (now.getMonth() - past.getMonth());

  // Optional: Check if the current day is less than the past day — subtract 1 month
  if (now.getDate() < past.getDate()) {
    months -= 1;
  }

  return months;
}
