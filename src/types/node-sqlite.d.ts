declare module "node:sqlite" {
  export interface StatementSync {
    all(...params: Array<string | number | null>): unknown[];
    run(...params: Array<string | number | null>): {
      changes: number | bigint;
      lastInsertRowid: number | bigint;
    };
  }

  export class DatabaseSync {
    constructor(location: string);
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
  }
}
