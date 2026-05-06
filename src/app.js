import { foodCatalog, staffCatalog, stylePresets, suggestStaff, calculateBudget, money } from './calc.js';

const $ = (id) => document.getElementById(id);
const form = $('budgetForm');
const selectedFoods = new Set(['entrada-finger', 'massa-artesanal', 'sobremesas', 'bebidas-nao-alc']);
let staffQuantities = {};

function init() {
  $('style').innerHTML = Object.entries(stylePresets).map(([id, p]) => `<option value="${id}">${p.label}</option>`).join('');
  renderFoods();
  staffQuantities = suggestStaff(Number($('guests').value), $('style').value);
  renderStaff();
  bindEvents();
  update();
}

function bindEvents() {
  form.addEventListener('input', () => update());
  $('guests').addEventListener('input', () => { staffQuantities = suggestStaff(Number($('guests').value), $('style').value); renderStaff(); update(); });
  $('style').addEventListener('change', () => update());
  $('selectRecommended').addEventListener('click', () => {
    selectedFoods.clear();
    const style = $('style').value;
    const map = {
      casual: ['salgados-finos', 'massa-artesanal', 'sobremesas', 'bebidas-nao-alc'],
      corporativo: ['entrada-finger', 'mesa-frios', 'jantar-empratado', 'sobremesas', 'bebidas-nao-alc'],
      casamento: ['entrada-finger', 'mesa-frios', 'jantar-empratado', 'bolo-doces', 'bar-caipirinhas'],
      infantil: ['salgados-finos', 'massa-artesanal', 'bolo-doces', 'bebidas-nao-alc'],
      luxo: ['mesa-frios', 'jantar-empratado', 'bolo-doces', 'bar-caipirinhas']
    };
    map[style].forEach(id => selectedFoods.add(id));
    renderFoods(); update();
  });
  $('suggestStaff').addEventListener('click', () => { staffQuantities = suggestStaff(Number($('guests').value), $('style').value); renderStaff(); update(); });
  $('copySummary').addEventListener('click', copySummary);
  $('generatePdf').addEventListener('click', generatePdf);
}

function renderFoods() {
  const grouped = foodCatalog.reduce((acc, item) => ((acc[item.category] ||= []).push(item), acc), {});
  $('foods').innerHTML = Object.entries(grouped).map(([cat, items]) => `
    <div class="food-group"><h3>${cat}</h3>${items.map(item => `
      <label class="option-card ${selectedFoods.has(item.id) ? 'checked' : ''}">
        <input type="checkbox" value="${item.id}" ${selectedFoods.has(item.id) ? 'checked' : ''}/>
        <span><strong>${item.name}</strong><small>${money.format(item.pricePerGuest)} por convidado</small></span>
      </label>`).join('')}</div>`).join('');
  $('foods').querySelectorAll('input').forEach(input => input.addEventListener('change', (e) => {
    e.target.checked ? selectedFoods.add(e.target.value) : selectedFoods.delete(e.target.value);
    renderFoods(); update();
  }));
}

function renderStaff() {
  $('staff').innerHTML = staffCatalog.map(item => `
    <label class="staff-row">
      <span><strong>${item.role}</strong><small>${money.format(item.hourlyRate)}/hora · sugestão 1/${item.suggestedPerGuests} convidados</small></span>
      <input type="number" min="0" value="${staffQuantities[item.id] || 0}" data-staff="${item.id}" />
    </label>`).join('');
  $('staff').querySelectorAll('input').forEach(input => input.addEventListener('input', (e) => {
    staffQuantities[e.target.dataset.staff] = Number(e.target.value) || 0;
    update();
  }));
}

function readData() {
  return {
    clientName: $('clientName').value.trim(), clientPhone: $('clientPhone').value.trim(), clientEmail: $('clientEmail').value.trim(),
    address: $('address').value.trim(), eventDate: $('eventDate').value, eventTime: $('eventTime').value,
    guests: Number($('guests').value), style: $('style').value, durationHours: Number($('durationHours').value), discount: Number($('discount').value),
    selectedFoods: [...selectedFoods], staffQuantities
  };
}

function update() {
  const data = readData();
  const result = calculateBudget(data);
  $('heroTotal').textContent = money.format(result.total);
  $('proposalText').textContent = `${data.clientName || 'Cliente'} · ${result.guests || 0} convidados · ${result.styleLabel}`;
  $('summary').innerHTML = `
    <div><span>Comidas</span><strong>${money.format(result.foodSubtotal)}</strong></div>
    <div><span>Equipe (${result.hours}h)</span><strong>${money.format(result.staffSubtotal)}</strong></div>
    <div><span>Logística</span><strong>${money.format(result.logistics)}</strong></div>
    <div><span>Taxa de serviço</span><strong>${money.format(result.serviceFee)}</strong></div>
    ${result.discountValue ? `<div><span>Desconto</span><strong>- ${money.format(result.discountValue)}</strong></div>` : ''}
    <div class="total"><span>Total</span><strong>${money.format(result.total)}</strong></div>`;
  return { data, result };
}

function buildSummaryText() {
  const { data, result } = update();
  const foods = result.foods.map(f => `- ${f.name}`).join('\n');
  const staff = staffCatalog.filter(s => staffQuantities[s.id] > 0).map(s => `- ${s.role}: ${staffQuantities[s.id]}`).join('\n');
  return `ORÇAMENTO DE BUFFET\nCliente: ${data.clientName}\nEndereço: ${data.address}\nData/Horário: ${data.eventDate} ${data.eventTime}\nConvidados: ${result.guests}\nEstilo: ${result.styleLabel}\n\nComidas:\n${foods}\n\nEquipe:\n${staff}\n\nTotal: ${money.format(result.total)}`;
}

async function copySummary() {
  await navigator.clipboard.writeText(buildSummaryText());
  $('copySummary').textContent = 'Copiado!';
  setTimeout(() => $('copySummary').textContent = 'Copiar resumo', 1500);
}

function generatePdf() {
  const { jsPDF } = window.jspdf;
  const { data, result } = update();
  const doc = new jsPDF();
  const lines = buildSummaryText().split('\n');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('Orçamento de Buffet', 14, 18);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.text(`Gerado em ${new Date().toLocaleString('pt-BR')}`, 14, 25);
  doc.setFontSize(11);
  let y = 38;
  lines.forEach(line => { if (y > 280) { doc.addPage(); y = 18; } doc.text(line || ' ', 14, y); y += 7; });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.text(`Total: ${money.format(result.total)}`, 14, y + 8);
  const fileClient = (data.clientName || 'cliente').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`orcamento-buffet-${fileClient}.pdf`);
}

init();
