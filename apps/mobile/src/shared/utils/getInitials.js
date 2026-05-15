export const getInitials = (name) => {
  if (!name || typeof name !== "string") {
    return "?"; // Fallback for invalid input
  }

  // Clean the name by trimming, removing parentheses, and splitting by spaces or underscores
  const cleanedName = name.replace(/$$.*?$$/g, "").trim(); // Remove text in parentheses
  const nameParts = cleanedName.split(/\s+/).filter(Boolean); // Split and filter out empty parts

  if (nameParts.length === 0) {
    return "?"; // Fallback if there are no words
  }

  const firstInitial = nameParts[0][0].toUpperCase();
  const secondInitial =
    nameParts.length > 1 ? nameParts[1][0].toUpperCase() : "";

  return firstInitial + secondInitial; // Combine the initials
};
