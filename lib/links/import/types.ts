export type ImportColumnId = "titulo" | "slug" | "destino" | "tags" | "expira";

/** Uma linha do arquivo; `line` é o número da linha no arquivo (cabeçalho = 1). */
export type RawImportRecord = { line: number } & Record<ImportColumnId, string>;

export type ImportTableResult =
  | {
      ok: true;
      records: RawImportRecord[];
      /** Sem cabeçalho reconhecido: colunas na ordem do modelo. */
      headerless: boolean;
    }
  | { ok: false; message: string };

export type ImportRow = {
  /** `l${line}` */
  id: string;
  line: number;
  title: string;
  /** Já normalizado. */
  slug: string;
  /** Como veio no arquivo. */
  originalSlug: string;
  /** Como digitado (normalizado só na validação/gravação). */
  destination: string;
  /** Nomes, sem repetidos. */
  tags: string[];
  expira: string;
  /** Escolheu "Atualizar o link existente" num conflito. */
  updateConfirmed: boolean;
  ignored: boolean;
};

export type ExistingLinkInfo = {
  id: string;
  title: string;
  destinationUrl: string;
  expiresAt: string | null;
};

export type ImportLookup = {
  existingBySlug: Record<string, ExistingLinkInfo>;
  tags: { id: string; name: string }[];
};

export type ParsedExpiry =
  | { kind: "empty" }
  | { kind: "none" }
  | { kind: "date"; iso: string }
  | { kind: "invalid" };

export type ImportRowStatus =
  "new" | "update" | "conflict" | "error" | "ignored";

export type EvaluatedImportRow = ImportRow & {
  status: ImportRowStatus;
  errors: string[];
  existing: ExistingLinkInfo | null;
  /** Tags novas desmarcadas já removidas. */
  resolvedTags: { name: string; isNew: boolean }[];
  expiry: ParsedExpiry;
};

/** `tagDecisions`: chave = tagMatchKey; false = não cadastrar a tag nova. */
export type ImportDraft = {
  /** Muda a cada arquivo escolhido (recria o editor). */
  id: string;
  fileName: string;
  rows: ImportRow[];
  tagDecisions: Record<string, boolean>;
};
