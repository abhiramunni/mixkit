// MixKit QA — headless jsdom assertions. Run: NODE_PATH=../sundown/node_modules node qa-test.js
const fs = require('fs');
const { JSDOM } = require('jsdom');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  ok  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? ' :: ' + extra : '')); }
}
const errors = [];
const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/mixkit/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: new (require('jsdom').VirtualConsole)().on('jsdomError', e => errors.push(e.message))
});
const w = dom.window, d = w.document;
const txt = id => d.getElementById(id).textContent;
function set(id, v) {
  const el = d.getElementById(id); el.value = v;
  el.dispatchEvent(new w.Event('input', { bubbles: true }));
  el.dispatchEvent(new w.Event('change', { bubbles: true }));
}

// Hand-verified defaults:
// Concrete 10x10ft 4in M20 waste5: wet .944m3 dry 1.526, bags 8.0, sand 14.7cft, agg 29.4cft
ok('concrete default bags 8.0', txt('cOut').includes('8.0 bags'), txt('cOut'));
ok('concrete sand 14.7 cft', txt('cOut').includes('14.7 cft'));
ok('concrete aggregate 29.4 cft', txt('cOut').includes('29.4 cft'));
ok('concrete buy 8 bags', txt('cOut').includes('buy 8'));
ok('concrete cost = 8*380+14.7*65+29.4*55 ~ 5613', /₹5,6\d\d/.test(txt('cCost')), txt('cCost'));
// Brick 10x10 9in 1:6 waste5: bricks 1115, cement 2.7 bags, sand 19.7cft
ok('brick default 1,115 bricks', txt('bOut').includes('1,115'), txt('bOut'));
ok('brick cement 2.7 bags', txt('bOut').includes('2.7 bags'));
ok('brick sand 19.7 cft', txt('bOut').includes('19.7 cft'));
// Plaster 10x10 12mm 1:6 waste5: cement 0.6 bags, sand 4.7cft
ok('plaster cement 0.6 bags', txt('pOut').includes('0.6 bags'), txt('pOut'));
ok('plaster sand 4.7 cft', txt('pOut').includes('4.7 cft'));
// Tiles 10x12 2x2 waste10: 33 tiles, 9 boxes, skirting 44ft, cost 9*650=5850
ok('tiles 33', txt('tOut').includes('33'));
ok('tiles 9 boxes', txt('tOut').includes('9') && txt('tOut').includes('Boxes'));
ok('tiles skirting 44 ft', txt('tOut').includes('44 ft'));
ok('tiles cost ₹5,850', txt('tCost') === '₹5,850', txt('tCost'));

// Grade change M10 -> fewer bags (1:3:6): dry1.526 cement .1526m3 = 4.4 bags
set('cGrade', 'M10');
ok('M10 bags 4.4', txt('cOut').includes('4.4 bags'), txt('cOut'));
set('cGrade', 'M20');
// Double length -> double bags 16.0
set('cL', '20');
ok('20ft length bags 16.0', txt('cOut').includes('16.0 bags'), txt('cOut'));
set('cL', '10');
// Openings reduce bricks: 10x10 minus 21sqft door -> area79, vol1.678, bricks 881
set('bOpen', '21');
ok('brick with door opening 881', txt('bOut').includes('881'), txt('bOut'));
set('bOpen', '0');
// Zero / blank inputs do not produce NaN
set('cL', '');
ok('blank length no NaN', !txt('cOut').includes('NaN') && !txt('cCost').includes('NaN'), txt('cOut'));
set('cL', '10');

// Tabs
d.querySelector('[data-tab="brick"]').click();
ok('brick panel shows', d.getElementById('panel-brick').classList.contains('on'));
ok('concrete panel hides', !d.getElementById('panel-concrete').classList.contains('on'));
d.querySelector('[data-tab="concrete"]').click();
ok('back to concrete', d.getElementById('panel-concrete').classList.contains('on'));

// Prices drive cost: cement 1000 -> concrete cost up
const before = txt('cCost');
set('prCement', '1000');
ok('price change updates cost', txt('cCost') !== before, before + ' -> ' + txt('cCost'));
set('prCement', '380');

// Save estimate
d.querySelector('[data-save="concrete"]').click();
ok('saved list has concrete', txt('savedList').includes('Concrete M20'));
ok('saved total non-zero', txt('savedTotal') !== '₹0', txt('savedTotal'));
const saved = JSON.parse(w.localStorage.getItem('mixkit_v1'));
ok('saved persisted to localStorage', saved.saved.length === 1);
d.querySelector('[data-del="0"]').click();
ok('delete saved works', txt('savedList').includes('Nothing saved'));

// Checklist
const cb = d.querySelector('[data-check="0"]');
cb.checked = true; cb.dispatchEvent(new w.Event('change', { bubbles: true }));
ok('checklist count 1 of 8', txt('checkCount').includes('1 of 8'), txt('checkCount'));

// Intro skip + coach
d.getElementById('intro').click();
ok('intro hides on tap', d.getElementById('intro').classList.contains('gone'));
setTimeout(() => {
  ok('coach appears after intro', d.getElementById('coach').classList.contains('on'));
  d.getElementById('coachNext').click();
  ok('coach step 2', txt('coachStep').includes('Step 2'));
  d.getElementById('coachSkip').click();
  ok('coach closes', !d.getElementById('coach').classList.contains('on'));
  // Erase two-tap
  d.getElementById('eraseAll').click();
  ok('erase arms first', d.getElementById('eraseAll').textContent.includes('again'));
  d.getElementById('eraseAll').click();
  ok('erase clears checklist', txt('checkCount').includes('0 of 8'));
  ok('no uncaught js errors', errors.filter(e => !/Could not load|not implemented/i.test(e)).length === 0, errors.join(' | '));
  console.log('\n' + pass + '/' + (pass + fail) + ' assertions passed');
  process.exit(fail ? 1 : 0);
}, 600);
