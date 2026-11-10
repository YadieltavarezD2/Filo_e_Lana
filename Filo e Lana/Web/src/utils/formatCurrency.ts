/**
 * Utilidad centralizada para formateo de moneda en Pesos Dominicanos (DOP / RD$)
 * Cumple con la configuración regional oficial es-DO
 * Formato de salida: RD$ 1,250.00
 */
export function formatCurrencyRD(value: number): string {
  if (typeof value !== 'number' || isNaN(value)) {
    return 'RD$ 0.00';
  }
  
  const formatted = new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);

  // Normaliza el prefijo para garantizar la denominación "RD$ 1,250.00"
  return formatted.replace(/^DOP\s*/, 'RD$ ').replace(/^RD\$\s*/, 'RD$ ');
}
