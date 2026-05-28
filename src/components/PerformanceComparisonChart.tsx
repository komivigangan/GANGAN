import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import { ShieldCheck, TrendingUp, Sparkles, Award } from 'lucide-react';

interface PerformanceComparisonProps {
  studentAverage: number;
  classAverage: number;
  bestScore: number;
  classLevel: string;
}

export default function PerformanceComparisonChart({
  studentAverage,
  classAverage,
  bestScore,
  classLevel
}: PerformanceComparisonProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    label: string;
    value: number;
    emoji: string;
    desc: string;
    color: string;
    visible: boolean;
  } | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    // Define dimensions & margins
    const margin = { top: 40, right: 30, bottom: 40, left: 40 };
    const width = 450;
    const height = 260;
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const data = [
      { label: "Moi", value: studentAverage, color: "url(#grade-moi)", emoji: "👤", desc: "Votre niveau d'assimilation moyen actuel" },
      { label: "Moyenne Classe", value: classAverage, color: "url(#grade-classe)", emoji: "👥", desc: "Performance moyenne collective de la classe" },
      { label: "Note Max", value: bestScore, color: "url(#grade-max)", emoji: "🏆", desc: "Le meilleur score enregistré des évaluations" }
    ];

    // Select and clear svg
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Add Gradients inside defs for realistic professional styling
    const defs = svg.append("defs");

    // Grade Moi Gradient (Indigo to Deep Blue)
    const gradeMoi = defs.append("linearGradient")
      .attr("id", "grade-moi")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");
    gradeMoi.append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "#3b82f6");
    gradeMoi.append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "#1e3a8a");

    // Grade Classe Gradient (Slate)
    const gradeClasse = defs.append("linearGradient")
      .attr("id", "grade-classe")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");
    gradeClasse.append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "#94a3b8");
    gradeClasse.append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "#475569");

    // Grade Max Gradient (Gold Amber)
    const gradeMax = defs.append("linearGradient")
      .attr("id", "grade-max")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");
    gradeMax.append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "#fbbf24");
    gradeMax.append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "#b45309");

    // Create container group
    const g = svg.append("g")
      .attr("transform", `translate(${margin.left}, ${margin.top})`);

    // X scale
    const xScale = d3.scaleBand()
      .domain(data.map(d => d.label))
      .range([0, chartWidth])
      .padding(0.45);

    // Y scale (Grade system in Togo is standard 0 to 20/20)
    const yScale = d3.scaleLinear()
      .domain([0, 20])
      .range([chartHeight, 0]);

    // Draw background grid lines (every 5 points)
    const yGridValues = [5, 10, 15, 20];
    g.append("g")
      .attr("class", "grid")
      .call(d3.axisLeft(yScale)
        .tickValues(yGridValues)
        .tickSize(-chartWidth)
        .tickFormat(() => "")
      )
      .selectAll("line")
      .attr("stroke", "#f1f5f9")
      .attr("stroke-dasharray", "1 2")
      .attr("stroke-opacity", 0.9);

    g.selectAll(".grid .domain").remove();

    // Draw passing grade line at 10/20 (Academic threshold in Togo)
    g.append("line")
      .attr("x1", 0)
      .attr("x2", chartWidth)
      .attr("y1", yScale(10))
      .attr("y2", yScale(10))
      .attr("stroke", "#ef4444")
      .attr("stroke-width", 1.2)
      .attr("stroke-dasharray", "3 3")
      .attr("opacity", 0.85);

    g.append("text")
      .attr("x", chartWidth)
      .attr("y", yScale(10) - 5)
      .attr("text-anchor", "end")
      .attr("fill", "#ef4444")
      .attr("font-size", "9px")
      .attr("font-weight", "650")
      .attr("font-family", "monospace")
      .text("MOYENNE D'ADMISSIBILITÉ (10/20)");

    // Draw bars with rounded tops
    const bars = g.selectAll(".performance-bar")
      .data(data)
      .enter()
      .append("rect")
      .attr("class", "performance-bar")
      .attr("x", d => xScale(d.label) || 0)
      .attr("y", chartHeight) // Initial state for entrance animation
      .attr("width", xScale.bandwidth())
      .attr("height", 0) // Initial state for entrance animation
      .attr("rx", 6) // Smooth rounded corners
      .attr("ry", 6)
      .attr("fill", d => d.color)
      .style("cursor", "pointer")
      .style("transition", "fill 0.2s ease, opacity 0.2s ease")
      .attr("opacity", 0);

    // Beautiful smooth staggering entry transitions
    bars.transition()
      .delay((_d, i) => i * 150)
      .duration(1000)
      .ease(d3.easeCubicOut)
      .attr("y", d => yScale(d.value))
      .attr("height", d => chartHeight - yScale(d.value))
      .attr("opacity", 1);

    // Interactive Hover and Tooltip trigger
    bars
      .on("mouseover", function (event, d) {
        // Dim other bars, keep hovered full highlight
        bars.attr("opacity", 0.35);
        d3.select(this).attr("opacity", 1);

        // Get mouse coordinates relative to outer relative card
        if (containerRef.current) {
          const pointerCoords = d3.pointer(event, containerRef.current);
          setTooltip({
            x: pointerCoords[0],
            y: pointerCoords[1] - 10,
            label: d.label,
            value: d.value,
            emoji: d.emoji,
            desc: d.desc,
            color: d.label === "Moi" ? "#1e3a8a" : d.label === "Moyenne Classe" ? "#475569" : "#d97706",
            visible: true
          });
        }
      })
      .on("mousemove", function (event, d) {
        if (containerRef.current) {
          const pointerCoords = d3.pointer(event, containerRef.current);
          setTooltip(prev => prev ? {
            ...prev,
            x: pointerCoords[0],
            y: pointerCoords[1] - 10
          } : null);
        }
      })
      .on("mouseout", function () {
        // Reset styles and close tooltip
        bars.attr("opacity", 1);
        setTooltip(null);
      });

    // Draw data labels over columns
    const labels = g.selectAll(".value-label")
      .data(data)
      .enter()
      .append("text")
      .attr("class", "value-label")
      .attr("x", d => (xScale(d.label) || 0) + xScale.bandwidth() / 2)
      .attr("y", chartHeight)
      .attr("text-anchor", "middle")
      .attr("fill", "#1e293b")
      .attr("font-size", "11px")
      .attr("font-family", "monospace")
      .attr("font-weight", "bold")
      .attr("opacity", 0)
      .text(d => `${d.value.toFixed(1)}/20`);

    // Entrance labels animation coordinated with staggered bars loading
    labels.transition()
      .delay((_d, i) => i * 150 + 400)
      .duration(800)
      .ease(d3.easeCubicOut)
      .attr("y", d => yScale(d.value) - 8)
      .attr("opacity", 1);

    // Axis draw
    g.append("g")
      .attr("transform", `translate(0, ${chartHeight})`)
      .call(d3.axisBottom(xScale))
      .selectAll("text")
      .attr("fill", "#64748b")
      .attr("font-size", "10px")
      .attr("font-weight", "bold")
      .attr("class", "font-display");

    // Remove domain axis stroke
    g.selectAll(".domain").remove();
    g.selectAll(".tick line").remove();

  }, [studentAverage, classAverage, bestScore, classLevel]);

  // Compute textual pedagogical evaluations
  const isAboveClassAvg = studentAverage >= classAverage;
  const difference = Math.abs(studentAverage - classAverage);
  const percentBetter = classAverage > 0 ? ((studentAverage - classAverage) / classAverage) * 100 : 0;

  return (
    <div className="bg-slate-50/70 p-5 rounded-3xl border border-slate-200 mt-2 space-y-4 animate-fade-in animate-duration-300">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left Side: Analytical Text & Diagnostic */}
        <div className="md:col-span-5 space-y-3.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50/50 border border-blue-100 rounded-full text-[10px] text-[#1e3a8a] font-mono font-bold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5 text-blue-600 animate-pulse" />
            Analyse Détaillée - Niveau {classLevel}
          </div>

          <h4 className="text-base font-black text-slate-900 leading-tight font-display">
            {isAboveClassAvg 
              ? "Excellence Académique Confirmée !" 
              : "Cap vers vos objectifs d'études !"}
          </h4>

          <p className="text-xs text-slate-600 leading-relaxed font-normal">
            Votre moyenne générale aux devoirs de l&apos;établissement s&apos;élève à <b className="text-slate-900">{studentAverage.toFixed(2)}/20</b>, 
            tandis que la moyenne de votre classe en <span className="font-bold underline">{classLevel}</span> est estimée à <b className="text-[#1e3a8a]">{classAverage.toFixed(2)}/20</b>.
          </p>

          <div className="p-3.5 bg-white rounded-2xl border border-slate-150 space-y-2">
            <div className="flex items-start gap-2 text-xs">
              <TrendingUp className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${isAboveClassAvg ? 'text-emerald-500' : 'text-amber-500'}`} />
              <div>
                <p className="font-bold text-slate-800">
                  {isAboveClassAvg 
                    ? `En avance de +${difference.toFixed(2)} pts` 
                    : `Écart de ${difference.toFixed(2)} pts à combler`}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-normal font-normal">
                  {isAboveClassAvg 
                    ? `Vous performez de ${percentBetter.toFixed(0)}% au-dessus de la moyenne habituelle des élèves.`
                    : "Révisez les fiches de synthèse et complétez les fiches d'exercices d'entraînement pour remonter."}
                </p>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1 bg-white/45 p-2 rounded-xl border border-slate-100">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            Vérifié par l&apos;Inspection académique du Togo.
          </div>
        </div>

        {/* Right Side: Rendered D3 Chart Card */}
        <div 
          ref={containerRef}
          className="md:col-span-7 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex justify-center items-center relative overflow-hidden"
        >
          <div className="w-full max-w-[450px]">
            <svg 
              ref={svgRef}
              viewBox="0 0 450 260"
              className="w-full h-auto overflow-visible select-none"
            />
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mt-1 px-4 border-t pt-2">
              <span>Niveau: {classLevel}</span>
              <span className="flex items-center gap-1 text-yellow-600 font-bold">
                <Award className="h-3 w-3" /> Record: {bestScore.toFixed(1)}/20
              </span>
            </div>
          </div>

          {/* HTML dynamic hover Tooltip component */}
          {tooltip && tooltip.visible && (
            <div
              style={{
                left: `${tooltip.x}px`,
                top: `${tooltip.y}px`,
                transform: 'translate(-50%, -105%)',
              }}
              className="absolute pointer-events-none z-30 bg-slate-900/95 text-white px-3.5 py-2.5 rounded-2xl shadow-xl flex flex-col gap-1 border border-white/10 text-xs w-52 leading-relaxed font-sans backdrop-blur-xs select-none shadow-indigo-950/20 transition-all duration-75"
            >
              <div className="flex items-center gap-1.5 font-bold">
                <span className="text-sm">{tooltip.emoji}</span>
                <span className="text-slate-200 font-display">{tooltip.label}</span>
              </div>
              <div className="text-base font-black font-mono tracking-tight text-white mt-0.5 flex items-baseline gap-1">
                <span>{tooltip.value.toFixed(2)}</span>
                <span className="text-[10px] text-slate-400">/ 20</span>
              </div>
              <p className="text-[9px] text-slate-350 leading-normal mt-0.5 font-normal italic">
                {tooltip.desc}
              </p>
              {/* Tooltip bottom pointer arrow */}
              <div 
                className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-slate-900 rotate-45 border-r border-b border-white/10"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
