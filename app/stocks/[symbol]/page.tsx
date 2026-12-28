"use client";

import React, { useState, useEffect, useMemo } from "react";
import { cn } from "../../lib/utils";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Loader2, Plus, ArrowUpRight, ArrowDownRight, FileText, Download, Activity, Globe, ChevronDown, ChevronUp, Brain, Cpu, Database, AlertTriangle } from "lucide-react";
import { useMarketSearch } from "@/app/hooks/useMarketSearch";
import { useMarketQuote } from "@/app/hooks/useMarketQuote";
import { useHistoricalData } from "@/app/hooks/useHistoricalData";
import { useResearchIntelligence } from "@/app/hooks/useResearchIntelligence";
import ForecastChart from "./_components/ForecastChart";
import PricePathChart from "./_components/PricePathChart";
import StockOrderForm from "./_components/StockOrderForm";
import AgentTracePanel from "./_components/AgentTracePanel";
import TechnicalPanel from "./_components/TechnicalPanel";
import dynamic from "next/dynamic";

const PriceChart = dynamic(() => import("@/components/charts/PriceChart"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full animate-pulse bg-[var(--border)] opacity-20 rounded-md" />
  ),
});

export default function StockDetail() {
  const params = useParams();
  const symbol = params.symbol as string;

  const [timeframe, setTimeframe] = useState("1M");
  const timeframes = ["1D", "5D", "1M", "3M", "6M", "1Y", "5Y", "10Y"];

  const { data: searchResults, isLoading: isSearchLoading } = useMarketSearch(symbol);
  const { data: quoteData, isLoading: isQuoteLoading } = useMarketQuote(symbol);
  const { data: historicalData, isLoading: isHistoryLoading } = useHistoricalData(symbol, timeframe, "1d");
  // Fixed 1Y daily history for the technical panel, independent of the chart's selected timeframe.
  const { data: technicalHistory } = useHistoricalData(symbol, "1Y", "1d");
  const { data: researchData, isLoading: isResearchLoading } = useResearchIntelligence(symbol);

  const chartData = useMemo(() => {
    if (!historicalData || historicalData.length === 0) return [];
    return historicalData.map((d: any) => ({
      time: d.date,
      value: d.close || d.price || d.value,
    }));
  }, [historicalData]);

  const chartColor = useMemo(() => {
    if (chartData.length < 2) return "#64748b";
    const firstPrice = chartData[0].value;
    const lastPrice = chartData[chartData.length - 1].value;
    return lastPrice > firstPrice ? "#22c55e" : lastPrice < firstPrice ? "#ef4444" : "#64748b";
  }, [chartData]);

  const loading = isSearchLoading || isQuoteLoading;

  let stockData = null;
  if (searchResults && Array.isArray(searchResults)) {
    stockData = searchResults.find((item: any) => item.symbol === symbol || item.symbol === symbol.toUpperCase());
    if (!stockData && searchResults.length > 0) stockData = searchResults[0];
  } else if (searchResults && (searchResults as any).Stocks && Array.isArray((searchResults as any).Stocks)) {
    const stocks = (searchResults as any).Stocks;
    stockData = stocks.find((item: any) => item.symbol === symbol || item.symbol === symbol.toUpperCase());
    if (!stockData && stocks.length > 0) stockData = stocks[0];
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--info)]" />
      </div>
    );
  }

  if (!stockData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <h2 className="font-sans text-xl font-bold text-[var(--text-primary)]">Asset not found</h2>
        <Link href="/stocks" className="px-4 py-2 bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--text-primary)] rounded-md hover:bg-[var(--surface)] transition text-[13px] font-bold">
          Return to Screener
        </Link>
      </div>
    );
  }

  const s = { ...stockData, ...quoteData };
  const rawPrice = s.last_price ?? s.current_price ?? s.price ?? s.previous_close ?? 0;
  const currentPrice = typeof rawPrice === 'string' ? parseFloat(rawPrice.replace(/,/g, '')) : rawPrice;
  const change = typeof s.change === 'string' ? parseFloat(s.change.replace(/,/g, '')) : (s.change || 0);
  const percentChange = typeof s.percent_change === 'string' ? parseFloat(s.percent_change.replace(/,/g, '')) : typeof s.changePercent === 'number' ? s.changePercent : (s.percent_change || s.changesPercentage || 0);
  const isUp = change >= 0;
  
  const logoUrl = s.logo || s.image || `https://financialmodelingprep.com/image-stock/${s.symbol || symbol}.png`;

  return (
    <div className="space-y-6 pb-20 max-w-[1400px] mx-auto w-full">
      {/* BREADCRUMB */}
      <div className="pt-4">
        <Link href="/stocks" className="font-mono text-[11px] font-bold tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition uppercase flex items-center gap-2">
          ← Back to Market Screener
        </Link>
      </div>

      {/* HEADER STRIP */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-[var(--border)] pb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-md flex items-center justify-center p-1 border border-[var(--border)] shrink-0 overflow-hidden">
            <Image 
                src={logoUrl} 
                alt={s.symbol} 
                width={40}
                height={40}
                className="w-full h-full object-contain"
                unoptimized
                onError={(e) => { (e.target as HTMLImageElement).style.visibility = 'hidden'; }}
            />
          </div>
          <div>
            <h1 className="font-sans text-3xl font-bold text-[var(--text-primary)] tracking-tight flex items-center gap-3">
              {s.name || s.instrument_name}
              <span className="font-mono text-[13px] px-2 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--text-primary)] border border-[var(--border)] uppercase tracking-wider">
                {s.symbol}
              </span>
            </h1>
            <div className="font-mono text-[12px] text-[var(--text-secondary)] mt-1 flex items-center gap-3 uppercase tracking-wider">
              <span>{s.exchange || "NYSE"}</span>
              <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
              <span>{s.currency || "USD"}</span>
              <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
              <span className="text-[var(--positive)] flex items-center gap-1"><span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--positive)] opacity-75"></span><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[var(--positive)]"></span></span> MARKET OPEN</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:items-end">
          <div className="font-sans text-4xl font-bold text-[var(--text-primary)] tracking-tight">
            {Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(currentPrice)}
          </div>
          <div className={cn("font-mono text-[15px] font-bold mt-1 flex items-center gap-1.5", isUp ? "text-[var(--positive)]" : "text-[var(--negative)]")}>
            {isUp ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            <span>{Math.abs(change).toFixed(2)}</span>
            <span>({Math.abs(percentChange).toFixed(2)}%)</span>
          </div>
        </div>
      </div>

      {/* ACTION BAR */}
      <div className="flex gap-2">
        <button className="flex items-center gap-2 px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-solid)] hover:bg-[var(--surface-muted)] transition-colors font-sans text-[13px] font-semibold text-[var(--text-primary)]">
          <Plus className="w-4 h-4" /> Watchlist
        </button>
        <button className="flex items-center gap-2 px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-solid)] hover:bg-[var(--surface-muted)] transition-colors font-sans text-[13px] font-semibold text-[var(--text-primary)]">
          <Activity className="w-4 h-4" /> Compare
        </button>
        <button className="flex items-center gap-2 px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-solid)] hover:bg-[var(--surface-muted)] transition-colors font-sans text-[13px] font-semibold text-[var(--text-primary)]">
          <FileText className="w-4 h-4" /> Research
        </button>
        <button className="flex items-center gap-2 px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-solid)] hover:bg-[var(--surface-muted)] transition-colors font-sans text-[13px] font-semibold text-[var(--text-primary)] ml-auto">
          <Download className="w-4 h-4" /> Export
        </button>
      </div>

      {/* KEY FACTS (Strip) */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 py-4 border-y border-[var(--border)]">
        <FactItem label="Market Cap" value={s.marketCap || "-"} />
        <FactItem label="P/E Ratio" value={s.peRatio || "-"} />
        <FactItem label="EPS" value={s.eps ? `$${s.eps}` : "-"} />
        <FactItem label="Div Yield" value={s.dividendYield ? `${(s.dividendYield * 100).toFixed(2)}%` : "-"} />
        <FactItem label="Volume" value={s.volume || "-"} />
        <FactItem label="Sector" value={s.sector || "-"} truncate />
        <FactItem label="Industry" value={s.industry || "-"} truncate />
      </div>

      {/* MAIN CHART + ORDER FORM */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 w-full flex flex-col border border-[var(--border)] bg-[var(--surface-solid)] rounded-md shadow-sm overflow-hidden p-4">
          <div className="flex justify-end mb-4">
            <div className="flex gap-1 bg-[var(--surface-muted)] p-1 rounded-md overflow-x-auto hide-scroll">
              {timeframes.map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1 rounded text-[12px] font-mono font-bold transition-all shrink-0 ${
                    timeframe === tf
                      ? "bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-sm"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
          <div className="w-full h-[450px] relative">
            {isHistoryLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-[var(--surface-solid)]/50 z-10">
                <div className="animate-pulse flex items-center text-[var(--text-secondary)]">Loading chart...</div>
              </div>
            )}
            <PriceChart data={chartData} color={chartColor} />
          </div>
        </div>

        <div className="lg:col-span-1">
          <StockOrderForm
            symbol={s.symbol || symbol}
            currentPrice={currentPrice}
            logo={logoUrl}
            name={s.name || s.instrument_name || s.symbol || symbol}
            marketState="OPEN"
          />
        </div>
      </div>

      {/* FINANCIAL METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {/* Trading Information */}
        <MetricPanel title="Trading Information">
           <MetricRow label="Open" value={s.open} prefix="$" />
           <MetricRow label="Previous Close" value={s.previousClose} prefix="$" />
           <MetricRow label="Day Range" value={s.dayRange || '-'} />
           <MetricRow label="52 Week Range" value={s['52WeekRange'] || '-'} />
           <MetricRow label="Avg Volume" value={s.avgVolume} />
        
        </MetricPanel>

        {/* Valuation */}
        <MetricPanel title="Valuation">
           <MetricRow label="Enterprise Value" value={s.enterpriseValue} />
           <MetricRow label="Forward P/E" value={s.forwardPE} />
           <MetricRow label="Trailing P/E" value={s.trailingPE} />
           <MetricRow label="PEG Ratio" value={s.pegRatio} />
           <MetricRow label="Price to Sales" value={s.priceToSales} />
           <MetricRow label="Price to Book" value={s.priceToBook} />
           <MetricRow label="EV to EBITDA" value={s.evToEBITDA} />
        </MetricPanel>

        {/* Financial Strength */}
        <MetricPanel title="Financial Strength">
           <MetricRow label="Revenue" value={s.revenue} />
           <MetricRow label="Net Income" value={s.netIncome} />
           <MetricRow label="Profit Margin" value={typeof s.profitMargin === 'number' ? `${s.profitMargin.toFixed(2)}%` : s.profitMargin} />
           <MetricRow label="Return on Equity" value={typeof s.returnOnEquity === 'number' ? `${(s.returnOnEquity * 100).toFixed(2)}%` : s.returnOnEquity} />
           <MetricRow label="Analyst Rating" value={s.analystRating} />
           <MetricRow label="Target Price" value={s.targetPrice} prefix="$" />
           <MetricRow label="Earnings Date" value={s.earningsDate ? new Date(s.earningsDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : s.earningsDate} />
        </MetricPanel>
      </div>

      {/* TECHNICAL ANALYSIS */}
      <TechnicalPanel bars={technicalHistory as any} />

      {/* RESEARCH INTELLIGENCE */}
      <ResearchIntelligenceSection
        symbol={s.symbol || symbol} 
        companyName={s.name || s.instrument_name} 
        currentPrice={currentPrice} 
        data={researchData} 
        isLoading={isResearchLoading}
      />

      {/* AGENT TRACE: live classic /ask graph and multi-agent research desk */}
      <AgentTracePanel symbol={s.symbol || symbol} />

    </div>
  );
}

// Subcomponents
function FactItem({ label, value, truncate = false }: { label: string; value: any; truncate?: boolean }) {
  const displayVal = (value === undefined || value === null || value === "") ? "-" : value.toString();
  return (
    <div className="flex flex-col gap-1 border-r border-[var(--border)] last:border-0 pr-4">
      <span className="font-mono text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">{label}</span>
      <span className={cn("font-sans text-[14px] font-semibold text-[var(--text-primary)]", truncate && "truncate")} title={displayVal}>
        {displayVal}
      </span>
    </div>
  );
}

function MetricPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-[var(--border)] bg-[var(--surface-solid)] rounded-md p-5 shadow-sm">
      <h3 className="font-sans text-[14px] font-bold text-[var(--text-primary)] mb-4 border-b border-[var(--border)] pb-2">{title}</h3>
      <div className="flex flex-col">
        {children}
      </div>
    </div>
  );
}

function MetricRow({ label, value, prefix = "" }: { label: string; value: any; prefix?: string }) {
  let display = (value === undefined || value === null || value === "") ? "-" : `${prefix}${value}`;
  
  // Try to format large numbers compactly if numeric
  if (typeof value === 'number' && value > 1000000) {
      display = `${prefix}${new Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 2 }).format(value)}`;
  }

  return (
    <div className="flex justify-between items-center py-2 border-b border-[var(--border)] border-dashed last:border-0 font-mono text-[12px]">
      <span className="text-[var(--text-secondary)]">{label}</span>
      <span className="font-bold text-[var(--text-primary)]">{display}</span>
    </div>
  );
}

function normalizeForecastResponse(data: any) {
  if (!data || !data.success) return null;
  
  const m = data.market_context?.AVAILABLE || {};
  const t = data.technical_context || {};
  const synth = data.models?.llmSynthesis || {};
  const f = synth.forecast || {};
  const meta = data.forecast_metadata || {};
  
  const extractDay = (dayObj: any, dayIndex: number) => {
     if (!dayObj || !dayObj.date) return null;
     return {
       dayIndex,
       date: dayObj.date,
       direction: dayObj.direction,
       bull: (dayObj.probabilities?.bull_case || 0) * 100,
       neutral: (dayObj.probabilities?.neutral_case || 0) * 100,
       bear: (dayObj.probabilities?.bear_case || 0) * 100,
       expected_price: dayObj.expected_price,
       expected_return_percent: (dayObj.expected_return_percent || 0) * 100,
       confidence: (dayObj.confidence || 0) * 100,
       key_drivers: dayObj.key_drivers || [],
       risk_flags: dayObj.risk_flags || [],
       scenarios: dayObj.scenarios || {}
     };
  };

  const forecastDays = [
    extractDay(f.day_1, 1),
    extractDay(f.day_2, 2),
    extractDay(f.day_3, 3)
  ].filter(Boolean);

  return {
    symbol: data.symbol,
    currentPrice: t.currentPrice || m.previousClose,
    volume: m.volume,
    volatility: t.volatility,
    returns30d: null, 
    technicals: t,
    market: m,
    asOf: synth.asOf || meta.reference_date,
    generatedAt: meta.forecast_generated_at,
    referencePrice: meta.reference_price,
    forecastDays,
    pipelineStatus: data.pipelineStatus || {}
  };
}

function ResearchIntelligenceSection({ symbol, companyName, currentPrice, data, isLoading }: any) {
  const [showJson, setShowJson] = React.useState(false);

  if (isLoading) {
    return (
      <div className="mt-12 space-y-6 animate-pulse">
        <div className="bg-[var(--surface-solid)] border border-[var(--border)] rounded-md p-6 shadow-sm">
          <div className="h-8 w-64 bg-[var(--surface-muted)] rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
             <div className="h-32 bg-[var(--surface-muted)] rounded"></div>
             <div className="h-32 bg-[var(--surface-muted)] rounded"></div>
          </div>
          <div className="h-64 bg-[var(--surface-muted)] rounded"></div>
        </div>
      </div>
    );
  }

  if (data?.success === false || data?.status === "forecast_unavailable") {
    return (
      <div className="mt-12 space-y-6">
        <div className="bg-[var(--surface-solid)] border border-[var(--border)] rounded-md p-6 shadow-sm flex flex-col items-center justify-center text-center">
          <h2 className="font-sans text-xl font-bold text-[var(--text-primary)] flex items-center gap-2 tracking-tight uppercase mb-2">
            <Brain className="w-5 h-5 text-[var(--warning)]" />
            FORECAST UNAVAILABLE
          </h2>
          <p className="text-[var(--text-secondary)] text-sm mb-4">
            No validated forecast is currently available for {symbol}.
          </p>
          <div className="font-mono text-[10px] text-[var(--text-secondary)] uppercase">
            Data availability requires completion of server-side inference pipeline.
          </div>
        </div>
      </div>
    );
  }

  const norm = normalizeForecastResponse(data);
  if (!norm) return null;

  const day1 = norm.forecastDays[0];
  const day3 = norm.forecastDays[norm.forecastDays.length - 1];
  
  // Format dates
  const formatAsOf = norm.asOf ? new Date(norm.asOf).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "-";
  const formatGenerated = norm.generatedAt ? new Date(norm.generatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "-";

  // Aggregate Risk Flags
  const allRiskFlags = Array.from(new Set(norm.forecastDays.flatMap((d: any) => d.risk_flags)));

  return (
    <div className="mt-12 space-y-6">
      {allRiskFlags.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-md p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-amber-500 font-bold text-sm uppercase tracking-wider mb-1">Risk Alert</h4>
            <ul className="list-disc list-inside text-[13px] text-amber-500/90">
              {allRiskFlags.map((flag: any, i) => <li key={i}>{flag}</li>)}
            </ul>
          </div>
        </div>
      )}

      <div className="bg-[var(--surface-solid)] border border-[var(--border)] rounded-md p-6 shadow-sm">
        {/* KPI Row */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-[var(--border)] pb-6 mb-6">
           <div>
             <h2 className="font-sans text-xl font-bold text-[var(--text-primary)] flex items-center gap-2 tracking-tight uppercase">
               <Brain className="w-5 h-5 text-[var(--info)]" />
               RESEARCH INTELLIGENCE
             </h2>
             <div className="font-mono text-[12px] text-[var(--text-secondary)] mt-1 tracking-wider uppercase">
               {symbol} · {companyName}
             </div>
           </div>
           
           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-x-6 gap-y-4 w-full lg:w-auto flex-grow justify-end">
             <FactItem label="Current Price" value={norm.currentPrice ? `$${norm.currentPrice.toFixed(2)}` : "-"} />
             <FactItem label="Expected Day 3" value={day3?.expected_price ? `$${day3.expected_price.toFixed(2)}` : "-"} />
             <FactItem label="Expected Return" value={day3?.expected_return_percent ? `${day3.expected_return_percent > 0 ? '+' : ''}${day3.expected_return_percent.toFixed(2)}%` : "-"} />
             <FactItem label="Direction" value={day3?.direction || "-"} />
             <FactItem label="Confidence" value={day3?.confidence ? `${day3.confidence.toFixed(0)}%` : "-"} />
             <div>
                <span className="block font-mono text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-1">Generated</span>
                <span className="block font-sans text-[12px] font-semibold text-[var(--text-primary)] leading-tight">{formatGenerated}</span>
                <span className="block font-mono text-[9px] text-[var(--text-secondary)] leading-tight">As-of: {formatAsOf}</span>
             </div>
           </div>
        </div>

        {/* Probability Summary */}
        {day1 && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-[var(--surface-muted)] border border-[var(--border)] rounded-md p-4 text-center">
               <div className="font-mono text-[11px] font-bold text-[var(--positive)] uppercase tracking-widest mb-1">Bull</div>
               <div className="font-sans text-2xl font-bold text-[var(--text-primary)]">{day1.bull.toFixed(0)}%</div>
            </div>
            <div className="bg-[var(--surface-muted)] border border-[var(--border)] rounded-md p-4 text-center">
               <div className="font-mono text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-1">Neutral</div>
               <div className="font-sans text-2xl font-bold text-[var(--text-primary)]">{day1.neutral.toFixed(0)}%</div>
            </div>
            <div className="bg-[var(--surface-muted)] border border-[var(--border)] rounded-md p-4 text-center">
               <div className="font-mono text-[11px] font-bold text-[var(--negative)] uppercase tracking-widest mb-1">Bear</div>
               <div className="font-sans text-2xl font-bold text-[var(--text-primary)]">{day1.bear.toFixed(0)}%</div>
            </div>
          </div>
        )}

        {/* Main Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
           <div className="h-[350px]">
              <ForecastChart forecastData={norm.forecastDays} />
           </div>
           <div className="h-[350px]">
              <PricePathChart forecastData={norm.forecastDays} referencePrice={norm.referencePrice} />
           </div>
        </div>

        {/* Scenario Matrix */}
        {day1 && (
        <div className="mb-6">
          <h3 className="font-mono text-[11px] font-bold text-[var(--text-secondary)] mb-4 uppercase tracking-widest">
            Scenario Matrix (Day 1)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ScenarioCard title="Bull Case" target={day1.scenarios?.bull?.target} drivers={day1.scenarios?.bull?.drivers} colorClass="border-[var(--positive)]" titleClass="text-[var(--positive)]" />
            <ScenarioCard title="Base Case" target={day1.scenarios?.base?.target} drivers={day1.scenarios?.base?.drivers} colorClass="border-[var(--info)]" titleClass="text-[var(--text-primary)]" />
            <ScenarioCard title="Bear Case" target={day1.scenarios?.bear?.target} drivers={day1.scenarios?.bear?.drivers} colorClass="border-[var(--negative)]" titleClass="text-[var(--negative)]" />
          </div>
        </div>
        )}

        {/* Technical & Market State */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[var(--border)] pt-6 mb-6">
          <div>
             <h3 className="font-mono text-[11px] font-bold text-[var(--text-secondary)] mb-3 uppercase tracking-widest">Market State</h3>
             <div className="grid grid-cols-2 gap-4">
               <FactItem label="Volume" value={norm.volume ? new Intl.NumberFormat('en-US').format(norm.volume) : "-"} />
               <FactItem label="Volatility" value={norm.volatility ? `${(norm.volatility * 100).toFixed(2)}%` : "-"} />
             </div>
          </div>
          <div>
             <h3 className="font-mono text-[11px] font-bold text-[var(--text-secondary)] mb-3 uppercase tracking-widest">Technical State</h3>
             <div className="grid grid-cols-2 gap-4">
               {norm.technicals && Object.keys(norm.technicals).length > 0 ? (
                 <>
                   <FactItem label="SMA 20" value={norm.technicals.sma20 ? `$${norm.technicals.sma20}` : "-"} />
                   <FactItem label="SMA 50" value={norm.technicals.sma50 ? `$${norm.technicals.sma50}` : "-"} />
                   <FactItem label="RSI 14" value={norm.technicals.rsi14 ? `${norm.technicals.rsi14}` : "-"} />
                   <FactItem label="MACD Line" value={norm.technicals.macd?.macdLine ? `${norm.technicals.macd.macdLine}` : "-"} />
                 </>
               ) : (
                 <span className="text-[13px] text-[var(--text-secondary)] col-span-2">No technical data available</span>
               )}
             </div>
          </div>
        </div>

        <div className="mt-6 border border-[var(--border)] rounded-md overflow-hidden">
          <button 
            onClick={() => setShowJson(!showJson)}
            className="w-full flex items-center justify-between p-3 bg-[var(--surface-muted)] hover:bg-[var(--surface)] transition text-[12px] font-mono font-bold text-[var(--text-primary)] uppercase tracking-wider"
          >
            <span className="flex items-center gap-2"><Cpu className="w-4 h-4"/> View Model Output</span>
            {showJson ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showJson && (
            <div className="p-4 bg-[var(--bg-primary)] border-t border-[var(--border)] overflow-x-auto max-h-[400px]">
              <pre className="font-mono text-[11px] text-[var(--text-secondary)]">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}

function ScenarioCard({ title, target, drivers, colorClass, titleClass }: any) {
  return (
    <div className={`border-l-4 bg-[var(--surface-muted)] border-t border-r border-b rounded-r-md p-4 shadow-sm ${colorClass} border-t-[var(--border)] border-r-[var(--border)] border-b-[var(--border)]`}>
      <div className="flex justify-between items-center mb-3">
        <h4 className={`font-bold font-mono text-[12px] uppercase ${titleClass}`}>{title}</h4>
        <span className="font-sans font-bold text-[var(--text-primary)]">{target ? `$${target.toFixed(2)}` : "-"}</span>
      </div>
      <div className="space-y-2">
        <div className="text-[10px] font-mono text-[var(--text-secondary)] uppercase tracking-widest">Key Drivers</div>
        {drivers && drivers.length > 0 ? (
          <ul className="list-disc list-inside text-[12px] text-[var(--text-primary)] space-y-1">
            {drivers.map((d: string, i: number) => <li key={i} className="truncate" title={d}>{d}</li>)}
          </ul>
        ) : (
          <div className="text-[12px] text-[var(--text-secondary)] italic">No specific drivers listed.</div>
        )}
      </div>
    </div>
  );
}

