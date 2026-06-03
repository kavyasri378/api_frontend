import { Activity, BarChart3 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  buildTrendChartData,
  getPerformanceIndicator,
  hasHistoricalPerformanceData,
} from '../utils/performance';
import './PerformancePanel.css';

function formatMetric(value) {
  return typeof value === 'number' ? `${value} ms` : '-';
}

export default function PerformancePanel({
  metrics,
  loading,
  error,
  currentResponseTime,
}) {
  const chartData = buildTrendChartData(metrics?.lastFive);
  const hasHistoricalData = hasHistoricalPerformanceData(metrics?.lastFive);
  const currentMetric = typeof currentResponseTime === 'number'
    ? currentResponseTime
    : metrics?.current;
  const performanceIndicator = hasHistoricalData
    ? getPerformanceIndicator(currentMetric, metrics?.average)
    : null;

  return (
    <div className="performance-panel">
      <div className="performance-panel__header">
        <div>
          <div className="performance-panel__eyebrow">
            <Activity size={14} />
            Basic Performance Monitoring
          </div>
          <h3>Performance Metrics</h3>
          <p>Historical timing for this URL from recent executions only. Not load testing.</p>
        </div>

        {performanceIndicator && (
          <span className={`status-pill status-${performanceIndicator.tone}`}>
            {performanceIndicator.label}
          </span>
        )}
      </div>

      {loading && (
        <div className="performance-panel__empty">
          Loading historical performance data...
        </div>
      )}

      {!loading && error && (
        <div className="performance-panel__empty performance-panel__empty--error">
          {error}
        </div>
      )}

      {!loading && !error && !hasHistoricalData && (
        <div className="performance-panel__empty">
          No historical performance data available
        </div>
      )}

      {!loading && !error && hasHistoricalData && (
        <>
          <div className="performance-panel__metrics">
            <div className="performance-panel__metric">
              <span>Current</span>
              <strong>{formatMetric(currentMetric)}</strong>
            </div>
            <div className="performance-panel__metric">
              <span>Average</span>
              <strong>{formatMetric(metrics?.average)}</strong>
            </div>
            <div className="performance-panel__metric">
              <span>Min</span>
              <strong>{formatMetric(metrics?.min)}</strong>
            </div>
            <div className="performance-panel__metric">
              <span>Max</span>
              <strong>{formatMetric(metrics?.max)}</strong>
            </div>
          </div>

          <div className="performance-panel__chart-card">
            <div className="performance-panel__chart-header">
              <span className="performance-panel__chart-title">
                <BarChart3 size={14} />
                Last 5 Execution Performance
              </span>
              <span className="performance-panel__chart-note">
                {chartData.length} execution{chartData.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="performance-panel__chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'var(--muted)', fontSize: 12 }}
                    label={{
                      value: 'Execution #',
                      position: 'insideBottom',
                      offset: -6,
                      fill: 'var(--muted)',
                    }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={42}
                    tick={{ fill: 'var(--muted)', fontSize: 12 }}
                    tickFormatter={(value) => `${value}`}
                    label={{
                      value: 'Response Time (ms)',
                      angle: -90,
                      position: 'insideLeft',
                      fill: 'var(--muted)',
                    }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(14, 165, 233, 0.08)' }}
                    contentStyle={{
                      background: 'var(--panel)',
                      border: '1px solid var(--border)',
                      borderRadius: '10px',
                    }}
                    itemStyle={{ color: 'var(--text)' }}
                    labelStyle={{ color: 'var(--text)' }}
                    formatter={(value) => [`${value} ms`, 'Response Time']}
                    labelFormatter={(value) => `Execution ${value}`}
                  />
                  <Bar
                    dataKey="responseTime"
                    fill="var(--accent)"
                    radius={[10, 10, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
