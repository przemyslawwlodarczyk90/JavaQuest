const fs=require('node:fs');
const path=require('node:path');
const {quizBuilder,exerciseBuilder,writeLesson,C,svg,text,box,line,writeSvgs}=require('./lib.cjs');
const {ulepsz}=require('./quiz_quality.cjs');
const {wyjasnij}=require('./quiz_explanations.cjs');
function drawDiagrams(theory,prefix,diagrams) {
 const images={};
 for(const [index,title,panels,note] of diagrams){
  let body=text(26,36,title,{bold:true,size:21});
  panels.forEach(([heading,...rows],i)=>{
   const x=24+292*i;
   body+=box(x,72,268,170,[C.netFill,C.hostFill,C.okFill][i],[C.net,C.host,C.ok][i]);
   body+=text(x+14,106,heading,{bold:true,size:17});
   rows.forEach((row,j)=>body+=text(x+14,143+28*j,row,{size:14}));
   if(i<2)body+=line(x+270,158,x+290,158,{arrow:true});
  });
  body+=text(26,280,note,{size:13});
  const file=prefix+'-'+index+'.svg';
  images[file]=svg(900,306,title,body);
  const block=theory.find(b=>b.diagram===index);
  if(!block)throw Error('Diagram without block');
  delete block.diagram;
  block.image='netsec/'+file;
  block.imageAlt=title+'. '+panels.map(p=>p.join(': ')).join('. ')+'. '+note;
 }
 return images;
}
function makeLesson({out,prefix,seed,theory,cases,facts,drills,diagrams}) {
 const {quiz,add}=quizBuilder(seed),{exercises,ex}=exerciseBuilder();
 cases.forEach(([name,observation,diagnosis,investigation,acceptance,hint],i)=>{
  const context=observation;
  const alternatives=column=>cases.filter((_,j)=>j!==i).map(row=>row[column]);
  add(name+' — jaki wniosek wynika z obserwacji?',diagnosis,alternatives(2),hint,context);
  add(name+' — jakie sprawdzenie najlepiej rozróżni przyczyny?',investigation,alternatives(3),'Zacznij od wskazanego punktu przepływu. '+hint,context);
  add(name+' — jakie kryterium odbioru odpowiada problemowi?',acceptance,alternatives(4),'Sprawdzenie powinno obejmować także przypadek negatywny. '+hint,context);
  ex(name+' — przygotuj analizę i test poprawki.\n'+observation,'Zapisz hipotezę, pomiar rozróżniający oraz dodatni i ujemny przypadek. '+hint,
   'Wniosek: '+diagnosis+'.\nSprawdzenie: '+investigation+'.\nOdbiór: '+acceptance+'.\nNie zastępuj dowodu samym brakiem błędu w logu.');
 });
 facts.forEach(([q,a,b,c,d,e])=>add(q,a,[b,c,d],e));
 drills.forEach(({prompt,hint,solution,questions})=>{
  ex(prompt,hint,solution);
  // pytanie: [q,a,[3 błędne],e] albo płasko [q,a,b,c,d,e]
  questions.map(x=>x.length===6?[x[0],x[1],x.slice(2,5),x[5]]:x).forEach(([q,a,wrongs,e])=>add(q,a,wrongs,e,prompt));
 });
 const images=drawDiagrams(theory,prefix,diagrams);
 const previous=JSON.parse(fs.readFileSync(out,'utf8'));
 const next={theory,exercises,quiz};
 ulepsz(next);
 wyjasnij(next,out);
 if(Object.values(previous).some(x=>x.length)&&JSON.stringify(previous)!==JSON.stringify(next))throw Error('Refusing to overwrite different lesson: '+out);
 writeLesson(out,theory,exercises,quiz);
 writeSvgs('frontend/public/lesson-assets/netsec',images);
}
const b=(type,heading,body,extra={})=>({type,heading,body,code:null,...extra});
module.exports={makeLesson,drawDiagrams,b};
