import type { SqlRow, SqlSnapshot, TraceStep } from "@/lib/trace";

export const sqlExample = `-- Tasks belong to users through tasks.user_id = users.id
SELECT t.id AS task_id, t.title, u.name AS owner
FROM tasks t
INNER JOIN users u ON t.user_id = u.id
WHERE t.completed = false
ORDER BY t.id;

-- Read one table
SELECT id, title, completed FROM tasks WHERE completed = false;

-- Add a task
INSERT INTO tasks (title, completed) VALUES ('Ship release', false);

-- Mark a task complete
UPDATE tasks SET completed = true WHERE id = 1;

-- Remove a task
DELETE FROM tasks WHERE id = 3;`;

type ParsedCondition = { column: string; operator: string; value: string | number | boolean | null };
const seedRows: SqlRow[] = [
  { id: 1, user_id: 1, title: "Read the API guide", completed: false },
  { id: 2, user_id: 1, title: "Build the login form", completed: true },
  { id: 3, user_id: 2, title: "Add request validation", completed: false },
];
const seedUsers: SqlRow[] = [
  { id: 1, name: "Amara", email: "amara@example.com" },
  { id: 2, name: "David", email: "david@example.com" },
  { id: 3, name: "Mina", email: "mina@example.com" },
];

function sqlValue(text: string): string | number | boolean | null {
  const value = text.trim();
  if (/^null$/i.test(value)) return null;
  if (/^(true|false)$/i.test(value)) return value.toLowerCase() === "true";
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if ((value.startsWith("'") && value.endsWith("'")) || (value.startsWith('"') && value.endsWith('"'))) return value.slice(1, -1).replace(/''/g, "'");
  throw new Error(`Cannot simulate SQL value “${value}”. Use a quoted string, number, true, false, or null.`);
}

function parseCondition(text: string): ParsedCondition {
  const match = text.trim().match(/^([\w.]+)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)$/);
  if (!match) throw new Error(`This walkthrough supports simple WHERE conditions such as id = 1 or completed = false. It could not read “${text.trim()}”.`);
  return { column: match[1], operator: match[2], value: sqlValue(match[3]) };
}

function matches(row: SqlRow, condition: ParsedCondition) {
  const actual = row[condition.column];
  switch (condition.operator) {
    case "=": return actual === condition.value;
    case "!=": case "<>": return actual !== condition.value;
    case ">": return Number(actual) > Number(condition.value);
    case "<": return Number(actual) < Number(condition.value);
    case ">=": return Number(actual) >= Number(condition.value);
    case "<=": return Number(actual) <= Number(condition.value);
    default: return false;
  }
}

export function simulateSql(source: string): TraceStep[] {
  const rows = seedRows.map((row) => ({ ...row }));
  const users = seedUsers.map((row) => ({ ...row }));
  let nextId = 4;
  const steps: TraceStep[] = [];
  const statements: { sql: string; line: number }[] = [];
  let buffer = "";
  let startLine = 1;
  let inQuote = false;
  const lines = source.split("\n");
  lines.forEach((line, index) => {
    if (!buffer) startLine = index + 1;
    const withoutComment = line.replace(/--.*$/, "");
    for (const char of withoutComment) {
      if (char === "'") inQuote = !inQuote;
      if (char === ";" && !inQuote) {
        buffer += char;
        if (buffer.trim()) statements.push({ sql: buffer.trim().replace(/;$/, ""), line: startLine });
        buffer = "";
      } else buffer += char;
    }
    if (buffer.trim()) buffer += "\n";
  });
  if (buffer.trim()) statements.push({ sql: buffer.trim(), line: startLine });
  if (!statements.length) throw new Error("Enter a SQL statement, such as SELECT * FROM tasks;");

  const add = (line: number, title: string, explanation: string, operation: SqlSnapshot["operation"], phase: SqlSnapshot["phase"], affectedIds: number[] = [], resultRows: SqlRow[] = [], columns = Object.keys(rows[0] ?? {}), table = "tasks", sourceTables?: Record<string, SqlRow[]>, relationship?: string, joinType?: "INNER" | "LEFT") => {
    const snapshot: SqlSnapshot = { operation, table, rows: rows.map((row) => ({ ...row })), affectedIds, resultRows: resultRows.map((row) => ({ ...row })), columns, phase, sourceTables, relationship, joinType };
    steps.push({ line, kind: "database", title, explanation, variables: { rowCount: rows.length, nextId }, output: [], callStack: [], sql: snapshot });
  };

  statements.forEach(({ sql: statement, line }) => {
    const sql = statement.trim();
    const joinSelect = sql.match(/^SELECT\s+([\s\S]+?)\s+FROM\s+(\w+)(?:\s+(\w+))?\s+(INNER|LEFT)\s+JOIN\s+(\w+)(?:\s+(\w+))?\s+ON\s+([\w.]+)\s*=\s*([\w.]+)(?:\s+WHERE\s+([\s\S]+?))?(?:\s+ORDER\s+BY\s+([\w.]+)(?:\s+(ASC|DESC))?)?$/i);
    if (joinSelect) {
      const [, rawColumns, leftTableName, explicitLeftAlias, joinType, rightTableName, explicitRightAlias, leftKey, rightKey, rawCondition, orderColumn, orderDirection] = joinSelect;
      const tableData: Record<string, SqlRow[]> = { tasks: rows, users };
      const leftName = leftTableName.toLowerCase();
      const rightName = rightTableName.toLowerCase();
      const leftRows = tableData[leftName];
      const rightRows = tableData[rightName];
      if (!leftRows || !rightRows) throw new Error(`The mock database contains tasks and users tables, not “${!leftRows ? leftTableName : rightTableName}”.`);
      const leftAlias = explicitLeftAlias || leftName;
      const rightAlias = explicitRightAlias || rightName;
      const leftColumn = leftKey.split(".").at(-1) ?? leftKey;
      const rightColumn = rightKey.split(".").at(-1) ?? rightKey;
      const leftOwner = leftKey.includes(".") ? leftKey.split(".")[0] : leftAlias;
      const rightOwner = rightKey.includes(".") ? rightKey.split(".")[0] : rightAlias;
      if (!([leftName, leftAlias].includes(leftOwner) && [rightName, rightAlias].includes(rightOwner))) throw new Error("JOIN keys must refer to the left and right table aliases in this walkthrough.");
      const joined: SqlRow[] = [];
      leftRows.forEach((left) => {
        const matchesForLeft = rightRows.filter((right) => left[leftColumn] === right[rightColumn]);
        if (matchesForLeft.length) matchesForLeft.forEach((right) => joined.push({ ...Object.fromEntries(Object.entries(left).map(([key, value]) => [`${leftAlias}.${key}`, value])), ...Object.fromEntries(Object.entries(right).map(([key, value]) => [`${rightAlias}.${key}`, value])) }));
        else if (joinType.toUpperCase() === "LEFT") joined.push({ ...Object.fromEntries(Object.entries(left).map(([key, value]) => [`${leftAlias}.${key}`, value])), ...Object.fromEntries(Object.keys(rightRows[0] ?? {}).map((key) => [`${rightAlias}.${key}`, null])) });
      });
      add(line, `${joinType.toUpperCase()} JOIN combines tables`, `The query starts with ${leftRows.length} rows in “${leftName}” and ${rightRows.length} rows in “${rightName}”. It compares ${leftKey} with ${rightKey}. ${joinType.toUpperCase() === "INNER" ? "Only rows with a matching key on both sides are kept." : "All left-side rows are kept; unmatched right-side values become NULL."}`, "select", "table", [], [], Object.keys(leftRows[0] ?? {}), `${leftName} + ${rightName}`, { [leftName]: leftRows, [rightName]: rightRows }, `${leftKey} = ${rightKey}`, joinType.toUpperCase() as "INNER" | "LEFT");
      const condition = rawCondition ? parseCondition(rawCondition) : null;
      let matching = joined.filter((row) => !condition || matches(row, condition));
      const matchedIds = [...new Set(matching.map((row) => Number(row[`${leftAlias}.id`] ?? row[`${rightAlias}.id`])).filter(Number.isFinite))];
      if (condition) add(line, `WHERE filters joined rows: ${rawCondition.trim()}`, `${joined.length} joined rows were checked; ${matching.length} match the condition.`, "select", "filter", matchedIds, [], Object.keys(leftRows[0] ?? {}), `${leftName} + ${rightName}`, { [leftName]: leftRows, [rightName]: rightRows }, `${leftKey} = ${rightKey}`, joinType.toUpperCase() as "INNER" | "LEFT");
      if (orderColumn) matching = [...matching].sort((a, b) => String(a[orderColumn] ?? "").localeCompare(String(b[orderColumn] ?? "")) * (orderDirection?.toUpperCase() === "DESC" ? -1 : 1));
      const selections = rawColumns.split(",").map((part) => {
        const item = part.trim().match(/^([\w.]+)(?:\s+AS\s+(\w+))?$/i);
        if (!item) throw new Error(`JOIN column “${part.trim()}” is outside this reader's supported projection format.`);
        return { source: item[1], output: item[2] ?? item[1].split(".").at(-1) ?? item[1] };
      });
      const projected = matching.map((row) => Object.fromEntries(selections.map(({ source: column, output }) => {
        if (!(column in row)) throw new Error(`Joined column “${column}” is not available. Qualify duplicate names, for example t.id or u.id.`);
        return [output, row[column]];
      })) as SqlRow);
      const outputColumns = selections.map(({ output }) => output);
      add(line, `JOIN returns ${projected.length} row${projected.length === 1 ? "" : "s"}`, `The query returns ${outputColumns.join(", ")}. ${orderColumn ? `ORDER BY sorts by ${orderColumn} ${orderDirection ?? "ASC"}.` : "No ordering is requested, so row order is not guaranteed by SQL."} The tables themselves are unchanged.`, "select", "result", matchedIds, projected, outputColumns, `${leftName} + ${rightName}`, { [leftName]: leftRows, [rightName]: rightRows }, `${leftKey} = ${rightKey}`, joinType.toUpperCase() as "INNER" | "LEFT");
      return;
    }
    const select = sql.match(/^SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+(\w+)(?:\s+(ASC|DESC))?)?$/i);
    const insert = sql.match(/^INSERT\s+INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)$/i);
    const update = sql.match(/^UPDATE\s+(\w+)\s+SET\s+([\w]+)\s*=\s*(.+?)\s+WHERE\s+(.+)$/i);
    const remove = sql.match(/^DELETE\s+FROM\s+(\w+)\s+WHERE\s+(.+)$/i);
    const create = sql.match(/^CREATE\s+TABLE\s+(\w+)\s*\((.+)\)$/i);
    if (create) {
      const columns = create[2].split(",").map((column) => column.trim().split(/\s+/)[0]);
      add(line, `Create table ${create[1]}`, `CREATE TABLE defines a table called “${create[1]}” with columns ${columns.join(", ")}. This demo shows the schema but continues using the sample tasks table.`, "create", "result", [], [], columns);
      return;
    }
    if (select) {
      const [, rawColumns, table, rawCondition, orderColumn, direction] = select;
      if (table.toLowerCase() !== "tasks") throw new Error(`The mock database contains a tasks table, not “${table}”.`);
      const columns = rawColumns.trim() === "*" ? Object.keys(rows[0] ?? {}) : rawColumns.split(",").map((column) => column.trim());
      columns.forEach((column) => { if (!Object.keys(rows[0] ?? {}).includes(column)) throw new Error(`Column “${column}” does not exist in the tasks table.`); });
      add(line, "SELECT reads the table", `The database starts with ${rows.length} task rows. SELECT asks for ${columns.join(", ")},${rawCondition ? ` then applies WHERE ${rawCondition.trim()}` : " with no filter"}.`, "select", "table");
      const condition = rawCondition ? parseCondition(rawCondition) : null;
      let matching = rows.filter((row) => !condition || matches(row, condition));
      const matchedIds = matching.map((row) => Number(row.id));
      if (condition) add(line, `WHERE filters rows: ${rawCondition.trim()}`, `${rows.length} rows were checked; ${matching.length} match the condition. Matching row IDs: ${matchedIds.join(", ") || "none"}.`, "select", "filter", matchedIds);
      if (orderColumn) matching = [...matching].sort((a, b) => String(a[orderColumn]).localeCompare(String(b[orderColumn])) * (direction?.toUpperCase() === "DESC" ? -1 : 1));
      const result = matching.map((row) => Object.fromEntries(columns.map((column) => [column, row[column]])) as SqlRow);
      add(line, `Query returns ${result.length} row${result.length === 1 ? "" : "s"}`, `The result set contains only the requested columns. ORDER BY${orderColumn ? ` sorts the output by ${orderColumn} ${direction ?? "ASC"}` : " is not used"}; the source table remains unchanged.`, "select", "result", matchedIds, result, columns);
      return;
    }
    if (insert) {
      const [, table, rawColumns, rawValues] = insert;
      if (table.toLowerCase() !== "tasks") throw new Error(`The mock database contains a tasks table, not “${table}”.`);
      const columns = rawColumns.split(",").map((column) => column.trim());
      const values = rawValues.match(/'(?:''|[^'])*'|"[^"]*"|[^,]+/g)?.map(sqlValue) ?? [];
      if (columns.length !== values.length) throw new Error("INSERT needs one value for each listed column.");
      const inserted: SqlRow = { id: nextId++, title: "", completed: false };
      columns.forEach((column, index) => { inserted[column] = values[index]; });
      rows.push(inserted);
      add(line, "INSERT adds a row", `A new task row is appended. Its generated id is ${inserted.id}; the remaining values come from the VALUES list.`, "insert", "mutate", [Number(inserted.id)], [inserted]);
      add(line, "INSERT result", "The database now contains the new task. The highlighted row is the one inserted by this statement.", "insert", "result", [Number(inserted.id)], [inserted]);
      return;
    }
    if (update) {
      const [, table, column, rawValue, rawCondition] = update;
      if (table.toLowerCase() !== "tasks") throw new Error(`The mock database contains a tasks table, not “${table}”.`);
      const value = sqlValue(rawValue);
      const condition = parseCondition(rawCondition);
      const affected = rows.filter((row) => matches(row, condition));
      add(line, `UPDATE finds ${affected.length} matching row${affected.length === 1 ? "" : "s"}`, `WHERE ${rawCondition.trim()} selects task IDs ${affected.map((row) => row.id).join(", ") || "none"}. Only matching rows will change.`, "update", "filter", affected.map((row) => Number(row.id)));
      affected.forEach((row) => { row[column] = value; });
      add(line, `UPDATE sets ${column} = ${String(value)}`, `${affected.length} row${affected.length === 1 ? " was" : "s were"} updated. Other rows keep their previous values.`, "update", "mutate", affected.map((row) => Number(row.id)), affected);
      return;
    }
    if (remove) {
      const [, table, rawCondition] = remove;
      if (table.toLowerCase() !== "tasks") throw new Error(`The mock database contains a tasks table, not “${table}”.`);
      const condition = parseCondition(rawCondition);
      const affected = rows.filter((row) => matches(row, condition));
      const ids = affected.map((row) => Number(row.id));
      add(line, `DELETE finds ${affected.length} matching row${affected.length === 1 ? "" : "s"}`, `WHERE ${rawCondition.trim()} selects task IDs ${ids.join(", ") || "none"}. These rows are about to be removed from the mock table.`, "delete", "filter", ids, affected);
      for (let index = rows.length - 1; index >= 0; index -= 1) if (matches(rows[index], condition)) rows.splice(index, 1);
      add(line, `DELETE removes ${ids.length} row${ids.length === 1 ? "" : "s"}`, `The selected rows are gone from the table. Remaining rows: ${rows.length}.`, "delete", "mutate", ids, affected);
      return;
    }
    throw new Error(`This SQL statement is not supported by the first walkthrough: “${sql.slice(0, 48)}”. Supported: SELECT, INSERT, UPDATE with WHERE, DELETE with WHERE, and CREATE TABLE.`);
  });
  return steps;
}
