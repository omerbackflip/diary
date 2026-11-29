// One-time migration only. Normal lead editing uses the shared generic CRUD API.
const fs = require('fs');
const os = require('os');
const path = require('path');

function suggestFlat(description, validIds = new Set(Array.from({ length: 63 }, (_, i) => i + 1))) {
  const text = String(description || '').normalize('NFKC');
  const excluded = [];
  const mark = regex => {
    for (const match of text.matchAll(regex)) excluded.push([match.index, match.index + match[0].length]);
  };
  // Exclude whole numeric expressions, never fragments of a phone, price or date.
  mark(/\d{1,3}(?:,\d{3})+(?:\.\d+)?/gu);
  mark(/\d+(?:\.\d+)+/gu);
  mark(/\d+[/:\\]\d+(?:[/:\\]\d+)*/gu);
  mark(/\d+,\d(?=\D|$)|\d+,00(?=\D|$)/gu);
  for (const match of text.matchAll(/\d{1,2}-\d{1,2}(?:-\d{2,4})?/gu)) {
    const [day, month] = match[0].split('-').map(Number);
    if (day <= 31 && month <= 12) excluded.push([match.index, match.index + match[0].length]);
  }
  const interest = /(?:מעוניי?[ןנ](?:ת|ים|ות)?|מתעניי?[ןנ](?:ת|ים|ות)?|התעניי?[ןנ](?:ה|ו)?|מעדי(?:ף|פ(?:ה|ים|ות))|רוצ(?:ה|ים|ות)|אהב(?:ה|ו)?|אוהב(?:ת|ים|ות)?|התאהב(?:ה|ו)?|ננעל(?:ה|ו)?|נסגר)/u;
  const negative = /(?:לא|שלא|אינו|אינה|אינם)\s+(?:כל\s+כך\s+)?(?:מעוניי?[ןנ](?:ת|ים|ות)?|רוצ(?:ה|ים|ות)|אהב(?:ה|ו)?|אוהב(?:ת|ים|ות)?|מתאי(?:ם|מה|מים|מות))|(?:ויתר|ויתרה|ויתרו|ירד|ירדה|ירדו)\s+(?:מ|על)|פסל(?:ה|ו)?/u;
  const candidates = [];
  const rejected = new Set();
  let previous = null;
  for (const match of text.matchAll(/\d+/gu)) {
    const flatId = Number(match[0]);
    const index = match.index;
    const end = index + match[0].length;
    if (flatId < 1 || flatId > 63 || !validIds.has(flatId) || /^0\d/u.test(match[0])) continue;
    if (excluded.some(([from, to]) => index >= from && index < to)) continue;
    const before = text.slice(Math.max(0, index - 100), index);
    const after = text.slice(end);
    // These nearby units explicitly describe something other than an apartment number.
    if (/^\s*(?:חדר|חד(?=[^א-ת]|$)|מטר|מ(?=[^א-ת]|$)|מיליון|אלף|שקל|שנים|שנה|חודשים|דקות|דק(?=[^א-ת]|$)|שירותים|דירות|נפשות|ילדים|פעמים|%)/u.test(after)) continue;
    if (/(?:קומה|קומת|בן|בת|בני|גיל|בשעה|שעה|טלפון|חניה|מחסן|תקציב|מחיר|תאריך|מיליון|אלף|ב?יד|ינואר|פברואר|מרץ|אפריל|מאי|יוני|יולי|אוגוסט|ספטמבר|אוקטובר|נובמבר|דצמבר)\s*(?:מס(?:פר)?\s*)?$/u.test(before)) continue;
    if (/(?:תקציב|מחיר)\s*(?:גג|מתחת|מעל|עד|של|ל|ב|הוא|כ|\s)*$/u.test(before)) continue;
    const clause = before.split(/[,;.!?\n]/u).pop();
    // Use the nearest action so an earlier 'לא עונה' never negates a later interest.
    const actions = [...clause.matchAll(/(?:לא\s+|שלא\s+|אינו\s+|אינה\s+)?(?:מעוניי?[ןנ](?:ת|ים|ות)?|מתעניי?[ןנ](?:ת|ים|ות)?|התעניי?[ןנ](?:ה|ו)?|רוצ(?:ה|ים|ות)|אהב(?:ה|ו)?|אוהב(?:ת|ים|ות)?|מעדי(?:ף|פ(?:ה|ים|ות))|ויתר(?:ה|ו)?|ירד(?:ה|ו)?|פסל(?:ה|ו)?|שלחתי|הצעתי|הראיתי|רא(?:ה|תה|ו)|ננעל(?:ה|ו)?|נסגר)/gu)];
    const action = actions[actions.length - 1];
    const context = action ? clause.slice(action.index) : clause;
    const connected = previous && /^[\s,/-]*(?:(?:או|ו)\s*)?(?:דירה\s*)?[בה]?\s*$/u.test(text.slice(previous.end, index));
    const suffix = after.split(/[,;.!?\n\d]/u)[0].slice(0, 45);
    const negated = negative.test(context) || /^(?:\s*(?:לא\s+(?:מתאי(?:ם|מה)|רלוונטי|מעוניי?[ןנ])|נפסל|נפסלה))/u.test(suffix) || (connected && previous.negated);
    let score = interest.test(context) ? 100 : /דירה\s*(?:מס(?:פר)?['׳״".]?\s*)?[בה]?\s*$/u.test(before) ? 80 : /(?:שלחתי|הצעתי|הראיתי|רא(?:ה|תה|ו))/u.test(context) ? 60 : 10;
    if (connected) score = Math.max(score, previous.score);
    const candidate = { flatId, index, end, score, negated, evidence: text.slice(Math.max(0, index - 40), Math.min(text.length, end + 40)).trim() };
    candidates.push(candidate);
    previous = candidate;
    if (negated) rejected.add(flatId);
    else if (score >= 60) rejected.delete(flatId); // A later positive mention can renew interest.
  }
  const eligible = candidates.filter(candidate => !candidate.negated && !rejected.has(candidate.flatId));
  eligible.sort((a, b) => b.score - a.score || b.index - a.index);
  const chosen = eligible[0];
  if (!chosen) return { status: 'no-match', suggestedFlatId: null, reason: candidates.length ? 'All candidate flats were rejected' : 'No plausible number from 1–63' };
  return {
    status: 'suggested', suggestedFlatId: chosen.flatId, evidence: chosen.evidence,
    reason: chosen.score === 100 ? 'Strongest stated interest; latest mention breaks ties' : chosen.score >= 60 ? 'Flat reference, viewing or offer; latest mention breaks ties' : 'Best available bare number; latest mention breaks ties',
    candidates: [...new Set(eligible.map(candidate => candidate.flatId))],
    rejectedFlatIds: [...rejected],
  };
}

async function main() {
  require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
  const mongoose = require('mongoose');
  mongoose.set('strictQuery', true); // Preserve the Mongoose 6 query behavior explicitly.
  const db = require('../app/models');
  const apply = process.argv.includes('--apply');
  const outIndex = process.argv.indexOf('--out');
  const output = outIndex < 0
    ? path.join(os.tmpdir(), `diary-main-flat-${Date.now()}.json`)
    : process.argv[outIndex + 1];
  if (!output || output.startsWith('--')) throw new Error('--out requires a file path');
  if (!db.url) throw new Error('DB_CONNECTION_STRING is missing');
  try {
    await mongoose.connect(db.url, { serverSelectionTimeoutMS: 10000 });
    const validIds = new Set(Array.from({ length: 63 }, (_, i) => i + 1));
    const leads = await db.leads.find({ mainFlatId: null }, { name: 1, description: 1 }).lean();
    const items = leads.map(lead => ({
      _id: String(lead._id), name: lead.name, description: lead.description,
      ...suggestFlat(lead.description, validIds),
    }));
    const report = { mode: apply ? 'apply' : 'dry-run', generatedAt: new Date().toISOString(), items };
    // Write evidence before modifying anything. Exclusive creation prevents overwriting an audit.
    fs.writeFileSync(output, JSON.stringify(report, null, 2), { flag: 'wx' });
    let updated = 0;
    if (apply) {
      for (const item of items.filter(item => item.status === 'suggested')) {
        // Native collection updates preserve timestamps; guards protect concurrent edits.
        const result = await db.leads.collection.updateOne(
          { _id: new mongoose.Types.ObjectId(item._id), mainFlatId: null, description: item.description },
          { $set: { mainFlatId: item.suggestedFlatId } }
        );
        item.applied = result.modifiedCount === 1;
        updated += result.modifiedCount;
        fs.writeFileSync(output, JSON.stringify(report, null, 2));
      }
    }
    const counts = items.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {});
    console.log(JSON.stringify({ mode: report.mode, counts, updated, auditFile: output }));
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { suggestFlat };
