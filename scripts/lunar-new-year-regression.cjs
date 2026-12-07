const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('Chinese New Year uses local calendar days and handles the last supported date', () => {
  const html = fs.readFileSync('days-until-chinese-new-year/index.html', 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .find(([, source]) => source.includes('function getTarget'))[1];
  const nodes = new Map();
  const getElementById = id => {
    if (!nodes.has(id)) nodes.set(id, { style: {} });
    return nodes.get(id);
  };
  let now = '2027-02-05T23:59:59';
  class Clock extends Date {
    constructor(...args) {
      super(...(args.length ? args : [now]));
    }
  }
  const context = vm.createContext({ Date: Clock, document: { getElementById }, setInterval() {} });
  vm.runInContext(script, context);
  assert.equal(nodes.get('cdSeconds').textContent, 1);
  for (const date of ['2027-02-06T00:00:00', '2027-02-06T23:59:59', '2032-02-11T23:59:59']) {
    now = date;
    context.updateCountdown();
    assert.equal(nodes.get('cdDays').textContent, 'Today');
    assert.equal(nodes.get('cdSeconds').textContent, 0);
  }
  now = '2027-02-07T00:00:00';
  context.updateCountdown();
  assert.match(nodes.get('cdDate').textContent, /26 January 2028/);
  now = '2029-02-14T00:00:00';
  context.updateCountdown();
  assert.match(nodes.get('cdDate').textContent, /3 February 2030/);
  now = '2032-02-12T00:00:00';
  context.updateCountdown();
  assert.equal(nodes.get('cdLoading').textContent, 'Date unavailable');
  assert.equal(nodes.get('cdDisplay').style.display, 'none');
});
