const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function fixture() {
  const calls = [];
  const source = fs.readFileSync(require.resolve('../client/src/components/Leads/FlatFollowups.vue'), 'utf8')
    .split('<script>')[1].split('</script>')[0].replace(/^import .*;\r?\n/gm, '').replace('export default', 'module.exports =');
  const sandbox = {
    module: { exports: {} }, LeadForm: {}, LEAD_MODEL: 'leads', PRICELIST_MODEL: 'pricelist', NEW_LEAD: {},
    localStorage: { getItem: () => 'viewer' },
    apiService: { clientGetEntities: async (...args) => { calls.push(args); return { data: [] }; } }
  };
  vm.runInNewContext(source, sandbox);
  const component = sandbox.module.exports;
  const state = component.data();
  Object.entries(component.methods).forEach(([key, fn]) => { state[key] = fn.bind(state); });
  Object.entries(component.computed).forEach(([key, fn]) => Object.defineProperty(state, key, { get: () => fn.call(state) }));
  return { state, calls };
}

test('lists only non-sold database flats in order with their related leads', () => {
  const { state } = fixture();
  state.prices = [{ flatId: 26, status: 'שמור' }, { flatId: 25, status: 'נמכר' }, { flatId: 24, flatPrice: 32356000, floor: 3, rooms: 4 }];
  state.leads = [{ _id: 'one', mainFlatId: 24 }, { _id: 'two', mainFlatId: '24' }, { _id: 'sold', mainFlatId: 25 }, { _id: 'missing', mainFlatId: 50 }, { _id: 'unassigned' }];
  assert.equal(state.flats.map(f => f.flatId).join(','), '24,26');
  assert.equal(state.flats[0].leads.map(l => l._id).join(','), 'one,two');
  assert.equal(state.flats[1].leads.length, 0);
  assert.equal(state.formatNumber(state.flats[0].flatPrice), '32,356,000');
  assert.equal(state.flats[0].floor, 3);
  assert.equal(state.flats[0].rooms, 4);
});

test('preserves viewer scope and uses only existing shared entity reads', async () => {
  const { state, calls } = fixture();
  await state.load();
  assert.equal(calls.length, 2);
  assert.equal(calls[0][0], 'leads');
  assert.equal(calls[0][1].arrivedFrom, 'יד1');
  assert.equal(calls[1][0], 'pricelist');
  assert.equal(state.loading, false);
});

test('status selection filters lead rows and counts while keeping all non-sold flats', () => {
  const { state } = fixture();
  state.prices = [{ flatId: 24 }, { flatId: 26 }];
  state.leads = [
    { _id: 'active', mainFlatId: 24, status: 'בטיפול' },
    { _id: 'closed', mainFlatId: 24, status: 'לא רלוונטי' },
    { _id: 'blank', mainFlatId: 26 }
  ];
  state.selectedStatuses = ['בטיפול'];
  assert.equal(state.flats.length, 2);
  assert.equal(state.flats[0].leads.map(l => l._id).join(','), 'active');
  assert.equal(state.flats[1].leads.length, 0);
  state.selectedStatuses = [''];
  assert.equal(state.flats[1].leads[0]._id, 'blank');
  state.selectedStatuses = [];
  assert.equal(state.flats[0].leads.length, 2);
  assert.equal(state.statusOptions.length, 3);
});

test('opens the existing form with a separate copy for editing', () => {
  const { state } = fixture();
  let opened;
  state.$refs = { leadForm: { open: (lead, isNew) => { opened = { lead, isNew }; } } };
  const lead = { _id: 'one', mainFlatId: 24, description: 'keep' };
  state.openLead(lead);
  assert.equal(opened.isNew, false);
  assert.equal(opened.lead._id, 'one');
  assert.notEqual(opened.lead, lead);
});

test('only expands flats with leads and toggles an expanded flat closed', () => {
  const { state } = fixture();
  state.toggleFlat({ flatId: 24, leads: [] });
  assert.equal(state.expandedFlat, null);
  const flat = { flatId: 26, leads: [{ _id: 'one' }] };
  state.toggleFlat(flat);
  assert.equal(state.expandedFlat, 26);
  state.toggleFlat(flat);
  assert.equal(state.expandedFlat, null);
});
