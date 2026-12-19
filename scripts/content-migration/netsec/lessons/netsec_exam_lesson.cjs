// Lekcje egzaminacyjne (_ns_40): 100 pytań rozdzielonych dokładnie według wag domen (waga w % = liczba pytań),
// wymieszanych stałym ziarnem; wyjaśnienie zaczyna się od numeru domeny, żeby łatwo policzyć słabe miejsca.
const fs=require('node:fs');
const {quizBuilder,exerciseBuilder,writeLesson,writeSvgs}=require('./lib.cjs');
const {drawDiagrams,b}=require('./netsec_evidence_lesson.cjs');
function makeExam({out,prefix,seed,theory,domains,tasks,diagrams}) {
 const {quiz,add,rnd}=quizBuilder(seed),{exercises,ex}=exerciseBuilder();
 const all=[];
 domains.forEach(({name,weight,questions},i)=>{
  if(questions.length!==weight)throw Error(`Domena ${i+1} (${name}): ${questions.length} pytań zamiast ${weight}`);
  questions.forEach(([q,a,w1,w2,w3,e,code])=>{
   if(!e)throw Error('Brak wyjaśnienia: '+q);
   all.push([q,a,[w1,w2,w3],`Domena ${i+1}: ${name}. ${e}`,code]);
  });
 });
 all.map(x=>[rnd(),x]).sort((x,y)=>x[0]-y[0]).forEach(([,x])=>add(...x));
 // zadanie: [treść, wskazówka, rozwiązanie] albo {prompt,hint,solution}
 tasks.forEach(t=>Array.isArray(t)?ex(...t):ex(t.prompt,t.hint,t.solution));
 const images=drawDiagrams(theory,prefix,diagrams);
 const previous=JSON.parse(fs.readFileSync(out,'utf8'));
 if(Object.values(previous).some(x=>x.length)&&JSON.stringify(previous)!==JSON.stringify({theory,exercises,quiz}))throw Error('Refusing to overwrite different lesson: '+out);
 writeLesson(out,theory,exercises,quiz);
 writeSvgs('frontend/public/lesson-assets/netsec',images);
}
module.exports={makeExam,b};
