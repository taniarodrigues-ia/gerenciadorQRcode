/** Elementos com este atributo ficam fora da imagem copiada e do PDF. */
export const CHART_CAPTURE_IGNORE_ATTR = "data-chart-capture-ignore";

/** Propriedade pronta para espalhar no JSX: `<Button {...captureIgnoreProps} />`. */
export const captureIgnoreProps = { [CHART_CAPTURE_IGNORE_ATTR]: "" } as const;

/** Áreas do dashboard exportadas no PDF, na ordem em que entram no arquivo. */
export const DASHBOARD_PDF_REGION_ID = "dashboard-pdf-region";
export const DASHBOARD_PDF_RECENT_ID = "dashboard-pdf-recent-links";
