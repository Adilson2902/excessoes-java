const { test } = require("node:test");
const assert = require("node:assert/strict");
const { run, spec, csv, select } = require("./agenda.js");

test("cenário inicial e exportação do recorte", () => {
  const data=run();
  assert.equal(Object.keys(data.metrics).length,6);
  assert.ok(data.rows.some(row=>typeof row[spec.measure]==="number"));
  const original=structuredClone(data.rows);
  const sorted=select(data.rows,"",0,-1);
  assert.deepEqual(data.rows,original);
  assert.equal(sorted.length,original.length);
  assert.ok(csv(data.cols,sorted).startsWith("\uFEFF"));
  assert.match(csv(["A"],[["=teste"]]), /'=teste/);
  assert.deepEqual(select([["Árvore"],["Lago"]],"arvo"),[["Árvore"]]);
  assert.throws(()=>run(""));
});
test("conflitos aninhados, troca e ocupação sem duplicar",()=>{
  const r=run("1;2027-03-02;2027-03-03\n1;2027-03-01;2027-03-05\n1;2027-03-05;2027-03-06");
  assert.equal(r.metrics["Em conflito"],2);
  assert.equal(r.metrics["Ocupação (%)"],50);
  assert.equal(r.metrics.Trocas,1);
  assert.match(r.note,/2027-03-06/);
});
test("ano bissexto e intervalos impossíveis",()=>{
  assert.equal(run("2;2028-02-28;2028-03-01").rows[0][3],2);
  assert.throws(()=>run("2;2027-02-29;2027-03-01"));
  assert.throws(()=>run("2;2027-02-28;2027-02-28"));
});
