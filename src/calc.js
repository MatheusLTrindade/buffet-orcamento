export const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const stylePresets = {
  casual: { label: 'Casual / Familiar', multiplier: 1, serviceFee: 0.08, minStaffHours: 4 },
  corporativo: { label: 'Corporativo', multiplier: 1.12, serviceFee: 0.1, minStaffHours: 5 },
  casamento: { label: 'Casamento / Premium', multiplier: 1.28, serviceFee: 0.12, minStaffHours: 6 },
  infantil: { label: 'Infantil', multiplier: 1.05, serviceFee: 0.08, minStaffHours: 4 },
  luxo: { label: 'Luxo / Gala', multiplier: 1.45, serviceFee: 0.15, minStaffHours: 7 }
};

export const foodCatalog = [
  { id: 'entrada-finger', name: 'Finger foods de entrada', category: 'Entradas', pricePerGuest: 18 },
  { id: 'salgados-finos', name: 'Salgados finos sortidos', category: 'Entradas', pricePerGuest: 16 },
  { id: 'mesa-frios', name: 'Mesa de frios e antepastos', category: 'Entradas', pricePerGuest: 24 },
  { id: 'massa-artesanal', name: 'Estação de massas artesanais', category: 'Pratos principais', pricePerGuest: 34 },
  { id: 'churrasco-premium', name: 'Churrasco premium', category: 'Pratos principais', pricePerGuest: 48 },
  { id: 'jantar-empratado', name: 'Jantar empratado', category: 'Pratos principais', pricePerGuest: 58 },
  { id: 'menu-vegetariano', name: 'Menu vegetariano especial', category: 'Pratos principais', pricePerGuest: 31 },
  { id: 'sobremesas', name: 'Ilha de sobremesas', category: 'Sobremesas', pricePerGuest: 22 },
  { id: 'bolo-doces', name: 'Bolo + doces finos', category: 'Sobremesas', pricePerGuest: 28 },
  { id: 'bebidas-nao-alc', name: 'Bebidas não alcoólicas', category: 'Bebidas', pricePerGuest: 15 },
  { id: 'bar-caipirinhas', name: 'Bar de caipirinhas/drinks', category: 'Bebidas', pricePerGuest: 36 }
];

export const staffCatalog = [
  { id: 'garcom', role: 'Garçom/Garçonete', hourlyRate: 42, suggestedPerGuests: 25 },
  { id: 'copeira', role: 'Copeira', hourlyRate: 38, suggestedPerGuests: 60 },
  { id: 'cozinheiro', role: 'Cozinheiro(a)', hourlyRate: 62, suggestedPerGuests: 80 },
  { id: 'chef', role: 'Chef responsável', hourlyRate: 95, suggestedPerGuests: 120 },
  { id: 'bartender', role: 'Bartender', hourlyRate: 58, suggestedPerGuests: 50 },
  { id: 'supervisor', role: 'Supervisor de evento', hourlyRate: 75, suggestedPerGuests: 100 }
];

export function suggestStaff(guests, style = 'casual') {
  const preset = stylePresets[style] || stylePresets.casual;
  return Object.fromEntries(staffCatalog.map(item => [
    item.id,
    Math.max(item.id === 'supervisor' || item.id === 'chef' ? 1 : 0, Math.ceil(Number(guests || 0) / item.suggestedPerGuests))
  ])).valueOf();
}

export function calculateBudget({ guests = 0, style = 'casual', selectedFoods = [], staffQuantities = {}, durationHours = 5, discount = 0 }) {
  const safeGuests = Math.max(0, Number(guests) || 0);
  const preset = stylePresets[style] || stylePresets.casual;
  const hours = Math.max(preset.minStaffHours, Number(durationHours) || preset.minStaffHours);
  const foods = foodCatalog.filter(item => selectedFoods.includes(item.id));
  const foodSubtotal = foods.reduce((sum, item) => sum + item.pricePerGuest * safeGuests, 0) * preset.multiplier;
  const staffSubtotal = staffCatalog.reduce((sum, item) => {
    const qty = Math.max(0, Number(staffQuantities[item.id]) || 0);
    return sum + qty * item.hourlyRate * hours;
  }, 0);
  const logistics = safeGuests > 0 ? Math.max(350, safeGuests * 5.5) : 0;
  const serviceFee = (foodSubtotal + staffSubtotal) * preset.serviceFee;
  const subtotal = foodSubtotal + staffSubtotal + logistics + serviceFee;
  const discountValue = subtotal * Math.min(Math.max(Number(discount) || 0, 0), 40) / 100;
  const total = subtotal - discountValue;
  return { guests: safeGuests, hours, styleLabel: preset.label, foods, foodSubtotal, staffSubtotal, logistics, serviceFee, discountValue, subtotal, total };
}
