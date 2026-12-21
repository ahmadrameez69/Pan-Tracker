import test from 'node:test';import assert from 'node:assert/strict';
import {byDay,summary,trend,DEFAULTS} from '../src/stats.js';
import {toJSON,toCSV,parseBackup,report} from '../src/files.js';
const e=[{id:'a',date:'2026-12-01',count:3,note:'=x'},{id:'b',date:'2026-12-02',count:0,note:''}];
test('missing days are not zeros',()=>{const s=summary(byDay(e),()=>true);assert.equal(s.avg,1.5);assert.equal(s.zero,1)});
test('trends across a year boundary',()=>{const t=trend(byDay(e),'monthly',new Date(2027,0,15));assert.equal(t[4].total,3);assert.equal(t[5].avg,null)});
test('backup round trip and rejection',()=>{assert.deepEqual(parseBackup(toJSON(e,DEFAULTS)).entries,e);assert.throws(()=>parseBackup('{}'))});
test('csv and report',()=>{assert.match(toCSV(e),/"'=x"/);assert.match(report(e,'2026-12'),/Total pans,3/)});
