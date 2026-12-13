/* Shared, explicit aggregate contract. No student rows are serialized. */
(() => {
  'use strict';
  const finite = v => typeof v === 'number' && Number.isFinite(v);
  const keys = {
    root: ['schemaVersion','cohort','review','participation','googleAiEssentials','digitalReadiness','workforcePreparation','northstar','additionalAchievements','survey','highlights','reflections'],
    review:['status','instructorVerifiedInputs'],
    participation:['enrolled','retained','retentionRate','bridgeAttendanceAverage','bridgeAttendanceReported','icapsAttendanceAverage','icapsAttendanceReported'],
    googleAiEssentials:['certificatesEarned','outcomesReported','attainmentRate','finalCohortAttainmentDate'],
    digitalReadiness:['baselineAverage','baselineReported','followUpAverage','followUpReported','averageGrowth','growthReported','independentAllSkills','independenceAssessed','growthSkillCount','finalSkillCount','scaleMaximum','method'],
    workforcePreparation:['resumesCompleted','resumeOutcomesReported','coverLettersCompleted','coverLetterOutcomesReported'],
    northstar:['studentsWithCertificate','totalCertificatesEarned','outcomesReported'],
    additionalAchievements:['googleAccelerateJobSearchCertificates'],
    survey:['eligible','responded','responseRate']
  };
  const METHOD = 'Informal teacher observations during authentic classroom tasks; scores indicate assistance needed, not standardized assessment or comprehensive digital literacy mastery. Growth compares 15 skills assessed at both checkpoints, excluding Coursera navigation because access was unavailable at baseline. Final independence includes all 16 assessed skills.';
  function objectKeys(o, allowed, label) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) throw Error(`${label} must be an object.`);
    if (Object.keys(o).some(k => !allowed.includes(k)) || allowed.some(k => !(k in o))) throw Error(`${label}: unexpected or missing fields. Use the updated exporter.`);
  }
  function text(v, max=2000) {return typeof v === 'string' && v.length <= max;}
  function validate(d) {
    objectKeys(d,keys.root,'Summary');
    if(d.schemaVersion!==2 || !text(d.cohort,100) || !d.cohort.trim()) throw Error('Unsupported schema or missing cohort label.');
    for(const k of Object.keys(keys).filter(k=>k!=='root')) objectKeys(d[k],keys[k],k);
    if(d.review.status!=='instructor-reviewed aggregate summary' || !Array.isArray(d.review.instructorVerifiedInputs) || d.review.instructorVerifiedInputs.some(v=>!['retention','final digital independence','additional achievement total','survey participation','program narratives'].includes(v))) throw Error('Review metadata is invalid.');
    for(const section of ['participation','googleAiEssentials','digitalReadiness','workforcePreparation','northstar','additionalAchievements','survey']) {
      for(const [k,v] of Object.entries(d[section])) {
        if(['method','finalCohortAttainmentDate'].includes(k))continue;
        if(v!==null && (!finite(v) || (k!=='averageGrowth' && v<0))) throw Error(`Invalid numeric value: ${section}.${k}`);
      }
    }
    const p=d.participation,g=d.googleAiEssentials,r=d.digitalReadiness,w=d.workforcePreparation,n=d.northstar,s=d.survey;
    const counts=[p.enrolled,p.retained,p.bridgeAttendanceReported,p.icapsAttendanceReported,g.certificatesEarned,g.outcomesReported,r.baselineReported,r.followUpReported,r.growthReported,r.independentAllSkills,r.independenceAssessed,w.resumesCompleted,w.resumeOutcomesReported,w.coverLettersCompleted,w.coverLetterOutcomesReported,n.studentsWithCertificate,n.totalCertificatesEarned,n.outcomesReported,d.additionalAchievements.googleAccelerateJobSearchCertificates,s.eligible,s.responded];
    if(counts.some(v=>v!==null && !Number.isInteger(v)))throw Error('Counts must be whole numbers.');
    const within=(v,total,label)=>{if(v!==null && total!==null && v>total)throw Error(`${label} exceeds its denominator.`);};
    for(const v of [p.retained,p.bridgeAttendanceReported,p.icapsAttendanceReported,g.certificatesEarned,g.outcomesReported,r.baselineReported,r.followUpReported,r.growthReported,r.independenceAssessed,w.resumeOutcomesReported,w.coverLetterOutcomesReported,n.outcomesReported,s.eligible])within(v,p.enrolled,'Cohort count');
    within(r.independentAllSkills,r.independenceAssessed,'Digital independence');within(s.responded,s.eligible,'Survey responses');within(w.resumesCompleted,w.resumeOutcomesReported,'Resumes');within(w.coverLettersCompleted,w.coverLetterOutcomesReported,'Cover letters');within(g.certificatesEarned,g.outcomesReported,'Certificates');within(n.studentsWithCertificate,n.outcomesReported,'Northstar participants');
    if(n.studentsWithCertificate!==null && n.totalCertificatesEarned!==null && n.totalCertificatesEarned<n.studentsWithCertificate)throw Error('Northstar certificate total is inconsistent.');
    for(const v of [p.retentionRate,p.bridgeAttendanceAverage,p.icapsAttendanceAverage,g.attainmentRate,s.responseRate])if(v!==null && v>100)throw Error('Percentage exceeds 100.');
    for(const v of [r.baselineAverage,r.followUpAverage])if(v!==null && v>2)throw Error('Digital average exceeds the 0–2 scale.');
    if(r.averageGrowth!==null && Math.abs(r.averageGrowth)>2)throw Error('Invalid digital growth.');
    if(r.growthSkillCount!==15 || r.finalSkillCount!==16 || r.scaleMaximum!==2 || r.method!==METHOD)throw Error('Unsupported digital observation methodology.');
    for(const [value,num,den] of [[p.retentionRate,p.retained,p.enrolled],[g.attainmentRate,g.certificatesEarned,p.enrolled],[s.responseRate,s.responded,s.eligible]]) {
      const expected=num===null||den===null||den===0?null:num/den*100;
      if(expected===null?value!==null:value===null||Math.abs(value-expected)>0.00011)throw Error('Rate does not match its numerator and denominator.');
    }
    if(g.finalCohortAttainmentDate!==null && (!/^\d{4}-\d{2}-\d{2}$/.test(g.finalCohortAttainmentDate)||Number.isNaN(Date.parse(g.finalCohortAttainmentDate))||new Date(g.finalCohortAttainmentDate).toISOString().slice(0,10)!==g.finalCohortAttainmentDate))throw Error('Invalid cohort attainment date.');
    for(const k of ['highlights','reflections'])if(!Array.isArray(d[k])||d[k].length>6||d[k].some(v=>!text(v)))throw Error(`Invalid ${k}.`);
    return d;
  }
  window.Aggregate={validate,METHOD};
})();
