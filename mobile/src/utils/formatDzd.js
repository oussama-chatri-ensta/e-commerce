export default function formatDzd(value) {
  const number = Math.round(Number(value) || 0)
  return `${number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DA`
}
