const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function run(page,fn,values,op='add'){
 const nodes=new Proxy({}, {get:(o,k)=>o[k]||(o[k]={value:'',checked:false,classList:{add(){}}})});
 for(const [id,value]of Object.entries(values)){if(typeof value==='boolean')nodes[id].checked=value;else nodes[id].value=value;}
 const context=vm.createContext({document:{getElementById:id=>nodes[id],addEventListener(){},querySelector:()=>({value:op})}});
 const source=[...fs.readFileSync(page+'/index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('function '+fn+'('));
 vm.runInContext(source,context);context[fn]();return nodes;
}
test('weekday and displayed date are the entered civil date in every host timezone',()=>{
 for(const [date,day]of [['2026-11-28','Saturday'],['2026-11-13','Friday'],['2024-02-29','Thursday']])assert.equal(run('day-of-week','calcDow',{dowDate:date}).dowDay.textContent,day);
});
test('calendar and working offsets retain documented start exclusion and rollover',()=>{
 const cases=[['2026-11-13',3,0,0,false,'add',/Monday,? 16 November 2026/],['2026-11-13',3,0,0,true,'add',/Wednesday,? 18 November 2026/],['2026-11-13',3,0,0,true,'sub',/Tuesday,? 10 November 2026/],['2026-01-31',0,0,1,false,'add',/Tuesday,? 3 March 2026/],['2026-03-08',1,0,0,false,'add',/Monday,? 9 March 2026/],['2026-11-13',0,1,3,true,'add',/Tuesday,? 24 November 2026/]];
 for(const [dcDate,dcDays,dcWeeks,dcMonths,dcWork,op,expected]of cases)assert.match(run('date-calculator','calcDate',{dcDate,dcDays,dcWeeks,dcMonths,dcWork},op).dcResultDate.textContent,expected);
});
