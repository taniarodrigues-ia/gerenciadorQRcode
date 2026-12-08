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
  tagName: string;
  count: number;
};
