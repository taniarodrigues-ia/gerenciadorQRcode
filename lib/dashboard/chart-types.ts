export type LinksCreatedDailyPoint = {
  day: string;
  label: string;
  count: number;
};

export type LinkStatusSlice = {
  status: "sem_expiracao" | "ativo" | "expirado";
  label: string;
  value: number;
};

export type TopTagSlice = {
  /** null quando vem da consulta antiga (sem filtro cruzado). */
  tagId: string | null;
  tagName: string;
  count: number;
};
