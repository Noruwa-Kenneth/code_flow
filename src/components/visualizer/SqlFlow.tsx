"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowLeftRight, Database, Table2 } from "lucide-react";
import type { SqlSnapshot } from "@/lib/trace";

const labels = { select: "SELECT", insert: "INSERT", update: "UPDATE", delete: "DELETE", create: "CREATE TABLE" };

export default function SqlFlow({ snapshot }: { snapshot?: SqlSnapshot }) {
  const columns = snapshot?.columns ?? ["id", "title", "completed"];
  const rows = snapshot?.rows ?? [];
  const marked = new Set(snapshot?.affectedIds ?? []);
  const resultRows = snapshot?.resultRows ?? [];
  const sourceTables = snapshot?.sourceTables ? Object.entries(snapshot.sourceTables) : [];
  const sourceRowCount = sourceTables.length ? sourceTables.reduce((total, [, tableRows]) => total + tableRows.length, 0) : rows.length;
  return <article className="panel sql-flow">
    <div className="panel-head"><div className="panel-title"><Database size={15} /> Table animation</div><span className="chip">{snapshot ? labels[snapshot.operation] : "MOCK DATABASE"}</span></div>
    <div className="sql-db-meta"><span><Table2 size={13} /> {snapshot?.table ? `public.${snapshot.table}` : "public.tasks"}</span><span>{sourceRowCount} source rows · in-memory simulation</span></div>
    {sourceTables.length > 1 ? <div className="sql-join-map">{sourceTables.map(([name, tableRows], index) => <motion.div className="sql-source-table" key={name} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .08 }}><b><Table2 size={11} /> {name}</b><small>{tableRows.length} rows</small><span>{Object.keys(tableRows[0] ?? {}).join(" · ")}</span></motion.div>)}<div className="sql-join-link"><ArrowLeftRight size={14} /><b>{snapshot?.joinType ?? "JOIN"}</b><small>{snapshot?.relationship ?? "matching keys"}</small></div></div> : null}
    <div className="sql-table-wrap"><table className="sql-table"><thead><tr>{columns.map((column) => <th key={column}>{column}<small>{column === "id" ? "INT" : column === "completed" ? "BOOLEAN" : "TEXT"}</small></th>)}</tr></thead>
      <tbody><AnimatePresence initial={false}>{rows.map((row) => <motion.tr key={String(row.id)} layout initial={{ opacity: 0, x: -18, backgroundColor: "rgba(184,242,124,.3)" }} animate={{ opacity: 1, x: 0, backgroundColor: marked.has(Number(row.id)) ? "rgba(184,242,124,.12)" : "rgba(0,0,0,0)" }} exit={{ opacity: 0, x: 24, height: 0 }} transition={{ duration: .3 }}>
        {columns.map((column) => <td key={column}>{String(row[column] ?? "NULL")}{column === "id" && marked.has(Number(row.id)) ? <span className="sql-row-marker"> {snapshot?.operation === "insert" ? "NEW" : "MATCH"}</span> : null}</td>)}
      </motion.tr>)}</AnimatePresence></tbody>
    </table></div>
    <div className="sql-result"><div className="sql-result-title">{snapshot?.phase === "result" ? "QUERY RESULT" : "QUERY RESULT PREVIEW"}<span>{resultRows.length} returned</span></div>
      {resultRows.length ? <div className="sql-result-list">{resultRows.map((row, index) => <motion.div key={`${row.id ?? "row"}-${index}`} className="sql-result-row" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .04 }}>{Object.entries(row).map(([key, value]) => <span key={key}><b>{key}</b> {String(value ?? "NULL")}</span>)}</motion.div>)}</div> : <p>{snapshot?.operation === "select" ? "No rows match this query." : "Step forward to see the rows returned or changed."}</p>}
    </div>
    <div className="sql-animation-caption">{snapshot ? `${labels[snapshot.operation]} · ${snapshot.phase} rows` : "Run a query to animate how SQL reads or changes this table."}</div>
    <div className="sql-safety">This is a fixed mock database. CodeFlow does not connect to PostgreSQL or run SQL against user data.</div>
  </article>;
}
