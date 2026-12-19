// Dopisuje zadania i pytania do lekcji Javy (do 30 zadań i 100 pytań). Istniejących pozycji nie zmienia.
// Kod z pytań „co wypisze” i z rozwiązań jest naprawdę kompilowany i uruchamiany; różnica zatrzymuje zapis.
//
//  zapisz('_32_.../01_X.json', {
//    ex: [[treść, wskazówka, rozwiązanie], java(treść, wskazówka, kodMetod, opis, testy)],
//    q:  [[pytanie, poprawna, błędna, błędna, błędna, wyjaśnienie], druk(kod, wynik, błędna, błędna, błędna, wyjaśnienie)] })
// testy: instrukcje Javy; jest(otrzymane, oczekiwane) rzuca błąd przy różnicy. Pola na początku druku: { } wystarczą.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const BAZA='src/main/resources/content/';
const java=(tresc,wskazowka,kod,opis,testy)=>({tresc,wskazowka,kod,opis,testy});
const druk=(kod,wynik,a,b,c,e,pytanie='Co wypisze ten kod?')=>({pytanie,kod,wynik,zle:[a,b,c],e});
// sh: polecenia powłoki z pytania są wykonywane w pustym katalogu po niewidocznym przygotowaniu; porównujemy stdout i stderr
const sh=(przygotuj,kod,wynik,a,b,c,e,pytanie='Co wypiszą te polecenia?')=>({powloka:przygotuj,pytanie,kod,wynik,zle:[a,b,c],e});
// bash: rozwiązanie zadania jest wykonywane po przygotowaniu, potem testy (każdy wiersz musi się udać)
const bash=(tresc,wskazowka,kod,opis,przygotuj,testy)=>({powloka:przygotuj,tresc,wskazowka,kod,opis,testy});
const POWLOKA=String.raw`export GIT_CONFIG_NOSYSTEM=1 GIT_EDITOR=true GIT_PAGER=cat LC_ALL=C GIT_TERMINAL_PROMPT=0
export GIT_AUTHOR_DATE='2026-01-10T10:00:00 +0100' GIT_COMMITTER_DATE='2026-01-10T10:00:00 +0100'
cp "$LAB/gitconfig" "$HOME/.gitconfig"
# c NAZWA [plik] [treść]: commit o podanym opisie; domyślnie nowy plik NAZWA.txt
c(){ local p=\${2:-$1.txt}; printf '%s\n' "\${3:-$1}" >> "$p"; git add "$p"; git commit -qm "$1"; }
jest(){ [ "$1" = "$2" ] || { echo "jest [$1], miało być [$2]"; exit 1; }; }
`.replace(/\\\$/g,'$$');
// docker=true: przygotowanie wykonujemy osobno dla każdej próby (sprząta skrypt uruchamiający)
function uruchomPowloke(dodatki,docker) {
 const zad=dodatki.ex.filter(e=>e.powloka!==undefined),pyt=dodatki.q.filter(x=>x.powloka!==undefined),n=zad.length+pyt.length;
 if(!n)return 0;
 const d=fs.mkdtempSync(path.join(process.env.LAB_TMP||os.tmpdir(),'prak-')),w=(f,t)=>fs.writeFileSync(path.join(d,f),t);
 const bledy=[];
 try{
  // jednakowe przygotowania wykonujemy raz (katalog b<nr>), a każda próba dostaje własną kopię
  const baz=docker?['']:[...new Set([...zad,...pyt].map(x=>x.powloka))];
  w('wspolne.sh',POWLOKA+(docker?'export MSYS_NO_PATHCONV=1 BUILDKIT_PROGRESS=quiet\n':''));
  baz.forEach((b,k)=>w(`p${k}.sh`,`. "$LAB/wspolne.sh"\n${b}\n:\npwd > "$LAB/pwd${k}"`));
  [...zad,...pyt].forEach((x,i)=>w(`s${i}.sh`,`. "$LAB/wspolne.sh"\n${docker&&x.powloka?`{\n${x.powloka}\n} >/dev/null 2>&1\n`:''}${x.kod}\n`+(x.testy!==undefined?`{ set -e\n${x.testy}\n}\necho WSZYSTKO_OK\n`:'')));
  w('gitconfig','[user]\n\tname = Ala\n\temail = ala@example.com\n[init]\n\tdefaultBranch = main\n[core]\n\tautocrlf = false\n[advice]\n\tdetachedHead = false\n[protocol "file"]\n\tallow = always\n');
  w('start.sh',`export LAB="$PWD"
czekaj(){ while [ $(jobs -rp | wc -l) -ge 6 ]; do wait -n; done; }
for k in $(seq 0 ${baz.length-1}); do (mkdir b$k g$k; export HOME="$LAB/g$k"; cd b$k; bash "$LAB/p$k.sh" >"$LAB/przyg$k.txt" 2>&1 </dev/null) & czekaj; done; wait
i=0; for k in ${[...zad,...pyt].map(x=>docker?0:baz.indexOf(x.powloka)).join(' ')}; do (cp -r b$k r$i; cp -r g$k h$i; export HOME="$LAB/h$i"
 for f in r$i/*/.git/config r$i/*/.git/worktrees/*/gitdir r$i/*/.git; do [ -f "$f" ] && sed -i "s#/b$k/#/r$i/#" "$f"; done
 g=$(cat pwd$k); cd "r$i\${g#"$LAB/b$k"}"; [ -f .git/index ] && git update-index -q --refresh >/dev/null 2>&1; bash "$LAB/s$i.sh" >"$LAB/w$i.txt" 2>&1 </dev/null) & i=$((i+1)); czekaj; done; wait
`);
  execFileSync(process.env.BASH_EXE||'C:/Program Files/Git/bin/bash.exe',['start.sh'],{cwd:d,stdio:'pipe',timeout:280000});
  [...zad,...pyt].forEach((x,i)=>{
   const t=fs.readFileSync(path.join(d,`w${i}.txt`),'utf8').replace(/\r/g,'').trim();
   if(x.testy!==undefined){if(!t.endsWith('WSZYSTKO_OK'))bledy.push(`ZADANIE ${x.tresc.slice(0,60)}: ${t.slice(-500)}`);}
   else{const g=t.split('\n').map(l=>l.trim()).join(' ⏎ ');if(g!==x.wynik)bledy.push(`PYTANIE ${JSON.stringify(x.kod).slice(0,90)}: [${g}]`);}
  });
 }finally{fs.rmSync(d,{recursive:true,force:true,maxRetries:5,retryDelay:200});}
 if(bledy.length)throw Error('Próba powłoki:\n'+bledy.join('\n'));
 return n;
}
const IMPORTY='import java.util.*;import java.util.function.*;import java.util.stream.*;import java.util.concurrent.*;import java.util.concurrent.atomic.*;import java.time.*;import java.math.*;import java.nio.charset.StandardCharsets;\n';
function uruchom(dodatki,przed) {
 const ex=dodatki.ex.filter(e=>e.kod&&e.powloka===undefined),q=dodatki.q.filter(x=>x.kod&&x.powloka===undefined);
 if(!ex.length&&!q.length)return 0;
 const k=[IMPORTY+(przed||'')+'public class Proba {\nstatic void jest(Object a,Object b){if(!Objects.deepEquals(a,b))throw new AssertionError("jest "+(a instanceof Object[] x?Arrays.deepToString(x):a instanceof int[] y?Arrays.toString(y):a)+", miało być "+(b instanceof Object[] x?Arrays.deepToString(x):b instanceof int[] y?Arrays.toString(y):b));}\ninterface P{void r()throws Throwable;}\nstatic void rzuca(Class<?> c,P p){try{p.r();}catch(Throwable t){if(c.isInstance(t))return;throw new AssertionError("inny wyjątek: "+t);}throw new AssertionError("brak wyjątku");}'];
 ex.forEach((e,i)=>k.push(`static class E${i}{\n${e.kod}\nstatic void test()throws Throwable{\n${e.testy}\n}}`));
 // deklaracje typów i metod w druku oddzielamy wierszem „---”; przed nim ciało klasy, po nim instrukcje
 q.forEach((x,i)=>{const [a,b]=x.kod.includes('\n---\n')?x.kod.split('\n---\n'):['',x.kod];k.push(`static class Q${i}{\n${a}\nstatic void r()throws Throwable{\n${b}\n}}`);});
 k.push('public static void main(String[] z)throws Throwable{var stary=System.out;int zle=0;');
 ex.forEach((e,i)=>k.push(`try{E${i}.test();}catch(Throwable t){zle++;stary.println("ZADANIE ${i}: "+t);}`));
 q.forEach((x,i)=>k.push(`{var b=new java.io.ByteArrayOutputStream();System.setOut(new java.io.PrintStream(b,true,StandardCharsets.UTF_8));String w;try{Q${i}.r();w="";}catch(Throwable t){w=t.getClass().getSimpleName();}System.setOut(stary);w=(b.toString(StandardCharsets.UTF_8).strip()+(w.isEmpty()?"":"\\n"+w)).strip().replace("\\r","").replace("\\n"," ⏎ ");if(!w.equals(${JSON.stringify(x.wynik)})){zle++;stary.println("PYTANIE ${i}: wypisało ["+w+"]");}}`));
 k.push('if(zle>0)System.exit(1);}}');
 const d=fs.mkdtempSync(path.join(process.env.LAB_TMP||os.tmpdir(),'prak-'));
 try{
  fs.writeFileSync(path.join(d,'Proba.java'),k.join('\n'));
  const j=process.env.JAVA_HOME?path.join(process.env.JAVA_HOME,'bin','java'):'java';
  try{execFileSync(j,['-Dstdout.encoding=UTF-8','-Dstderr.encoding=UTF-8','-Xss2m','Proba.java'],{cwd:d,encoding:'utf8',stdio:'pipe'});}
  catch(e){const s=(e.stdout||'')+(e.stderr||'');throw Error('Próba kodu:\n'+s.split('\n').filter(l=>!/^\s+at /.test(l)).slice(0,60).join('\n'));}
 }finally{fs.rmSync(d,{recursive:true,force:true});}
 return ex.length+q.length;
}
function zapisz(plik,dodatki,{przed,docker}={}) {
 const p=BAZA+plik,l=JSON.parse(fs.readFileSync(p,'utf8')),norm=s=>s.toLowerCase().replace(/\s+/g,' ').trim();
 const nowe=dodatki.q.map(x=>Array.isArray(x)?{pytanie:x[0],wynik:String(x[1]),zle:x.slice(2,5).map(String),e:x[5],kod2:x[6]}:x);
 // ponowne uruchomienie: odetnij pozycje dodane przez ten generator
 const klucz=x=>norm((x.question??x.pytanie)+((x.code??x.kod2??x.kod?.replace('\n---\n','\n\n'))||'')),znane=new Set(nowe.map(klucz)),znaneE=new Set(dodatki.ex.map(e=>norm(Array.isArray(e)?e[0]:e.tresc)));
 l.quiz=l.quiz.filter(x=>!znane.has(klucz(x)));l.exercises=l.exercises.filter(x=>!znaneE.has(norm(x.prompt)));
 if(znane.size!==nowe.length)throw Error('powtórzone pytanie: '+nowe.map(klucz).filter((x,i,a)=>a.indexOf(x)!==i).join(' || ').slice(0,300));
 // nadmiar pytań ucinamy z końca, dzięki temu nie trzeba liczyć ich ręcznie
 if(l.quiz.length+nowe.length>100)nowe.length=100-l.quiz.length;
 const E=l.exercises.length+dodatki.ex.length,Q=l.quiz.length+nowe.length;
 const kodow=uruchom(dodatki,przed)+uruchomPowloke(dodatki,docker),ile={A:0,B:0,C:0,D:0};
 if(E!==30||Q!==100)throw Error(`${plik}: zadań ${E} (dodane ${dodatki.ex.length}), pytań ${Q} (dodane ${nowe.length})`);
 l.quiz.forEach(x=>ile[x.correct]++);
 let s=[...plik].reduce((a,c)=>(a*31+c.charCodeAt(0))%2147483647,7);const los=()=>(s=s*48271%2147483647)/2147483647;
 for(const x of nowe){
  if(new Set([x.wynik,...x.zle]).size!==4||!x.e||[x.wynik,...x.zle].some(o=>!o.trim()))throw Error('złe opcje: '+x.pytanie+' '+[x.wynik,...x.zle]+' '+x.e);
  const min=Math.min(...Object.values(ile)),m=Object.keys(ile).filter(k=>ile[k]===min),lit=m[Math.floor(los()*m.length)];
  const z=x.zle.map(v=>[los(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]),options={};
  for(const k of 'ABCD')options[k]=k===lit?x.wynik:z.shift();
  ile[lit]++;
  const kod=x.kod2||(x.powloka===undefined?x.kod?.replace('\n---\n','\n\n'):x.kod);
  l.quiz.push({question:x.pytanie,...(kod?{code:kod}:{}),options,correct:lit,explanation:x.e});
 }
 for(const e of dodatki.ex){
  const [prompt,hint,solution]=Array.isArray(e)?e:[e.tresc,e.wskazowka,'```'+(e.powloka===undefined?'java':'bash')+'\n'+e.kod.trim()+'\n```\n'+e.opis];
  if(!prompt||!hint||!solution)throw Error('niepełne zadanie: '+prompt);
  l.exercises.push({prompt,hint,solution});
 }
 const t=JSON.stringify(dodatki);if(/[\u0400-\u04ff\ufffd]/.test(t)||/undefined|NaN\b/.test(t.replace(/Double\.NaN|isNaN|"NaN"|NaN/g,'')))throw Error('podejrzane znaki');
 fs.writeFileSync(p,JSON.stringify(l,null,2)+'\n');
 console.log(`OK ${plik}: zadań ${l.exercises.length}, pytań ${l.quiz.length}, sprawdzonych kodów ${kodow}, odpowiedzi ${Object.values(ile).join('/')}`);
}
module.exports={zapisz,java,druk,sh,bash};
