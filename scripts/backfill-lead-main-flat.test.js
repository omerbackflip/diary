const assert = require('node:assert/strict');
const { test } = require('node:test');
const { suggestFlat } = require('./backfill-lead-main-flat');

test('any plausible bare number in 1–63 is eligible', () => {
  for (const id of [1, 4, 24, 35, 63]) assert.equal(suggestFlat('פרטים ' + id).suggestedFlatId, id);
  for (const text of ['', 'דירה 0', 'דירה 64', 'דירה 999', 'טלפון 0521234567']) assert.equal(suggestFlat(text).suggestedFlatId, null, text);
});

test('viewings, offers and shorthand are populated', () => {
  for (const [text, expected] of [['מעוניינת בדירה 35', 35], ['הראיתי לו דירה 18', 18], ['ראה 43', 43], ['הצעתי 52', 52], ['התעניין ב53', 53]]) assert.equal(suggestFlat(text).suggestedFlatId, expected, text);
});

test('strongest interest wins and latest mention breaks ties', () => {
  for (const [text, expected] of [['ראה 43, מעוניין בדירה 35', 35], ['מעוניין ב35 שלחתי לו כפשרה את 43', 35], ['אהב את 43, רוצה את 35', 35], ['35, 43', 43], ['רוצה את 24 או 57', 57], ['שלחתי 40-42-49', 49]]) assert.equal(suggestFlat(text).suggestedFlatId, expected, text);
});

test('explicitly rejected flats are excluded including lists and older positive mentions', () => {
  for (const text of ['לא מעוניין ב24', 'לא רוצה דירה 24', 'לא אהב את 24', 'ויתר על 24', 'דירה 24 לא מתאימה', 'לא מעוניין ב24 או 35', 'לא מעוניין ב24, 35', 'רוצה את 24, לא מעוניין ב24']) assert.equal(suggestFlat(text).suggestedFlatId, null, text);
  assert.equal(suggestFlat('לא מעוניין ב24, רוצה את 35').suggestedFlatId, 35);
  assert.equal(suggestFlat('לא מעוניין ב24, הגיע שוב רוצה את 24').suggestedFlatId, 24);
});

test('dates, times, prices, room counts and other clear units are excluded', () => {
  for (const text of ['פגישה 24/11', 'פגישה 24-11-26', 'בשעה 18:30', 'פגישה 18.30', 'מחיר 2,350,000', 'רוצה 20/80', 'רוצה 10\\90', 'רוצה 3.5', 'רוצה 4 חדרים', 'רוצה 4 חד', 'בן 35', 'קומה 5', 'חניה 18', '52 מטר', 'תקציב 2 מיליון']) assert.equal(suggestFlat(text).suggestedFlatId, null, text);
  assert.equal(suggestFlat('רוצה 4 חד, הראיתי לו 52, פגישה 24/11 בשעה 18.30').suggestedFlatId, 52);
});

test('follow-up notes and uncertainty do not block best-effort population', () => {
  for (const text of ['לא עונה, מעוניין ב35', 'אולי רוצה את 35', 'ראה 35, לא עונה', 'אהב את 35, עדיין לא החליט']) assert.equal(suggestFlat(text).suggestedFlatId, 35, text);
});

test('full dotted dates, abbreviated money and source identifiers are excluded', () => {
  for (const text of ['השאיר הודעה 29.01.25', '2 מ', 'תקציב מתחת ל2', 'יצר קשר שוב ביד 1', 'בינואר 26', 'לא ענה 3 פעמים']) assert.equal(suggestFlat(text).suggestedFlatId, null, text);
});
