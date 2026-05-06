import assert from 'node:assert/strict';
import { calculateBudget, suggestStaff } from '../src/calc.js';

const staff = suggestStaff(100, 'casamento');
assert.equal(staff.garcom, 4);
assert.equal(staff.chef, 1);
const result = calculateBudget({
  guests: 100,
  style: 'casamento',
  selectedFoods: ['entrada-finger', 'jantar-empratado', 'bolo-doces'],
  staffQuantities: staff,
  durationHours: 6,
  discount: 10
});
assert.ok(result.foodSubtotal > 0);
assert.ok(result.staffSubtotal > 0);
assert.ok(result.serviceFee > 0);
assert.ok(result.discountValue > 0);
assert.ok(result.total < result.subtotal);
assert.equal(result.hours, 6);
console.log('calc tests passed', { total: result.total.toFixed(2) });
