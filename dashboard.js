(() => {
 'use strict';
 const $=id=>document.getElementById(id),missing='Not Yet Reported';let data=null;
 const number=v=>v===null?missing:String(v),pct=v=>v===null?missing:`${v.toFixed(1).replace(/\.0$/,'')}%`,decimal=v=>v===null?missing:v.toFixed(2);
 const count=(v,n)=>v===null?missing:n===null?String(v):`${v} of ${n}`;
 const set=(id,t)=>$(id).textContent=t;
 function list(id,rows){$(id).replaceChildren();for(const [label,value] of rows){const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;div.append(dt,dd);$(id).append(div);}}
 function notes(id,items){$(id).replaceChildren();for(const t of items.length?items:['Not Yet Reported']){const li=document.createElement('li');li.textContent=t;$(id).append(li);}}
 function render(){const p=data?.participation,g=data?.googleAiEssentials,r=data?.digitalReadiness,w=data?.workforcePreparation,n=data?.northstar,a=data?.additionalAchievements,s=data?.survey;const value=(o,k)=>o?.[k]??null;
  set('cohort',data?.cohort??'Cohort results');set('enrolled',number(value(p,'enrolled')));set('retained',number(value(p,'retained')));set('retention',pct(value(p,'retentionRate')));set('certificates',number(value(g,'certificatesEarned')));set('attainment',`${pct(value(g,'attainmentRate'))} attainment · of students enrolled`);
  $('attendance').replaceChildren();for(const [label,v,n] of [['Average Bridge attendance',value(p,'bridgeAttendanceAverage'),value(p,'bridgeAttendanceReported')],['Average ICAPS attendance',value(p,'icapsAttendanceAverage'),value(p,'icapsAttendanceReported')]]){const row=document.createElement('div');row.className='bar-row';const text=document.createElement('span');text.textContent=label;const track=document.createElement('div');track.className='bar-track';track.setAttribute('aria-hidden','true');const bar=document.createElement('div');bar.className='bar-fill fill-teal';bar.style.width=`${v??0}%`;track.append(bar);const score=document.createElement('strong');score.textContent=pct(v);row.append(text,track,score);$('attendance').append(row);const coverage=document.createElement('p');coverage.className='small muted';coverage.textContent=`${number(n)} attendance records reported`; $('attendance').append(coverage);}
  $('adminSummary').replaceChildren();const beyond=document.createElement('h3');beyond.textContent='Beyond Certificate Attainment';$('adminSummary').append(beyond);
  const enrolled=value(p,'enrolled'),retained=value(p,'retained'),earned=value(g,'certificatesEarned');
  let persistence='Cohort outcomes are not yet reported.';
  if(data){
   if(enrolled!==null&&enrolled>0&&retained===enrolled&&earned===enrolled&&value(g,'outcomesReported')===enrolled)persistence=`All ${enrolled} enrolled students persisted through the program and earned the Google AI Essentials certificate.`;
   else if(enrolled!==null&&retained!==null&&earned!==null)persistence=`Of ${enrolled} enrolled students, ${retained} persisted through the program; ${earned} earned the Google AI Essentials certificate.`;
   else persistence=`Students enrolled: ${number(enrolled)}. Students retained: ${number(retained)}. Google AI Essentials certificates earned: ${number(earned)}.`;
  }
  for(const t of ['Students strengthened their digital independence, developed practical AI skills, prepared employment documents and pursued additional learning opportunities.',persistence]){const el=document.createElement('p');el.textContent=t;$('adminSummary').append(el);}
  const date=value(g,'finalCohortAttainmentDate');list('google',[['Certificates earned',count(value(g,'certificatesEarned'),value(p,'enrolled'))],['Certificate attainment rate',pct(value(g,'attainmentRate'))],['Final cohort attainment date',date?new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):missing]]);
  const growth=value(r,'averageGrowth');list('digital',[['Baseline average',`${decimal(value(r,'baselineAverage'))} / 2`],['Follow-up average',`${decimal(value(r,'followUpAverage'))} / 2`],['Average matched growth',growth===null?missing:`${growth>0?'+':''}${growth.toFixed(2)}`]]);set('independence',`${count(value(r,'independentAllSkills'),value(r,'independenceAssessed'))} independently demonstrated all 16 assessed skills`);set('method',r?.method??Aggregate.METHOD);set('digitalCoverage',`Baseline observations: ${number(value(r,'baselineReported'))}; follow-up: ${number(value(r,'followUpReported'))}; matched growth: ${number(value(r,'growthReported'))}. Missing observations are excluded, not treated as zero.`);
  list('workforce',[['Résumés completed',count(value(w,'resumesCompleted'),value(p,'enrolled'))],['Verified completed cover letters',count(value(w,'coverLettersCompleted'),value(p,'enrolled'))]]);
  $('northstar').replaceChildren();for(const [label,v] of [['Students earning at least one certificate',value(n,'studentsWithCertificate')],['Total Northstar certificates',value(n,'totalCertificatesEarned')]]){const card=document.createElement('div');card.className='achievement-card';const score=document.createElement('div');score.className='value';score.textContent=number(v);const text=document.createElement('div');text.className='label';text.textContent=label;card.append(score,text);$('northstar').append(card);}
  list('additional',[['Google Accelerate Your Job Search certificates',number(value(a,'googleAccelerateJobSearchCertificates'))],['Exit survey participation',count(value(s,'responded'),value(s,'eligible'))],['Survey participation rate',pct(value(s,'responseRate'))]]);notes('highlights',data?.highlights??[]);notes('reflections',data?.reflections??[]);
 }
 function accept(d){data=Aggregate.validate(d);render();set('dataStatus','Methodology: Class-level outcomes combine workbook calculations and instructor-verified summary inputs.');}
 $('summaryFile').addEventListener('change',async()=>{try{const f=$('summaryFile').files[0];if(!f)return;accept(JSON.parse(await f.text()));}catch(e){data=null;render();set('dataStatus','Summary not loaded: '+e.message);}});
 render();
 const localMode=location.protocol==='file:'||['localhost','127.0.0.1','[::1]','::1'].includes(location.hostname);
 $('previewBadge').hidden=!localMode;$('summaryFile').closest('details').hidden=!localMode;
 if(location.protocol==='file:'){set('dataStatus','Choose dashboard-summary.json below to load the reviewed aggregate outcomes.');$('summaryFile').closest('details').open=true;}
 else{fetch('dashboard-summary.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('No aggregate summary found.');return r.json();}).then(accept).catch(e=>{data=null;render();set('dataStatus','Results not available: '+e.message);});}
})();
