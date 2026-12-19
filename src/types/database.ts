// Tipos provisionales. En cuanto el proyecto Supabase exista, se regeneran con:
//   supabase gen types typescript --project-id <id> > src/types/database.ts
// y este archivo queda obsoleto (sustituido automáticamente).

export type Database = {
  public: {
    Tables: Record<string, { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> }>
  }
}
