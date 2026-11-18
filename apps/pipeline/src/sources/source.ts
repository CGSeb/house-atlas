interface SourceOutput {
  table: string;
  query: string;
}

export interface Source {
  id: string;
  origin: string;
  /** Downloads what is missing under `directory` and returns the files to read. */
  download: (directory: string) => Promise<string[]>;
  outputs: (files: string[]) => SourceOutput[];
}
