export function getPerformanceIndicator(current, average) {
  if (typeof current !== 'number' || typeof average !== 'number' || average <= 0) {
    return null;
  }

  if (current <= average) {
    return {
      label: 'Performance Stable',
      tone: 'success',
    };
  }

  if (current < average * 1.2) {
    return {
      label: 'Slightly Slower',
      tone: 'warning',
    };
  }

  return {
    label: 'Performance Degraded',
    tone: 'danger',
  };
}

export function buildTrendChartData(lastFive = []) {
  return lastFive.map((responseTime, index) => ({
    label: `#${index + 1}`,
    responseTime,
  }));
}

export function hasHistoricalPerformanceData(lastFive = []) {
  return Array.isArray(lastFive) && lastFive.length > 1;
}
