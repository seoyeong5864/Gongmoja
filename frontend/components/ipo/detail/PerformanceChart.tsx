'use client'

import { useEffect, useRef } from 'react'
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

interface PerformanceData {
  year: string
  revenue: number
  operatingProfit: number
}

interface PerformanceChartProps {
  data: PerformanceData[]
  latestYear?: string
}

export function PerformanceChart({ data, latestYear }: PerformanceChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const chartRef = useRef<Chart | null>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    // 기존 차트 정리
    if (chartRef.current) {
      chartRef.current.destroy()
    }

    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return

    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map((d) => d.year),
        datasets: [
          {
            label: '매출액',
            data: data.map((d) => d.revenue),
            backgroundColor: '#BFDBFE', // blue-200
            borderRadius: 4,
            borderSkipped: false,
          },
          {
            label: '영업이익',
            data: data.map((d) => d.operatingProfit),
            backgroundColor: '#3B82F6', // blue-500
            borderRadius: 4,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: false, // 범례는 직접 렌더링
          },
          tooltip: {
            enabled: true,
            backgroundColor: '#1E293B', // slate-800
            titleColor: '#CBD5E1',       // slate-300
            bodyColor: '#F1F5F9',        // slate-100
            titleFont: { size: 12, weight: 'bold' },
            bodyFont: { size: 13 },
            padding: 12,
            cornerRadius: 10,
            displayColors: true,
            boxWidth: 10,
            boxHeight: 10,
            boxPadding: 4,
            callbacks: {
              title(items) {
                return `${items[0].label}년`
              },
              label(item) {
                const value = item.raw as number
                return ` ${item.dataset.label}  ${value}억원`
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: (ctx) => {
                const label = ctx.tick.label as string
                return label === latestYear ? '#1E293B' : '#94A3B8'
              },
              font: (ctx) => {
                const label = ctx.tick.label as string
                return { size: 12, weight: label === latestYear ? 'bold' : 'normal' }
              },
            },
          },
          y: {
            display: false,
            grid: { display: false },
          },
        },
      },
    })

    return () => {
      chartRef.current?.destroy()
    }
  }, [data, latestYear])

  return <canvas ref={canvasRef} />
}
