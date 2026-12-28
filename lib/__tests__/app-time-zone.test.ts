import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fromAppWallClock, toAppWallClock } from "@/lib/app-time-zone";
import { formatDatetimeDisplay } from "@/lib/datetime-picker";
import { formatExpirationBadgeLabel } from "@/lib/links/format-link-display";
import { formatLinkDateTime } from "@/lib/links/link-status";
import { expiresAtToIso } from "@/lib/validations/link";

// 31/12/2099 às 22:31 em Brasília; em UTC já é 01/01/2100.
const iso = "2100-01-01T01:31:00.000Z";

describe.each(["UTC", "America/Sao_Paulo", "Asia/Tokyo"])(
  "datas com a máquina em %s",
  (machineTimeZone) => {
    const original = process.env.TZ;
    beforeAll(() => {
      process.env.TZ = machineTimeZone;
    });
    afterAll(() => {
      if (original === undefined) delete process.env.TZ;
      else process.env.TZ = original;
    });

    it("mostra o horário de Brasília", () => {
      expect(formatLinkDateTime(iso)).toBe("31/12/2099, 22:31");
      expect(formatDatetimeDisplay(new Date(iso))).toBe("31/12/2099, 22:31");
      expect(formatExpirationBadgeLabel(iso)).toBe("31/12/2099");
    });

    it("salva a hora escolhida como horário de Brasília", () => {
      expect(expiresAtToIso("2099-12-31T22:31")).toBe(iso);
    });

    it("não muda a data quando o link é salvo de novo sem edição", () => {
      expect(expiresAtToIso(new Date(iso).toISOString())).toBe(iso);
    });

    it("preenche o seletor e volta para o mesmo instante", () => {
      const clock = toAppWallClock(new Date(iso));
      expect([clock.getDate(), clock.getHours(), clock.getMinutes()]).toEqual([
        31, 22, 31,
      ]);
      expect(
        fromAppWallClock(
          clock,
          clock.getHours(),
          clock.getMinutes(),
        ).toISOString(),
      ).toBe(iso);
    });
  },
);
