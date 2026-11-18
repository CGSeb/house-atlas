export function sqlString(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

export function sqlList(values: readonly string[]): string {
  return `[${values.map(sqlString).join(', ')}]`;
}

export function readNdjson(
  path: string,
  columns: Record<string, string>,
): string {
  const struct = Object.entries(columns)
    .map(([name, type]) => `${sqlString(name)}: ${sqlString(type)}`)
    .join(', ');
  return `read_json(${sqlString(path)}, format = 'newline_delimited', columns = {${struct}})`;
}
