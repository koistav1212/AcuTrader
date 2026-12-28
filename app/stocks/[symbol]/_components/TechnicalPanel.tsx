"use client";

import React from "react";
import { Activity } from "lucide-react";
import { computeTechnicals, OhlcBar } from "../_lib/indicators";

function fmtNum(value: number | null | undefined, decimals = 2, suffix = ""): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return `${value.toFixed(decimals)}${suffix}`;
}

function fmtMoney(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toFixed(decimals)}`;
}

function fmtPercent(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}

function fmtCompactNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(value);
}

function Stat({ label, value, insufficient = false }: { label: string; value: string; insufficient?: boolean }) {
  return (
    <div className="flex flex-col gap-1 border-b border-[var(--border)] border-dashed pb-2">
      <span className="font-mono text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">{label}</span>
      <span className={`font-sans text-[14px] font-semibold ${insufficient ? "text-[var(--text-secondary)] italic" : "text-[var(--text-primary)]"}`}>
        {value}
      </span>
    </div>
  );
}

export default function TechnicalPanel({ bars }: { bars: OhlcBar[] | undefined | null }) {
  const technicals = React.useMemo(() => (bars && bars.length > 0 ? computeTechnicals(bars) : null), [bars]);

  if (!technicals) {
    return (
      <div className="border border-[var(--border)] bg-[var(--surface-solid)] rounded-md p-6 shadow-sm">
        <h3 className="font-sans text-[16px] font-bold text-[var(--text-primary)] mb-2 flex items-center gap-2 uppercase tracking-tight">
          <Activity className="w-4 h-4 text-[var(--info)]" /> Technical Analysis
        </h3>
        <p className="text-[13px] text-[var(--text-secondary)]">Not enough historical data to compute technical indicators.</p>
      </div>
    );
  }

  const hasEnoughForMacd = technicals.macd !== null;
  const hasEnoughForSma50 = technicals.sma50 !== null;
  const hasEnoughForSma200 = technicals.sma200 !== null;

  return (
    <div className="border border-[var(--border)] bg-[var(--surface-solid)] rounded-md p-6 shadow-sm">
      <h3 className="font-sans text-[16px] font-bold text-[var(--text-primary)] mb-5 flex items-center gap-2 uppercase tracking-tight border-b border-[var(--border)] pb-3">
        <Activity className="w-4 h-4 text-[var(--info)]" /> Technical Analysis
        <span className="font-mono text-[10px] font-normal text-[var(--text-secondary)] normal-case tracking-normal ml-2">
          ({technicals.barsCount} sessions)
        </span>
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-x-6 gap-y-6">
        <div>
          <h4 className="font-mono text-[11px] font-bold text-[var(--text-secondary)] mb-3 uppercase tracking-widest">Trend</h4>
          <div className="flex flex-col gap-3">
            <Stat label="SMA 5 / 10 / 20" value={`${fmtMoney(technicals.sma5)} / ${fmtMoney(technicals.sma10)} / ${fmtMoney(technicals.sma20)}`} />
            <Stat label="EMA 9 / 12 / 20" value={`${fmtMoney(technicals.ema9)} / ${fmtMoney(technicals.ema12)} / ${fmtMoney(technicals.ema20)}`} />
            <Stat
              label="SMA 50 / 200"
              value={hasEnoughForSma50 || hasEnoughForSma200 ? `${fmtMoney(technicals.sma50)} / ${fmtMoney(technicals.sma200)}` : "Insufficient history"}
              insufficient={!hasEnoughForSma50 && !hasEnoughForSma200}
            />
          </div>
        </div>

        <div>
          <h4 className="font-mono text-[11px] font-bold text-[var(--text-secondary)] mb-3 uppercase tracking-widest">Momentum</h4>
          <div className="flex flex-col gap-3">
            <Stat label="RSI 14" value={fmtNum(technicals.rsi14, 1)} />
            <Stat label="Stochastic %K / Williams %R" value={`${fmtNum(technicals.stochK14, 1)} / ${fmtNum(technicals.williamsR14, 1)}`} />
            <Stat label="Return 5D / 10D / 1M" value={`${fmtPercent(technicals.return5d)} / ${fmtPercent(technicals.return10d)} / ${fmtPercent(technicals.return1m)}`} />
            <Stat
              label="MACD / Signal"
              value={hasEnoughForMacd ? `${fmtNum(technicals.macd!.macdLine, 2)} / ${fmtNum(technicals.macd!.signalLine, 2)}` : "Insufficient history"}
              insufficient={!hasEnoughForMacd}
            />
          </div>
        </div>

        <div>
          <h4 className="font-mono text-[11px] font-bold text-[var(--text-secondary)] mb-3 uppercase tracking-widest">Volatility</h4>
          <div className="flex flex-col gap-3">
            <Stat label="ATR 14" value={technicals.atr14 !== null ? `${fmtMoney(technicals.atr14)} (${fmtNum(technicals.atr14Percent, 2)}%)` : "—"} />
            <Stat label="Bollinger Upper / Lower (20,2)" value={technicals.bollinger ? `${fmtMoney(technicals.bollinger.upper)} / ${fmtMoney(technicals.bollinger.lower)}` : "—"} />
            <Stat label="Annualized Volatility (20D)" value={fmtNum(technicals.annualizedVolatility20d, 1, "%")} />
          </div>
        </div>

        <div>
          <h4 className="font-mono text-[11px] font-bold text-[var(--text-secondary)] mb-3 uppercase tracking-widest">Volume &amp; Levels</h4>
          <div className="flex flex-col gap-3">
            <Stat label="20D Avg Volume / Ratio" value={`${fmtCompactNumber(technicals.volume20dAvg)} / ${fmtNum(technicals.volumeRatio, 2)}`} />
            <Stat label="20-Day VWAP" value={fmtMoney(technicals.vwap20d)} />
            <Stat label="20-Day High / Low" value={`${fmtMoney(technicals.high20d)} / ${fmtMoney(technicals.low20d)}`} />
          </div>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-[var(--border)]">
        <h4 className="font-mono text-[11px] font-bold text-[var(--text-secondary)] mb-3 uppercase tracking-widest">Classic Pivot Points</h4>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <Stat label="Support 2" value={fmtMoney(technicals.pivots.s2)} />
          <Stat label="Support 1" value={fmtMoney(technicals.pivots.s1)} />
          <Stat label="Pivot" value={fmtMoney(technicals.pivots.pivot)} />
          <Stat label="Resistance 1" value={fmtMoney(technicals.pivots.r1)} />
          <Stat label="Resistance 2" value={fmtMoney(technicals.pivots.r2)} />
        </div>
      </div>
    </div>
  );
}
