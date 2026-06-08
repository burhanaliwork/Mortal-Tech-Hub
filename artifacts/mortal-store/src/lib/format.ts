export function formatIQD(price: number) {
  return new Intl.NumberFormat('en-US').format(price) + ' IQD';
}