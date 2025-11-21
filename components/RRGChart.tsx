
import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { RRGSeries, RRGPoint, ChartDimensions } from '../types';
import { SECTOR_MAP, QUADRANT_COLORS } from '../constants';

interface RRGChartProps {
  data: RRGSeries[];
}

const RRGChart: React.FC<RRGChartProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState<ChartDimensions>({
    width: 800,
    height: 600,
    margin: { top: 20, right: 30, bottom: 40, left: 40 }
  });

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { width } = containerRef.current.getBoundingClientRect();
        // Maintain aspect ratio roughly
        setDimensions(prev => ({
          ...prev,
          width: width,
          height: Math.max(500, width * 0.75)
        }));
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!data || data.length === 0 || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous render

    const { width, height, margin } = dimensions;
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Determine scales based on data extent, ensuring 100,100 is visible and roughly centered
    const allPoints = data.flatMap(d => d.data);
    const xExtent = d3.extent(allPoints, d => d.ratio) as [number, number];
    const yExtent = d3.extent(allPoints, d => d.momentum) as [number, number];

    // Add padding to extent
    const padding = 2;
    const xMin = Math.min(96, xExtent[0] - padding);
    const xMax = Math.max(104, xExtent[1] + padding);
    const yMin = Math.min(96, yExtent[0] - padding);
    const yMax = Math.max(104, yExtent[1] + padding);

    const xScale = d3.scaleLinear()
      .domain([xMin, xMax])
      .range([0, innerWidth]);

    const yScale = d3.scaleLinear()
      .domain([yMin, yMax])
      .range([innerHeight, 0]);

    // Draw Quadrant Backgrounds
    const midX = xScale(100);
    const midY = yScale(100);

    // Leading (Top Right) - Green
    g.append("rect")
      .attr("x", midX)
      .attr("y", 0)
      .attr("width", innerWidth - midX)
      .attr("height", midY)
      .attr("fill", QUADRANT_COLORS.LEADING)
      .attr("opacity", 0.05);
    
    // Weakening (Bottom Right) - Yellow
    g.append("rect")
      .attr("x", midX)
      .attr("y", midY)
      .attr("width", innerWidth - midX)
      .attr("height", innerHeight - midY)
      .attr("fill", QUADRANT_COLORS.WEAKENING)
      .attr("opacity", 0.05);

    // Lagging (Bottom Left) - Red
    g.append("rect")
      .attr("x", 0)
      .attr("y", midY)
      .attr("width", midX)
      .attr("height", innerHeight - midY)
      .attr("fill", QUADRANT_COLORS.LAGGING)
      .attr("opacity", 0.05);

    // Improving (Top Left) - Blue
    g.append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", midX)
      .attr("height", midY)
      .attr("fill", QUADRANT_COLORS.IMPROVING)
      .attr("opacity", 0.05);

    // Draw Grid & Axes
    const xAxis = d3.axisBottom(xScale).ticks(10).tickSize(-innerHeight);
    const yAxis = d3.axisLeft(yScale).ticks(10).tickSize(-innerWidth);

    g.append("g")
      .attr("class", "grid-lines opacity-10 text-slate-400")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(xAxis);

    g.append("g")
      .attr("class", "grid-lines opacity-10 text-slate-400")
      .call(yAxis);

    // Axis Labels
    g.append("text")
      .attr("x", innerWidth / 2)
      .attr("y", innerHeight + 35)
      .attr("text-anchor", "middle")
      .attr("fill", "#94a3b8")
      .attr("font-size", "12px")
      .attr("font-weight", "bold")
      .text("JdK RS-Ratio (Trend Strength)");

    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerHeight / 2)
      .attr("y", -25)
      .attr("text-anchor", "middle")
      .attr("fill", "#94a3b8")
      .attr("font-size", "12px")
      .attr("font-weight", "bold")
      .text("JdK RS-Momentum (Rate of Change)");

    // Crosshair (100, 100)
    g.append("line")
      .attr("x1", xScale(100))
      .attr("x2", xScale(100))
      .attr("y1", 0)
      .attr("y2", innerHeight)
      .attr("stroke", "#64748b") 
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "4,4");

    g.append("line")
      .attr("x1", 0)
      .attr("x2", innerWidth)
      .attr("y1", yScale(100))
      .attr("y2", yScale(100))
      .attr("stroke", "#64748b")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "4,4");

    // Labels for Quadrants
    const labelOffset = 20;
    g.append("text").attr("x", innerWidth - labelOffset).attr("y", labelOffset).attr("text-anchor", "end").attr("fill", QUADRANT_COLORS.LEADING).attr("font-weight", "bold").text("LEADING");
    g.append("text").attr("x", innerWidth - labelOffset).attr("y", innerHeight - labelOffset).attr("text-anchor", "end").attr("fill", QUADRANT_COLORS.WEAKENING).attr("font-weight", "bold").text("WEAKENING");
    g.append("text").attr("x", labelOffset).attr("y", innerHeight - labelOffset).attr("text-anchor", "start").attr("fill", QUADRANT_COLORS.LAGGING).attr("font-weight", "bold").text("LAGGING");
    g.append("text").attr("x", labelOffset).attr("y", labelOffset).attr("text-anchor", "start").attr("fill", QUADRANT_COLORS.IMPROVING).attr("font-weight", "bold").text("IMPROVING");

    // Draw Tails
    const lineGenerator = d3.line<RRGPoint>()
      .x(d => xScale(d.ratio))
      .y(d => yScale(d.momentum))
      .curve(d3.curveCatmullRom.alpha(0.5)); // Smooth curve for trails

    data.forEach((series, i) => {
      const color = d3.schemeTableau10[i % 10];
      
      // Draw the trail
      g.append("path")
        .datum(series.data)
        .attr("d", lineGenerator)
        .attr("fill", "none")
        .attr("stroke", color)
        .attr("stroke-width", 2)
        .attr("stroke-opacity", 0.6);

      // Draw history dots (smaller)
      g.selectAll(`.dot-history-${series.ticker}`)
        .data(series.data.slice(0, series.data.length - 1))
        .enter()
        .append("circle")
        .attr("cx", d => xScale(d.ratio))
        .attr("cy", d => yScale(d.momentum))
        .attr("r", 2)
        .attr("fill", color)
        .attr("opacity", 0.4);

      // Draw current head (larger)
      const current = series.data[series.data.length - 1];
      const head = g.append("g")
        .attr("transform", `translate(${xScale(current.ratio)},${yScale(current.momentum)})`)
        .style("cursor", "pointer");

      head.append("circle")
        .attr("r", 6)
        .attr("fill", color)
        .attr("stroke", "#0f172a")
        .attr("stroke-width", 1.5);

      // Ticker Label
      head.append("text")
        .attr("dx", 8)
        .attr("dy", 4)
        .text(series.ticker)
        .attr("fill", "#e2e8f0")
        .attr("font-size", "10px")
        .attr("font-weight", "600")
        .style("text-shadow", "0px 0px 3px rgba(0,0,0,0.8)");
      
      // Tooltip interaction (Simple title implementation for speed, could be custom HTML)
      head.append("title").text(`${series.ticker} (${SECTOR_MAP[series.ticker] || series.ticker})
Ratio: ${current.ratio.toFixed(2)}
Momentum: ${current.momentum.toFixed(2)}`);

    });

  }, [data, dimensions]);

  return (
    <div ref={containerRef} className="w-full h-full bg-slate-900 rounded-xl shadow-2xl border border-slate-800 p-2">
      <svg ref={svgRef} width={dimensions.width} height={dimensions.height} className="overflow-visible" />
    </div>
  );
};

export default RRGChart;
