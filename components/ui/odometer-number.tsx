import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

type OdometerNumberProps = {
  value: number;
  className?: string;
  /** Duração da rolagem de cada dígito, em ms. */
  durationMs?: number;
};

/**
 * Número com efeito odômetro: cada dígito é uma coluna de 0 a 9 que rola até
 * o valor novo quando o número muda. Colunas novas (ao aparecer na tela ou
 * quando o número ganha dígitos) rolam a partir do 0, via @starting-style.
 * Respeita “reduzir movimento” do sistema.
 */
export function OdometerNumber({
  value,
  className,
  durationMs = 700,
}: OdometerNumberProps) {
  const formatted = value.toLocaleString("pt-BR");
  const chars = [...formatted];

  return (
    <span className={cn("inline-flex tabular-nums", className)}>
      <span className="sr-only">{formatted}</span>
      <span aria-hidden className="inline-flex">
        {chars.map((char, index) => {
          // A chave conta da direita: unidades continuam sendo a mesma coluna
          // quando o número ganha ou perde dígitos (ex.: 18 → 5.020).
          const positionFromRight = chars.length - 1 - index;
          const digit = DIGITS.indexOf(char as (typeof DIGITS)[number]);

          if (digit === -1) {
            return (
              <span key={`sep-${positionFromRight}`} className="inline-block">
                {char}
              </span>
            );
          }

          return (
            <span
              key={`digit-${positionFromRight}`}
              className="relative inline-block h-[1em] overflow-hidden leading-none"
            >
              <span
                className="flex flex-col transition-[translate] ease-[cubic-bezier(0.22,1,0.36,1)] translate-y-(--odometer-y) starting:translate-y-0 motion-reduce:transition-none"
                style={
                  {
                    "--odometer-y": `-${digit * 10}%`,
                    transitionDuration: `${durationMs}ms`,
                    // Dígitos da direita começam um pouco antes, como num odômetro.
                    transitionDelay: `${Math.min(positionFromRight, 6) * 40}ms`,
                  } as CSSProperties
                }
              >
                {DIGITS.map((d) => (
                  <span key={d} className="block h-[1em] leading-none">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
