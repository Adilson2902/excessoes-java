// Núcleo independente para uso local no navegador ou Node.js.
"use strict";
const laboratorio = (() => {
  const spec = {
    "id": "agenda",
    "example": "12;2027-03-01;2027-03-04\n12;2027-03-03;2027-03-05\n12;2027-03-05;2027-03-09\n15;2027-03-02;2027-03-04\n15;2027-03-07;2027-03-12",
    "params": [
      [
        "start",
        "Referência",
        "2027-03-01"
      ],
      [
        "days",
        "Dias na janela",
        10,
        1,
        366,
        1
      ],
      [
        "rate",
        "Diária em R$",
        180,
        0,
        100000,
        0.01
      ],
      [
        "min",
        "Mínimo de noites",
        2,
        1,
        365,
        1
      ]
    ],
    "measure": 3,
    "max": 200000
  };
  function check(ok, message) {
    if (!ok) throw new Error(message);
  }
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const sum = list => list.reduce((n,x) => n+x, 0);
  const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  function number(x, min=-1e9, max=1e9, integer=false) {
    const text=String(x).trim().replace(",",".");
    const n=Number(text);
    check(/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) && n>=min && n<=max && (!integer || Number.isInteger(n)),
      "Informe "+(integer?"um inteiro":"um número")+" de "+min+" a "+max+".");
    return n;
  }
  function lines(input, limit=500) {
    const rows=input.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    check(rows.length && rows.length<=limit, "Informe de 1 a "+limit+" linhas não vazias.");
    return rows;
  }
  function fields(line,n,i) {
    const parts=line.split(";").map(x=>x.trim());
    check(parts.length===n && parts.every(Boolean),"Confira os "+n+" campos da linha "+(i+1)+".");
    return parts;
  }
  function date(s) {
    const d=Date.parse(s+"T00:00:00Z");
    check(/^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(d) && new Date(d).toISOString().startsWith(s),
      "Informe uma data válida no formato AAAA-MM-DD.");
    return d/86400000;
  }
  const day = n=>new Date(n*86400000).toISOString().slice(0,10);
  const pct = (n,d)=>d ? round(n*100/d) : 0;

  function compute(input, p) {
    const start=date(p.start), end=start+p.days;
    const stays=lines(input).map((line,i)=>{
      const [id,a,b]=fields(line,3,i), room=number(id,1,999999,true);
      const from=date(a), to=date(b);
      check(to>from,"A saída deve ocorrer após a entrada na linha "+(i+1)+".");
      return {room,from,to,a,b};
    }).sort((x,y)=>x.room-y.room||x.from-y.from);
    const busy=new Map(), until=new Map();
    let conflicts=0, swaps=0, short=0;
    const rows=stays.map(({room,from,to,a,b},i)=>{
      if(!busy.has(room)) busy.set(room,new Set());
      const prev=until.get(room), gap=from-prev;
      until.set(room,Math.max(to,prev??to));
      const next=stays[i+1];
      const clash=gap<0 || (next?.room===room && next.from<to);
      if(clash) conflicts++;
      if(gap===0) swaps++;
      const nights=to-from;
      if(nights<p.min) short++;
      const low=Math.max(start,from), high=Math.min(end,to);
      for(let d=low;d<high;d++) busy.get(room).add(d);
      return [room,a,b,nights,Math.max(0,high-low),prev==null?"—":Math.max(0,gap),
        clash?"Conflito":gap===0?"Troca":"Livre",start<from?"Futura":start>=to?"Encerrada":"Em curso",
        nights<p.min?"Curta":"OK",round(nights*p.rate)];
    });
    let used=0;
    const slots=[];
    for (const [room,set] of busy) {
      let d=start;
      while(set.has(d)) d++;
      used+=set.size;
      slots.push(room+" · "+(d<end?day(d):"lotado"));
    }
    return {metrics:{"Ocupação (%)":pct(used,busy.size*p.days),"Quartos":busy.size,"Em conflito":conflicts,
      "Trocas":swaps,"Curtas":short,"Bruto (R$)":round(sum(rows.map(r=>r[9])))},
      cols:["Quarto","Entrada","Saída","Noites","Na janela","Dias livres antes","Agenda","Situação","Mínimo","Bruto (R$)"],rows,
      note:"Primeira data livre na janela por quarto. "+slots.join(" / ")};
  }

  function run(input=spec.example, options={}) {
    check(typeof input==="string" && input.trim().length>0 && input.length<=spec.max,
      "Informe dados de entrada dentro do limite indicado.");
    const p={};
    for (const [key,label,value,lo,hi,step] of spec.params) {
      const raw=options[key] ?? value;
      if (Array.isArray(lo)) {
        check(lo.includes(raw),"Escolha uma opção para "+label+".");
        p[key]=raw;
      } else if (typeof value==="number") {
        p[key]=number(raw,lo,hi,step===1);
      } else {
        p[key]=String(raw).trim();
        check(p[key].length<=100,"Reduza o campo "+label+".");
      }
    }
    const output=compute(input.trim(),p);
    check(output.rows.length && output.rows.length<=5000,"A análise deve produzir de 1 a 5000 linhas.");
    check(output.rows.every(row=>row.length===output.cols.length),"A tabela tem dimensões inconsistentes.");
    check([...Object.values(output.metrics), ...output.rows.flat()].every(v=>typeof v!=="number" || Number.isFinite(v)),
      "Os valores ultrapassaram a precisão disponível.");
    return output;
  }
  function csv(cols,rows) {
    const cell=v=>{
      let s=String(v);
      if(typeof v==="string" && /^[\s\uFEFF]*[=+@-]/u.test(s)) s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    };
    return "\uFEFF"+[cols,...rows].map(row=>row.map(cell).join(";")).join("\r\n");
  }
  function select(rows,term="",column=-1,direction=1) {
    const wanted=fold(term.trim());
    const filtered=rows.filter(row=>row.some(value=>fold(value).includes(wanted)));
    if(column>=0) filtered.sort((a,b)=>direction * (typeof a[column]==="number" && typeof b[column]==="number"
      ? a[column]-b[column] : String(a[column]).localeCompare(String(b[column]),"pt-BR",{numeric:true})));
    return filtered;
  }
  return {spec,run,csv,select};
})();
if (typeof module !== "undefined") module.exports=laboratorio;
