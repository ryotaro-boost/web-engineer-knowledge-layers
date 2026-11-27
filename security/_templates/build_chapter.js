// Usage: node build.js <base chapter html> <template html> <out html> <KEY>
// Injects shared CSS / JS blocks from the base chapter into the template.
const fs=require('fs');
const [base,tpl,out,key]=process.argv.slice(2);
const b=fs.readFileSync(base,'utf8');let t=fs.readFileSync(tpl,'utf8');
function between(s,a,z,incZ){const i=s.indexOf(a);if(i<0)throw new Error('marker not found: '+a);const j=s.indexOf(z,i+a.length);if(j<0)throw new Error('end marker not found: '+z);return s.slice(i,incZ?j+z.length:j);}
// 共通 CSS = <style> の中身。章固有の CSS（「/* ---------- chNN」以降）は除く
let css=between(b,'<style>\n','</style>').slice('<style>\n'.length);
const chm=css.search(/\/\* ---------- ch\d+ ---------- \*\//);if(chm>=0)css=css.slice(0,chm);
// JS_A = 'use strict' から「study log」節の次の節見出しの直前まで（章固有の部品の前で切る）
const sA=b.indexOf("'use strict';"),sLog=b.indexOf('/* ---------- study log',sA),eA=b.indexOf('/* ---------- ',sLog+10);
if(sA<0||sLog<0||eA<0)throw new Error('JS_A markers not found');
let jsA=b.slice(sA,eA);
jsA=jsA.replace(/var KEY='sc-ch\d+';/,"var KEY='"+key+"';");
const jsDrill=between(b,'/* ---------- generic weighted drill ---------- */','initDrill({key:');
const jsSeq=between(b,'function initSeq(box){',"$$('.seqx').forEach(initSeq);",true);
const jsQuiz=between(b,'/* ---------- quizzes ---------- */','})();\n</script>');
t=t.replace('/*{{CSS}}*/',()=>css).replace('/*{{JS_A}}*/',()=>jsA).replace('/*{{JS_DRILL}}*/',()=>jsDrill).replace('/*{{JS_SEQ}}*/',()=>jsSeq).replace('/*{{JS_QUIZ}}*/',()=>jsQuiz);
if(/\/\*\{\{/.test(t))throw new Error('unreplaced placeholder');
fs.writeFileSync(out,t);console.log('built',out,t.length,'bytes');
