export function getPageNumbers(
  currentPage: number,
  totalPages: number,
  maxVisible: number = 5,
): (number | string)[] {
  const pages: (number | string)[] = [];

  if (totalPages <= maxVisible + 2) {
    for (let i = 0; i < totalPages; i++) pages.push(i);
  } else {
    pages.push(0);
    if (currentPage > 2) pages.push("...");

    const start = Math.max(1, currentPage - 1);
    const end = Math.min(totalPages - 2, currentPage + 1);

    for (let i = start; i <= end; i++) pages.push(i);

    if (currentPage < totalPages - 3) pages.push("...");
    pages.push(totalPages - 1);
  }

  return pages;
}
