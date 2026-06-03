import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Braces,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Copy,
  Database,
  Download,
  FileJson,
  History,
  Link2,
  Loader2,
  Moon,
  Search,
  SendHorizontal,
  Sparkles,
  Sun,
  Trash2,
  FolderOpen,
  Save,
  AlertTriangle
} from 'lucide-react';
import { usePerformanceData } from './hooks/usePerformanceData';

const API_BASE = import.meta.env.VITE_API_URL || 'https://api-backend-0jw0.onrender.com';
const apiFetch = (path, options) => fetch(`${API_BASE}${path}`, options);

const defaultHeaders = '{\n  "Accept": "application/json",\n  "Content-Type": "application/json"\n}';
const methodsWithBody = ['POST', 'PUT', 'PATCH', 'DELETE'];
const PerformancePanel = lazy(() => import('./components/PerformancePanel'));

function stringifyBody(value) {
  if (typeof value === 'string') return value;
  if (value === undefined) return '';
  return JSON.stringify(value, null, 2);
}

function formatBytes(value) {
  if (value === null || value === undefined) return '-';
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTimestamp(value) {
  if (!value) return 'Recently';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getStatusTone(status) {
  if (!status) return 'idle';
  if (status < 300) return 'success';
  if (status < 400) return 'info';
  if (status < 500) return 'warning';
  return 'danger';
}

function App() {
  const [url, setUrl] = useState('');
  const [method, setMethod] = useState('GET');
  const [headers, setHeaders] = useState(defaultHeaders);
  const [body, setBody] = useState('');
  const [authType, setAuthType] = useState('none');
  const [authToken, setAuthToken] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [assertions, setAssertions] = useState(`{}`);
  const [response, setResponse] = useState(null);
  const [assertionResults, setAssertionResults] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [responseTime, setResponseTime] = useState(null);
  const [theme, setTheme] = useState('light');
  const [historySearch, setHistorySearch] = useState('');

  const [activeSidebarTab, setActiveSidebarTab] = useState('collections');

  const [collections, setCollections] = useState([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [selectedColId, setSelectedColId] = useState('');
  const [saveReqName, setSaveReqName] = useState('New Request');
  const [testRun, setTestRun] = useState(null);
  const [runningColId, setRunningColId] = useState(null);
  const [environments, setEnvironments] = useState([]);
  const [activeEnvId, setActiveEnvId] = useState('');
  const [showEnvModal, setShowEnvModal] = useState(false);
  const [editingEnv, setEditingEnv] = useState(null);
  const [loadTestConfig, setLoadTestConfig] = useState({ virtualUsers: 10, duration: 10 });
  const [loadTestResult, setLoadTestResult] = useState(null);
  const [loadTestRunning, setLoadTestRunning] = useState(false);
  const [rampUpConfig, setRampUpConfig] = useState({ maxUsers: 20, stepUsers: 5, stepDuration: 5 });
  const [rampUpResult, setRampUpResult] = useState(null);
  const [rampUpRunning, setRampUpRunning] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [dataTestResult, setDataTestResult] = useState(null);
  const [dataTestRunning, setDataTestRunning] = useState(false);
  const [diffUrlA, setDiffUrlA] = useState('');
  const [diffUrlB, setDiffUrlB] = useState('');
  const [diffResult, setDiffResult] = useState(null);
  const [diffRunning, setDiffRunning] = useState(false);
  const [mocks, setMocks] = useState([]);
  const [showMockModal, setShowMockModal] = useState(false);
  const [editingMock, setEditingMock] = useState(null);
  const [secTestRunning, setSecTestRunning] = useState(false);
  const [secTestResult, setSecTestResult] = useState(null);
  const [preScript, setPreScript] = useState('');


  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const nextTheme = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : prefersDark ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  }, []);

  const fetchData = async () => {
    try {
      const hRes = await apiFetch('/api/history');
      setHistory(await hRes.json());
      const cRes = await apiFetch('/api/collections');
      setCollections(await cRes.json());
      const eRes = await apiFetch('/api/environments');
      setEnvironments(await eRes.json());
      const mRes = await apiFetch('/api/mocks');
      setMocks(await mRes.json());
    } catch {}
  };

  useEffect(() => { fetchData(); }, []);

  const responseBody = useMemo(() => {
    if (!response) return '';
    return stringifyBody(response?.response?.body);
  }, [response]);

  const responseHeaders = useMemo(() => {
    if (!response) return '';
    return JSON.stringify(response?.response?.headers, null, 2);
  }, [response]);

  const responseSize = useMemo(() => {
    if (!response) return null;
    return new TextEncoder().encode(responseBody).length;
  }, [response, responseBody]);

  const bodyEnabled = methodsWithBody.includes(method);
  const performanceUrl = response?.request?.url || response?.url || '';
  const performanceRefreshKey = response?._id || response?.timestamp || response?.responseTime || '';
  const currentResponseTime = response?.responseTime ?? responseTime ?? null;
  const {
    data: performanceMetrics,
    loading: performanceLoading,
    error: performanceError,
  } = usePerformanceData(performanceUrl, performanceRefreshKey);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem('theme', nextTheme);
  };

  const handleFormatJson = (value, setter) => {
    if (!value) return;
    try {
      const parsed = JSON.parse(value);
      setter(JSON.stringify(parsed, null, 2));
      setError(null);
    } catch {
      setError({ error: 'Invalid JSON: Cannot auto-format.' });
    }
  };

  const handleCopyResponse = () => { if (responseBody) navigator.clipboard.writeText(responseBody); };
  const handleExportResponse = () => {
    if (!response) return;
    const resPayload = response.response || {};
    const reqPayload = response.request || {};
    const assts = response.assertions || { total: 0, passed: 0 };
    
    const report = {
      url: reqPayload.url || url,
      method: reqPayload.method || method,
      status: resPayload.status || 0,
      responseTime: response.responseTime || responseTime || 0,
      payloadSize: formatBytes(responseSize),
      assertions: {
        total: assts.total || 0,
        passed: assts.passed || 0,
        failed: (assts.total || 0) - (assts.passed || 0)
      },
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = `test_report_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(dlUrl);
  };

  const handleClearHistory = async () => {
    try {
      await apiFetch('/api/history', { method: 'DELETE' });
      setHistory([]);
    } catch {
      setError({ error: 'Failed to clear history on server.' });
    }
  };

  const filteredHistory = useMemo(() => {
    if (!historySearch.trim()) return history;
    const lowerQ = historySearch.toLowerCase();
    return history.filter((item) => {
      const request = item.request || {};
      const urlMatch = (request.url || '').toLowerCase().includes(lowerQ);
      const methodMatch = (request.method || '').toLowerCase().includes(lowerQ);
      const statusMatch = (item.response?.status?.toString() || '').includes(lowerQ);
      return urlMatch || methodMatch || statusMatch;
    });
  }, [history, historySearch]);

  const handleLoadRequest = (req) => {
    setMethod(req.method || 'GET');
    setUrl(req.url || '');
    setHeaders(JSON.stringify(req.headers ?? {}, null, 2));
    setBody(stringifyBody(req.body));
    setAuthType(req.auth?.type || 'none');
    setAuthToken(req.auth?.token || '');
    setAuthUsername(req.auth?.username || '');
    setAuthPassword(req.auth?.password || '');
    setAssertions(JSON.stringify(req.assertions ?? {}, null, 2));
  };

  const handleLoadHistory = (item) => {
    handleLoadRequest(item.request || {});
    setResponse(item);
    setAssertionResults(item.assertions ?? null);
    setResponseTime(null);
    setError(null);
  };

  const activeEnv = environments.find(e => e._id === activeEnvId);

  const substituteVars = (str) => {
    if (!str || !activeEnv) return str;
    return str.replace(/\{\{(\w+)\}\}/g, (_, key) => {
      const found = activeEnv.variables.find(v => v.key === key);
      return found ? found.value : `{{${key}}}`;
    });
  };

  const handleSaveEnv = async () => {
    if (!editingEnv) return;
    try {
      if (editingEnv._id) {
        const res = await apiFetch(`/api/environments/${editingEnv._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingEnv),
        });
        const updated = await res.json();
        setEnvironments(environments.map(e => e._id === updated._id ? updated : e));
      } else {
        const res = await apiFetch('/api/environments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingEnv),
        });
        const created = await res.json();
        setEnvironments([created, ...environments]);
        setActiveEnvId(created._id);
      }
      setShowEnvModal(false);
      setEditingEnv(null);
    } catch (e) { alert('Failed to save environment: ' + e.message); }
  };

  const handleDeleteEnv = async (id) => {
    await apiFetch(`/api/environments/${id}`, { method: 'DELETE' });
    setEnvironments(environments.filter(e => e._id !== id));
    if (activeEnvId === id) setActiveEnvId('');
  };

  const handleLoadTest = async () => {
    if (!url) return;
    setLoadTestRunning(true);
    setLoadTestResult(null);
    try {
      let parsedHeaders = {};
      try { parsedHeaders = headers ? JSON.parse(headers) : {}; } catch { /* ignore */ }
      const res = await apiFetch('/api/loadtest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: substituteVars(url),
          method,
          headers: parsedHeaders,
          body: substituteVars(body),
          auth: { type: authType, token: substituteVars(authToken), username: substituteVars(authUsername), password: substituteVars(authPassword) },
          virtualUsers: loadTestConfig.virtualUsers,
          duration: loadTestConfig.duration,
        }),
      });
      const data = await res.json();
      setLoadTestResult(data);
    } catch (e) {
      setLoadTestResult({ error: e.message });
    } finally {
      setLoadTestRunning(false);
    }
  };

  const handleSaveMock = async () => {
    if (!editingMock) return;
    try {
      if (editingMock._id) {
        const res = await apiFetch(`/api/mocks/${editingMock._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editingMock) });
        const updated = await res.json();
        setMocks(mocks.map(m => m._id === updated._id ? updated : m));
      } else {
        const res = await apiFetch('/api/mocks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editingMock) });
        const created = await res.json();
        setMocks([created, ...mocks]);
      }
      setShowMockModal(false);
      setEditingMock(null);
    } catch (e) { alert('Failed to save mock: ' + e.message); }
  };

  const handleDeleteMock = async (id) => {
    await apiFetch(`/api/mocks/${id}`, { method: 'DELETE' });
    setMocks(mocks.filter(m => m._id !== id));
  };

  const handleToggleMock = async (mock) => {
    const res = await apiFetch(`/api/mocks/${mock._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...mock, enabled: !mock.enabled }) });
    const updated = await res.json();
    setMocks(mocks.map(m => m._id === updated._id ? updated : m));
  };

  const handleSecurityTest = async () => {
    if (!url) return;
    setSecTestRunning(true);
    setSecTestResult(null);
    try {
      let parsedHeaders = {};
      try { parsedHeaders = headers ? JSON.parse(headers) : {}; } catch { /* ignore */ }
      const res = await apiFetch('/api/securitytest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: substituteVars(url), method, headers: parsedHeaders }),
      });
      setSecTestResult(await res.json());
    } catch (e) { setSecTestResult({ error: e.message }); }
    finally { setSecTestRunning(false); }
  };

  const handleRampUp = async () => {
    if (!url) return;
    setRampUpRunning(true);
    setRampUpResult(null);
    try {
      let parsedHeaders = {};
      try { parsedHeaders = headers ? JSON.parse(headers) : {}; } catch { /* ignore */ }
      const res = await apiFetch('/api/loadtest/rampup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: substituteVars(url), method, headers: parsedHeaders,
          body: substituteVars(body),
          auth: { type: authType, token: substituteVars(authToken), username: substituteVars(authUsername), password: substituteVars(authPassword) },
          ...rampUpConfig,
        }),
      });
      setRampUpResult(await res.json());
    } catch (e) { setRampUpResult({ error: e.message }); }
    finally { setRampUpRunning(false); }
  };

  const handleDataTest = async () => {
    if (!url || !csvFile) return;
    setDataTestRunning(true);
    setDataTestResult(null);
    try {
      let parsedHeaders = {};
      try { parsedHeaders = headers ? JSON.parse(headers) : {}; } catch { /* ignore */ }
      const form = new FormData();
      form.append('csv', csvFile);
      form.append('url', substituteVars(url));
      form.append('method', method);
      form.append('headers', JSON.stringify(parsedHeaders));
      form.append('body', substituteVars(body) || '');
      form.append('assertions', assertions || '{}');
      const res = await apiFetch('/api/datatest', { method: 'POST', body: form });
      setDataTestResult(await res.json());
    } catch (e) { setDataTestResult({ error: e.message }); }
    finally { setDataTestRunning(false); }
  };

  const handleDiff = async () => {
    if (!diffUrlA || !diffUrlB) return;
    setDiffRunning(true);
    setDiffResult(null);
    try {
      let parsedHeaders = {};
      try { parsedHeaders = headers ? JSON.parse(headers) : {}; } catch { /* ignore */ }
      const fetchOne = async (u) => {
        const res = await apiFetch('/api/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: u, method, headers: parsedHeaders, body: substituteVars(body), auth: { type: authType, token: substituteVars(authToken), username: substituteVars(authUsername), password: substituteVars(authPassword) }, assertions: {} }),
        });
        return res.json();
      };
      const [a, b] = await Promise.all([fetchOne(substituteVars(diffUrlA)), fetchOne(substituteVars(diffUrlB))]);
      setDiffResult({ a, b });
    } catch (e) { setDiffResult({ error: e.message }); }
    finally { setDiffRunning(false); }
  };

  const handleExportHTML = () => {
    if (!response) return;
    const resPayload = response.response || {};
    const reqPayload = response.request || {};
    const assts = response.assertions || { total: 0, passed: 0, results: [] };
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>API Test Report</title>
<style>body{font-family:Segoe UI,sans-serif;padding:32px;background:#f5f7fa;color:#111}h1{color:#4f46e5}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{padding:10px 14px;border:1px solid #e5e7eb;text-align:left}th{background:#eef2ff}.pass{color:#22c55e;font-weight:700}.fail{color:#ef4444;font-weight:700}.badge{display:inline-block;padding:3px 10px;border-radius:12px;font-size:0.8rem;font-weight:700}.success{background:#dcfce7;color:#166534}.danger{background:#fee2e2;color:#991b1b}</style>
</head><body>
<h1>API Test Report</h1>
<p>Generated: ${new Date().toLocaleString()}</p>
<h2>Request</h2>
<table><tr><th>URL</th><td>${reqPayload.url||url}</td></tr><tr><th>Method</th><td>${reqPayload.method||method}</td></tr><tr><th>Status</th><td><span class="badge ${resPayload.status<400?'success':'danger'}">${resPayload.status} ${resPayload.statusText||''}</span></td></tr><tr><th>Response Time</th><td>${response.responseTime||responseTime||0} ms</td></tr><tr><th>Payload Size</th><td>${formatBytes(responseSize)}</td></tr></table>
<h2>Assertions <span class="badge ${assts.passed===assts.total?'success':'danger'}">${assts.passed}/${assts.total} passed</span></h2>
<table><tr><th>Name</th><th>Result</th><th>Message</th></tr>${(assts.results||[]).map(r=>`<tr><td>${r.name}</td><td class="${r.success?'pass':'fail'}">${r.success?'PASS':'FAIL'}</td><td>${r.message}</td></tr>`).join('')}</table>
<h2>Response Body</h2><pre style="background:#0f172a;color:#e2e8f0;padding:16px;border-radius:8px;overflow:auto">${responseBody.replace(/</g,'&lt;')}</pre>
</body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `test_report_${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleRunCollection = async (colId) => {
    setRunningColId(colId);
    setTestRun(null);
    try {
      const res = await apiFetch(`/api/collections/${colId}/run`, { method: 'POST' });
      const data = await res.json();
      setTestRun(data);
    } catch (e) {
      setTestRun({ error: e.message });
    } finally {
      setRunningColId(null);
    }
  };

  const handleSaveToCollection = async () => {
    try {
      const reqPayload = {
        url,
        method,
        headers: headers ? JSON.parse(headers) : {},
        body: body ? JSON.parse(body) : undefined,
        auth: { type: authType, token: authToken, username: authUsername, password: authPassword },
        assertions: assertions ? JSON.parse(assertions) : {}
      };

      if (newColName && !selectedColId) {
        const cRes = await apiFetch('/api/collections', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: newColName, requests: [{ name: saveReqName, request: reqPayload }] })
        });
        const col = await cRes.json();
        setCollections([col, ...collections]);
      } else if (selectedColId) {
        const cRes = await apiFetch(`/api/collections/${selectedColId}/requests`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: saveReqName, request: reqPayload })
        });
        const col = await cRes.json();
        setCollections(collections.map(c => c._id === col._id ? col : c));
      }
      setShowSaveModal(false);
      setNewColName('');
      setSaveReqName('New Request');
    } catch (e) {
      alert("Failed to save: " + e.message);
    }
  };

  const handleDeleteCollection = async (id) => {
    if (!window.confirm('Delete this collection? This cannot be undone.')) return;
    try {
      await apiFetch(`/api/collections/${id}`, { method: 'DELETE' });
      setCollections(collections.filter((col) => col._id !== id));
      if (runningColId === id) setRunningColId(null);
    } catch (e) {
      alert('Failed to delete collection: ' + e.message);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    setResponse(null);
    setAssertionResults(null);

    let parsedHeaders = {};
    try {
      parsedHeaders = headers ? JSON.parse(headers) : {};
    } catch {
      setError({ error: 'Headers must be valid JSON.' });
      setLoading(false);
      return;
    }

    // Run pre-request script
    let scriptUrl = substituteVars(url) || 'http://localhost';
    let scriptHeaders = { ...parsedHeaders };
    let scriptBody = substituteVars(body);
    if (preScript.trim()) {
      try {
        const ctx = { url: scriptUrl, headers: scriptHeaders, body: scriptBody };
        // eslint-disable-next-line no-new-func
        new Function('ctx', preScript)(ctx);
        scriptUrl = ctx.url;
        scriptHeaders = ctx.headers;
        scriptBody = ctx.body;
      } catch (e) {
        setError({ error: `Pre-request script error: ${e.message}` });
        setLoading(false);
        return;
      }
    }

    const parsedBodyStr = body;
    const parsedAssertionsStr = assertions;
    let parsedAssertions = {};
    try {
      parsedAssertions = parsedAssertionsStr ? JSON.parse(parsedAssertionsStr) : {};
    } catch {
      setError({ error: 'Assertions must be valid JSON.' });
      setLoading(false);
      return;
    }

    try {
      const requestBody = {
        url: scriptUrl,
        method,
        headers: scriptHeaders,
        body: scriptBody,
        auth: {
          type: authType,
          token: substituteVars(authToken),
          username: substituteVars(authUsername),
          password: substituteVars(authPassword),
        },
        assertions: parsedAssertions,
      };

      const start = performance.now();
      const res = await apiFetch('/api/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      const end = performance.now();
      setResponseTime(Math.round(end - start));

      const payload = await res.json();
      if (!res.ok) {
        setError(payload);
      } else {
        setResponse(payload);
        setAssertionResults(payload.assertions ?? null);
        setHistory((current) => [payload, ...current]);
      }
    } catch (exception) {
      setError({ error: exception.message || 'Network error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="title-row">
            <div className="header-mark">
              <span className="logo-symbol">API</span>
            </div>
            <h1>API Test Studio</h1>
          </div>
        </div>

        <div className="sidebar-tabs">
          <button
            className={`sidebar-tab ${activeSidebarTab === 'collections' ? 'active' : ''}`}
            onClick={() => setActiveSidebarTab('collections')}
          >
            Collections
          </button>
          <button
            className={`sidebar-tab ${activeSidebarTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveSidebarTab('history')}
          >
            History
          </button>
          <button
            className={`sidebar-tab ${activeSidebarTab === 'environments' ? 'active' : ''}`}
            onClick={() => setActiveSidebarTab('environments')}
          >
            Env
          </button>
        </div>

        <div className="sidebar-content">
          {activeSidebarTab === 'collections' && (
            <div className="history-list">
              {collections.length === 0 && <div className="empty-state">No collections found.</div>}
              {collections.map((col) => (
                <div key={col._id} style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <h4 style={{ margin: 0, color: 'var(--text)' }}>{col.name}</h4>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <button
                        type="button"
                        disabled={runningColId === col._id}
                        onClick={() => handleRunCollection(col._id)}
                        style={{ background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '6px', padding: '4px 10px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', opacity: runningColId === col._id ? 0.7 : 1 }}
                      >
                        {runningColId === col._id ? <Loader2 size={12} className="spin" /> : <ChevronRight size={12} />}
                        {runningColId === col._id ? 'Running...' : 'Run All'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCollection(col._id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger-text)', fontSize: '0.78rem', fontWeight: 600 }}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                  {col.requests?.map((reqItem, idx) => (
                    <button key={idx} type="button" className="history-item" onClick={() => handleLoadRequest(reqItem.request)}>
                      <div className="history-main">
                        <span className={`method-pill method-${(reqItem.request?.method || 'GET').toLowerCase()}`}>
                          {reqItem.request?.method}
                        </span>
                        <span className="history-url">{reqItem.name}</span>
                      </div>
                    </button>
                  ))}
                  {(!col.requests || col.requests.length === 0) && <p style={{fontSize: '12px', color: 'var(--text-muted)'}}>Empty collection</p>}
                </div>
              ))}
            </div>
          )}

          {activeSidebarTab === 'history' && (
            <div className="history-list">
              <div style={{ position: 'relative', width: '100%', marginBottom: '12px' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
                <input
                  type="text"
                  placeholder="Search history..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  style={{ width: '100%', padding: '6px 12px 6px 30px', margin: 0, borderRadius: '6px' }}
                />
              </div>
              {history.length === 0 && <div className="empty-state">No recent requests.</div>}
              {history.length > 0 && filteredHistory.length === 0 && <div className="empty-state">No matches found.</div>}
              {filteredHistory.map((item, index) => {
                const req = item.request || {};
                const res = item.response || {};
                return (
                  <button
                    key={`${item._id || item.timestamp || 'entry'}-${index}`}
                    type="button"
                    className="history-item"
                    onClick={() => handleLoadHistory(item)}
                  >
                    <div className="history-main">
                      <span className={`method-pill method-${(req.method || 'GET').toLowerCase()}`}>{req.method}</span>
                      <span className="history-url">{req.url}</span>
                    </div>
                    <div className="history-side">
                      <span className={`status-pill small status-${getStatusTone(res.status)}`}>{res.status}</span>
                      <span className="history-time">{formatTimestamp(item.timestamp)}</span>
                    </div>
                  </button>
                );
              })}
              {history.length > 0 && (
                <button type="button" onClick={handleClearHistory} style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: '6px', padding: '6px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: 'var(--danger-text)', cursor: 'pointer', marginTop: '12px', width: '100%' }}>
                  <Trash2 size={14} /> Clear History
                </button>
              )}
            </div>
          )}

          {activeSidebarTab === 'environments' && (
            <div>
              <div style={{ marginBottom: '12px' }}>
                <span className="inline-label" style={{ marginBottom: '8px', display: 'block' }}>Active Environment</span>
                <select value={activeEnvId} onChange={e => setActiveEnvId(e.target.value)} style={{ marginTop: 0 }}>
                  <option value="">-- No Environment --</option>
                  {environments.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
                </select>
              </div>
              <button
                type="button"
                onClick={() => { setEditingEnv({ name: '', variables: [{ key: '', value: '' }] }); setShowEnvModal(true); }}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px dashed var(--border)', background: 'transparent', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', marginBottom: '12px' }}
              >
                + New Environment
              </button>
              {environments.map(env => (
                <div key={env._id} style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: '8px', marginBottom: '8px', background: activeEnvId === env._id ? 'var(--panel)' : 'transparent' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{env.name}</span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button type="button" onClick={() => { setEditingEnv({ ...env, variables: env.variables?.length ? env.variables : [{ key: '', value: '' }] }); setShowEnvModal(true); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontSize: '0.78rem', fontWeight: 600 }}>Edit</button>
                      <button type="button" onClick={() => handleDeleteEnv(env._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger-text)', fontSize: '0.78rem', fontWeight: 600 }}>Delete</button>
                    </div>
                  </div>
                  <div style={{ marginTop: '6px', fontSize: '0.78rem', color: 'var(--muted)' }}>{env.variables?.length || 0} variable{env.variables?.length !== 1 ? 's' : ''}</div>
                </div>
              ))}
              {environments.length === 0 && <div className="empty-state">No environments yet.</div>}
            </div>
          )}

        </div>
      </aside>

      {/* MAIN WORKSPACE AREA */}
      <main className="main-area">
        <header className="main-header">
          <button type="button" className="theme-toggle" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </header>

        <div className="workspace">
          <section className="panel">
            <div className="section-header">
              <div className="section-heading">
                <div className="section-icon"><SendHorizontal size={18} /></div>
                <div>
                  <h2>Define Request</h2>
                  <p>Send requests to any endpoint and inspect the response.</p>
                </div>
              </div>
              <button type="button" onClick={() => setShowSaveModal(true)} style={{ background: 'transparent', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                <Save size={14} /> Save Request
              </button>
            </div>

            <form className="request-form" onSubmit={handleSubmit}>
              <div className="request-top-row">
                <select className="method-field-dropdown" value={method} onChange={(event) => setMethod(event.target.value)}>
                  <option>GET</option>
                  <option>POST</option>
                  <option>PUT</option>
                  <option>PATCH</option>
                  <option>DELETE</option>
                </select>

                <div className="url-field-wrap">
                  <input
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                    placeholder="https://api.example.com/resource/123"
                    required
                  />
                </div>

                <button type="submit" className="primary-button" disabled={loading}>
                  {loading ? <Loader2 size={16} className="spin" /> : <SendHorizontal size={16} />}
                  {loading ? 'Sending...' : 'Send'}
                </button>
              </div>

              <div className="auth-grid">
                <div className="field">
                  <span className="inline-label">Authentication</span>
                  <select value={authType} onChange={(event) => setAuthType(event.target.value)}>
                    <option value="none">None</option>
                    <option value="basic">Basic</option>
                    <option value="bearer">Bearer</option>
                    <option value="custom">Custom Authorization</option>
                  </select>
                </div>

                {authType === 'basic' && (
                  <div className="auth-pair-grid" style={{display: 'flex', gap: '12px'}}>
                    <div style={{flex: 1}}>
                      <span className="inline-label">Username</span>
                      <input value={authUsername} onChange={(event) => setAuthUsername(event.target.value)} />
                    </div>
                    <div style={{flex: 1}}>
                      <span className="inline-label">Password</span>
                      <input type="password" value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} />
                    </div>
                  </div>
                )}
                {authType === 'bearer' && (
                  <div className="field">
                    <span className="inline-label">Bearer Token</span>
                    <input value={authToken} onChange={(event) => setAuthToken(event.target.value)} placeholder="eyJ..." />
                  </div>
                )}
                {authType === 'custom' && (
                  <div className="field">
                    <span className="inline-label">Authorization Header</span>
                    <input value={authToken} onChange={(event) => setAuthToken(event.target.value)} placeholder="Custom auth header value" />
                  </div>
                )}
              </div>

              {error && (
                 <div className="error-box">
                    <h3 style={{ margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '6px' }}><AlertTriangle size={16}/> Request Failed</h3>
                    <div style={{fontSize: '0.9rem'}}>
                      {typeof error === 'object' ? (
                         <>
                            {error.details?.code && <p style={{ margin: '0 0 8px 0'}}><strong>Error Code:</strong> <span style={{fontFamily: 'monospace', background:'var(--panel)', padding: '2px 4px', borderRadius: '4px'}}>{error.details.code}</span></p>}
                            <p style={{ margin: 0 }}><strong>Message:</strong> {error.error}</p>
                         </>
                      ) : (
                         <p style={{ margin: 0 }}>{error}</p>
                      )}
                    </div>
                 </div>
              )}

              <div className="editor-grid">
                <label className="editor-card">
                  <div className="field-header">
                    <span className="inline-label"><FileJson size={14} /> Headers</span>
                    <button type="button" onClick={() => handleFormatJson(headers, setHeaders)} style={{background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', display: 'flex'}}>
                      <Sparkles size={14} />
                    </button>
                  </div>
                  <textarea value={headers} onChange={(event) => setHeaders(event.target.value)} rows="6" />
                </label>

                <label className="editor-card">
                  <div className="field-header">
                    <span className="inline-label"><Braces size={14} /> Body</span>
                    {bodyEnabled && (
                      <button type="button" onClick={() => handleFormatJson(body, setBody)} style={{background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', display: 'flex'}}>
                        <Sparkles size={14} />
                      </button>
                    )}
                  </div>
                  <textarea value={body} onChange={(event) => setBody(event.target.value)} rows="6" disabled={!bodyEnabled} placeholder={bodyEnabled ? '{ "name": "value" }' : 'Body is disabled for this method'} />
                </label>
              </div>

              <div className="editor-card" style={{border: 'none', padding: 0, background: 'transparent'}}>
                <div className="field-header">
                  <span className="inline-label"><CheckCircle2 size={14} /> Assertions (JSON)</span>
                  <button type="button" onClick={() => handleFormatJson(assertions, setAssertions)} style={{background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', display: 'flex'}}>
                    <Sparkles size={14} />
                  </button>
                </div>
                <textarea value={assertions} onChange={(event) => setAssertions(event.target.value)} rows="4" placeholder={`{ "status": 200 }`} />
              </div>

              <div className="editor-card" style={{border: 'none', padding: 0, background: 'transparent', marginTop: '8px'}}>
                <div className="field-header">
                  <span className="inline-label"><Sparkles size={14} /> Pre-request Script (JS)</span>
                </div>
                <textarea value={preScript} onChange={e => setPreScript(e.target.value)} rows="4" placeholder={`// Modify ctx.url, ctx.headers, ctx.body before the request\n// Example:\n// ctx.headers['X-Timestamp'] = Date.now().toString();\n// ctx.url = ctx.url + '?t=' + Date.now();`} style={{ fontFamily: 'Consolas, monospace', fontSize: '0.85rem' }} />
              </div>

            </form>
          </section>

          {/* MOCK SERVER */}
          <section className="panel">
            <div className="section-header">
              <div className="section-heading">
                <div className="section-icon"><Database size={18} /></div>
                <div><h2>Mock Server</h2><p>Define fake endpoints at <code>/mock/your-path</code> that return custom responses.</p></div>
              </div>
              <button type="button" onClick={() => { setEditingMock({ method: 'GET', path: '/users', statusCode: 200, responseBody: '{"message": "ok"}', responseHeaders: { 'Content-Type': 'application/json' }, enabled: true }); setShowMockModal(true); }} style={{ background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                + Add Mock
              </button>
            </div>
            {mocks.length === 0 && <div className="empty-state">No mock routes defined. Add one to get started.</div>}
            {mocks.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {mocks.map(mock => (
                  <div key={mock._id} style={{ display: 'grid', gridTemplateColumns: '60px 1fr auto auto auto auto', alignItems: 'center', gap: '12px', padding: '12px 16px', border: '1px solid var(--border)', borderRadius: '8px', background: mock.enabled ? 'var(--panel-alt)' : 'var(--bg)', opacity: mock.enabled ? 1 : 0.6 }}>
                    <span className={`method-pill method-${mock.method.toLowerCase()}`}>{mock.method}</span>
                    <span style={{ fontFamily: 'Consolas, monospace', fontSize: '0.85rem' }}><code style={{ background: 'var(--panel-strong)', padding: '2px 6px', borderRadius: '4px' }}>/mock{mock.path}</code></span>
                    <span className={`status-pill status-${getStatusTone(mock.statusCode)}`}>{mock.statusCode}</span>
                    <button type="button" onClick={() => handleToggleMock(mock)} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '6px', padding: '3px 10px', cursor: 'pointer', fontSize: '0.78rem', color: mock.enabled ? 'var(--success-text)' : 'var(--muted)', fontWeight: 600 }}>{mock.enabled ? 'ON' : 'OFF'}</button>
                    <button type="button" onClick={() => { setEditingMock({ ...mock }); setShowMockModal(true); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontSize: '0.78rem', fontWeight: 600 }}>Edit</button>
                    <button type="button" onClick={() => handleDeleteMock(mock._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger-text)', fontSize: '0.78rem', fontWeight: 600 }}>Delete</button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SECURITY TESTING */}
          <section className="panel">
            <div className="section-header">
              <div className="section-heading">
                <div className="section-icon"><AlertTriangle size={18} /></div>
                <div><h2>Security Testing</h2><p>Run basic SQL injection, XSS, and auth bypass probes against the URL above.</p></div>
              </div>
              <button type="button" onClick={handleSecurityTest} disabled={secTestRunning || !url} className="primary-button">
                {secTestRunning ? <Loader2 size={16} className="spin" /> : <AlertTriangle size={16} />}
                {secTestRunning ? 'Scanning...' : 'Run Security Scan'}
              </button>
            </div>
            {secTestResult && !secTestResult.error && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '16px' }}>
                  {[
                    { label: 'Total Tests', value: secTestResult.totalTests },
                    { label: 'Suspicious', value: secTestResult.suspicious, danger: secTestResult.suspicious > 0 },
                    { label: 'Safe', value: secTestResult.safe, success: true },
                  ].map((m, i) => (
                    <div key={i} style={{ background: 'var(--panel-strong)', border: '1px solid var(--border)', borderRadius: '8px', padding: '14px 16px' }}>
                      <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '6px' }}>{m.label}</span>
                      <strong style={{ fontSize: '1.3rem', color: m.danger ? 'var(--danger-text)' : m.success ? 'var(--success-text)' : 'var(--text)' }}>{m.value}</strong>
                    </div>
                  ))}
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                    <thead><tr style={{ background: 'var(--panel-strong)' }}>
                      {['Category', 'Payload', 'Status', 'Time', 'Result'].map(h => <th key={h} style={{ padding: '8px 12px', border: '1px solid var(--border)', textAlign: 'left', fontWeight: 600 }}>{h}</th>)}
                    </tr></thead>
                    <tbody>{secTestResult.results?.map((r, i) => (
                      <tr key={i} style={{ background: r.suspicious ? 'rgba(239,68,68,0.06)' : i % 2 === 0 ? 'var(--panel-alt)' : 'transparent' }}>
                        <td style={{ padding: '8px 12px', border: '1px solid var(--border)', fontWeight: 600 }}>{r.category}</td>
                        <td style={{ padding: '8px 12px', border: '1px solid var(--border)', fontFamily: 'Consolas, monospace', fontSize: '0.78rem' }}>{r.payload}</td>
                        <td style={{ padding: '8px 12px', border: '1px solid var(--border)' }}>{r.status ? <span className={`status-pill status-${getStatusTone(r.status)}`}>{r.status}</span> : '-'}</td>
                        <td style={{ padding: '8px 12px', border: '1px solid var(--border)' }}>{r.responseTime != null ? `${r.responseTime} ms` : '-'}</td>
                        <td style={{ padding: '8px 12px', border: '1px solid var(--border)', color: r.suspicious ? 'var(--danger-text)' : 'var(--success-text)', fontWeight: 600 }}>{r.note}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              </>
            )}
            {secTestResult?.error && <div className="error-box"><strong>Security scan failed:</strong> {secTestResult.error}</div>}
          </section>

          <section className="panel">
            <div className="section-header">
              <div className="section-heading">
                <div className="section-icon"><Activity size={18} /></div>
                <div>
                  <h2>Load Test</h2>
                  <p>Simulate concurrent users hitting the URL above and measure performance under load.</p>
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '16px', alignItems: 'flex-end', marginBottom: '16px' }}>
              <div className="field">
                <span className="inline-label">Virtual Users (max 50)</span>
                <input type="number" min={1} max={50} value={loadTestConfig.virtualUsers} onChange={e => setLoadTestConfig(c => ({ ...c, virtualUsers: Number(e.target.value) }))} style={{ marginTop: '6px' }} />
              </div>
              <div className="field">
                <span className="inline-label">Duration in seconds (max 60)</span>
                <input type="number" min={1} max={60} value={loadTestConfig.duration} onChange={e => setLoadTestConfig(c => ({ ...c, duration: Number(e.target.value) }))} style={{ marginTop: '6px' }} />
              </div>
              <button type="button" onClick={handleLoadTest} disabled={loadTestRunning || !url} className="primary-button" style={{ marginBottom: '1px' }}>
                {loadTestRunning ? <Loader2 size={16} className="spin" /> : <SendHorizontal size={16} />}
                {loadTestRunning ? `Running ${loadTestConfig.duration}s...` : 'Run Load Test'}
              </button>
            </div>

            {loadTestResult && !loadTestResult.error && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px' }}>
                  {[
                    { label: 'Total Requests', value: loadTestResult.totalRequests },
                    { label: 'Throughput (req/s)', value: loadTestResult.throughput },
                    { label: 'Error Rate', value: `${loadTestResult.errorRate}%`, danger: loadTestResult.errorRate > 0 },
                    { label: 'Avg Response', value: `${loadTestResult.avg} ms` },
                    { label: 'Min', value: `${loadTestResult.min} ms` },
                    { label: 'Max', value: `${loadTestResult.max} ms` },
                    { label: 'P95', value: `${loadTestResult.p95} ms` },
                    { label: 'P99', value: `${loadTestResult.p99} ms` },
                  ].map((m, i) => (
                    <div key={i} style={{ background: 'var(--panel-strong)', border: '1px solid var(--border)', borderRadius: '8px', padding: '14px 16px' }}>
                      <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '6px' }}>{m.label}</span>
                      <strong style={{ fontSize: '1.3rem', color: m.danger ? 'var(--danger-text)' : 'var(--text)' }}>{m.value}</strong>
                    </div>
                  ))}
                </div>
                <div style={{ background: 'var(--panel-alt)', border: '1px solid var(--border)', borderRadius: '8px', padding: '16px' }}>
                  <span className="inline-label" style={{ display: 'block', marginBottom: '12px' }}>Response Time Distribution</span>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '80px' }}>
                    {loadTestResult.buckets?.map((b, i) => {
                      const maxCount = Math.max(...loadTestResult.buckets.map(x => x.count));
                      const heightPct = maxCount > 0 ? (b.count / maxCount) * 100 : 0;
                      return (
                        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                          <span style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>{b.count}</span>
                          <div style={{ width: '100%', height: `${heightPct}%`, minHeight: b.count > 0 ? '4px' : '0', background: 'var(--accent)', borderRadius: '3px 3px 0 0' }} />
                          <span style={{ fontSize: '0.6rem', color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>{b.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
            {loadTestResult?.error && (
              <div className="error-box"><strong>Load test failed:</strong> {loadTestResult.error}</div>
            )}
          </section>

          {/* RAMP-UP LOAD TEST */}
          <section className="panel">
            <div className="section-header">
              <div className="section-heading">
                <div className="section-icon"><Activity size={18} /></div>
                <div><h2>Ramp-Up Load Test</h2><p>Gradually increase virtual users and observe how response time degrades.</p></div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '16px', alignItems: 'flex-end', marginBottom: '16px' }}>
              <div className="field"><span className="inline-label">Max Users (max 50)</span><input type="number" min={1} max={50} value={rampUpConfig.maxUsers} onChange={e => setRampUpConfig(c => ({ ...c, maxUsers: Number(e.target.value) }))} style={{ marginTop: '6px' }} /></div>
              <div className="field"><span className="inline-label">Step Users</span><input type="number" min={1} max={10} value={rampUpConfig.stepUsers} onChange={e => setRampUpConfig(c => ({ ...c, stepUsers: Number(e.target.value) }))} style={{ marginTop: '6px' }} /></div>
              <div className="field"><span className="inline-label">Step Duration (s, max 30)</span><input type="number" min={1} max={30} value={rampUpConfig.stepDuration} onChange={e => setRampUpConfig(c => ({ ...c, stepDuration: Number(e.target.value) }))} style={{ marginTop: '6px' }} /></div>
              <button type="button" onClick={handleRampUp} disabled={rampUpRunning || !url} className="primary-button" style={{ marginBottom: '1px' }}>
                {rampUpRunning ? <Loader2 size={16} className="spin" /> : <Activity size={16} />}
                {rampUpRunning ? 'Running...' : 'Run Ramp-Up'}
              </button>
            </div>
            {rampUpResult && !rampUpResult.error && (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead><tr style={{ background: 'var(--panel-strong)' }}>{['Users','Requests','Avg (ms)','Min (ms)','Max (ms)','Error Rate'].map(h => <th key={h} style={{ padding: '10px 14px', border: '1px solid var(--border)', textAlign: 'left', fontWeight: 600 }}>{h}</th>)}</tr></thead>
                  <tbody>{rampUpResult.steps?.map((s, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? 'var(--panel-alt)' : 'transparent' }}>
                      <td style={{ padding: '10px 14px', border: '1px solid var(--border)' }}>{s.users}</td>
                      <td style={{ padding: '10px 14px', border: '1px solid var(--border)' }}>{s.totalRequests}</td>
                      <td style={{ padding: '10px 14px', border: '1px solid var(--border)' }}>{s.avg}</td>
                      <td style={{ padding: '10px 14px', border: '1px solid var(--border)' }}>{s.min}</td>
                      <td style={{ padding: '10px 14px', border: '1px solid var(--border)' }}>{s.max}</td>
                      <td style={{ padding: '10px 14px', border: '1px solid var(--border)', color: s.errorRate > 0 ? 'var(--danger-text)' : 'var(--success-text)', fontWeight: 600 }}>{s.errorRate}%</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
            {rampUpResult?.error && <div className="error-box"><strong>Ramp-up failed:</strong> {rampUpResult.error}</div>}
          </section>

          {/* DATA-DRIVEN TESTING */}
          <section className="panel">
            <div className="section-header">
              <div className="section-heading">
                <div className="section-icon"><FileJson size={18} /></div>
                <div><h2>Data-Driven Testing</h2><p>Upload a CSV file to run the same request with different data rows. Use <code>{'{{columnName}}'}</code> in URL or body.</p></div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '16px', alignItems: 'flex-end', marginBottom: '16px' }}>
              <div className="field">
                <span className="inline-label">CSV File</span>
                <input type="file" accept=".csv" onChange={e => setCsvFile(e.target.files[0])} style={{ marginTop: '6px' }} />
              </div>
              <button type="button" onClick={handleDataTest} disabled={dataTestRunning || !url || !csvFile} className="primary-button" style={{ marginBottom: '1px' }}>
                {dataTestRunning ? <Loader2 size={16} className="spin" /> : <SendHorizontal size={16} />}
                {dataTestRunning ? 'Running...' : 'Run Data Test'}
              </button>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--muted)', margin: '0 0 12px 0' }}>Example CSV: first row = column headers, each row = one test run. Use <code style={{ background: 'var(--panel-alt)', padding: '1px 4px', borderRadius: '3px' }}>{'{{username}}'}</code> in your URL or body to substitute values.</p>
            {dataTestResult && !dataTestResult.error && (
              <div style={{ overflowX: 'auto' }}>
                <div style={{ marginBottom: '12px', display: 'flex', gap: '12px' }}>
                  <span className="status-pill status-success">{dataTestResult.results?.filter(r => !r.error && (r.total === 0 || r.passed === r.total)).length} passed</span>
                  <span className="status-pill status-danger">{dataTestResult.results?.filter(r => r.error || (r.total > 0 && r.passed < r.total)).length} failed</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--muted)', alignSelf: 'center' }}>{dataTestResult.totalRows} rows total</span>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                  <thead><tr style={{ background: 'var(--panel-strong)' }}>
                    {dataTestResult.results?.[0] && Object.keys(dataTestResult.results[0].row).map(k => <th key={k} style={{ padding: '8px 12px', border: '1px solid var(--border)', textAlign: 'left' }}>{k}</th>)}
                    <th style={{ padding: '8px 12px', border: '1px solid var(--border)' }}>Status</th>
                    <th style={{ padding: '8px 12px', border: '1px solid var(--border)' }}>Time</th>
                    <th style={{ padding: '8px 12px', border: '1px solid var(--border)' }}>Assertions</th>
                  </tr></thead>
                  <tbody>{dataTestResult.results?.map((r, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? 'var(--panel-alt)' : 'transparent' }}>
                      {Object.values(r.row).map((v, j) => <td key={j} style={{ padding: '8px 12px', border: '1px solid var(--border)', fontFamily: 'Consolas, monospace' }}>{v}</td>)}
                      <td style={{ padding: '8px 12px', border: '1px solid var(--border)' }}>{r.error ? <span style={{ color: 'var(--danger-text)' }}>Error</span> : <span className={`status-pill status-${getStatusTone(r.status)}`}>{r.status}</span>}</td>
                      <td style={{ padding: '8px 12px', border: '1px solid var(--border)' }}>{r.responseTime != null ? `${r.responseTime} ms` : '-'}</td>
                      <td style={{ padding: '8px 12px', border: '1px solid var(--border)', color: r.total > 0 && r.passed < r.total ? 'var(--danger-text)' : 'var(--success-text)', fontWeight: 600 }}>{r.total > 0 ? `${r.passed}/${r.total}` : 'n/a'}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
            {dataTestResult?.error && <div className="error-box"><strong>Data test failed:</strong> {dataTestResult.error}</div>}
          </section>

          {/* RESPONSE DIFF */}
          <section className="panel">
            <div className="section-header">
              <div className="section-heading">
                <div className="section-icon"><Copy size={18} /></div>
                <div><h2>Response Diff</h2><p>Compare responses from two different URLs side by side (e.g. staging vs production).</p></div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '16px', alignItems: 'flex-end', marginBottom: '16px' }}>
              <div className="field"><span className="inline-label">URL A</span><input value={diffUrlA} onChange={e => setDiffUrlA(e.target.value)} placeholder="https://staging.api.com/endpoint" style={{ marginTop: '6px' }} /></div>
              <div className="field"><span className="inline-label">URL B</span><input value={diffUrlB} onChange={e => setDiffUrlB(e.target.value)} placeholder="https://api.com/endpoint" style={{ marginTop: '6px' }} /></div>
              <button type="button" onClick={handleDiff} disabled={diffRunning || !diffUrlA || !diffUrlB} className="primary-button" style={{ marginBottom: '1px' }}>
                {diffRunning ? <Loader2 size={16} className="spin" /> : <Copy size={16} />}
                {diffRunning ? 'Comparing...' : 'Compare'}
              </button>
            </div>
            {diffResult && !diffResult.error && (
              <div className="editor-grid">
                {[{ label: 'URL A', data: diffResult.a }, { label: 'URL B', data: diffResult.b }].map(({ label, data }) => (
                  <div key={label} className="response-card">
                    <div className="card-header">
                      <span className="inline-label">{label}: {data?.request?.url}</span>
                      <span className={`status-pill status-${getStatusTone(data?.response?.status)}`}>{data?.response?.status}</span>
                    </div>
                    <div style={{ padding: '10px 14px', background: 'var(--panel-strong)', borderBottom: '1px solid var(--border)', display: 'flex', gap: '16px', fontSize: '0.82rem', color: 'var(--muted)' }}>
                      <span>{data?.responseTime} ms</span>
                      <span>{formatBytes(new TextEncoder().encode(typeof data?.response?.body === 'string' ? data.response.body : JSON.stringify(data?.response?.body || '')).length)}</span>
                    </div>
                    <pre style={{ maxHeight: '300px' }}>{typeof data?.response?.body === 'string' ? data.response.body : JSON.stringify(data?.response?.body, null, 2)}</pre>
                  </div>
                ))}
              </div>
            )}
            {diffResult?.error && <div className="error-box"><strong>Diff failed:</strong> {diffResult.error}</div>}
          </section>

          {testRun && !testRun.error && (
          <section className="panel">
            <div className="section-header">
              <div className="section-heading">
                <div className="section-icon"><CheckCircle2 size={18} /></div>
                <div>
                  <h2>Test Run: {testRun.collectionName}</h2>
                  <p>{new Date(testRun.timestamp).toLocaleString()}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{testRun.totalTime} ms total</span>
                <span className={`status-pill ${testRun.passedRequests === testRun.totalRequests ? 'status-success' : 'status-danger'}`}>
                  {testRun.passedRequests}/{testRun.totalRequests} passed
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {testRun.results?.map((r, i) => {
                const allPassed = !r.error && (r.total === 0 || r.passed === r.total);
                return (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '20px 60px 1fr auto auto auto', alignItems: 'center', gap: '12px', padding: '12px 16px', border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--panel-alt)' }}>
                    <span style={{ color: r.error || !allPassed ? 'var(--danger-text)' : 'var(--success-text)', fontWeight: 700, fontSize: '1rem' }}>
                      {r.error || !allPassed ? '✕' : '✓'}
                    </span>
                    {r.method ? <span className={`method-pill method-${r.method.toLowerCase()}`}>{r.method}</span> : <span />}
                    <span style={{ fontFamily: 'Consolas, monospace', fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.name || r.url}
                    </span>
                    {r.error
                      ? <span style={{ fontSize: '0.8rem', color: 'var(--danger-text)' }}>{r.error}</span>
                      : <span className={`status-pill status-${getStatusTone(r.status)}`}>{r.status}</span>}
                    {!r.error && <span style={{ fontSize: '0.82rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{r.responseTime} ms</span>}
                    {!r.error && r.total > 0
                      ? <span style={{ fontSize: '0.78rem', padding: '3px 8px', borderRadius: '4px', fontWeight: 600, background: allPassed ? 'var(--success-bg)' : 'var(--danger-bg)', color: allPassed ? 'var(--success-text)' : 'var(--danger-text)', whiteSpace: 'nowrap' }}>{r.passed}/{r.total} assertions</span>
                      : !r.error && <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>no assertions</span>}
                  </div>
                );
              })}
            </div>
          </section>
          )}

          {response && (
          <section className="panel">
            <div className="section-header">
              <div className="section-heading">
                <div className="section-icon"><Database size={18} /></div>
                <div>
                  <h2>Response Inspector</h2>
                  <p>Read the latest results explicitly.</p>
                </div>
              </div>
              <span className={`status-pill status-${getStatusTone(response?.response?.status)}`}>
                {response?.response ? `${response.response.status} ${response.response.statusText || ''}` : 'Received'}
              </span>
            </div>

            <Suspense
              fallback={(
                <div style={{ padding: '14px 16px', background: 'var(--panel-alt)', color: 'var(--muted)', borderRadius: '10px', border: '1px solid var(--border)', marginBottom: '16px' }}>
                  Loading Basic Performance Monitoring...
                </div>
              )}
            >
              <PerformancePanel
                metrics={performanceMetrics}
                loading={performanceLoading}
                error={performanceError}
                currentResponseTime={currentResponseTime}
              />
            </Suspense>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', background: 'var(--panel-strong)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border)', marginBottom: '16px' }}>
               <div>
                  <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '6px' }}>Status Code</span>
                  <strong style={{ fontSize: '1.4rem', color: `var(--${getStatusTone(response?.response?.status)}-text)` }}>{response?.response ? response.response.status : '-'}</strong>
               </div>
               <div>
                  <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '6px' }}>Response Time</span>
                  <strong style={{ fontSize: '1.4rem', color: 'var(--text)' }}>{response?.responseTime || responseTime ? `${response?.responseTime || responseTime} ms` : '-'}</strong>
               </div>
               <div>
                  <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '6px' }}>Payload Size</span>
                  <strong style={{ fontSize: '1.4rem', color: 'var(--text)' }}>{formatBytes(responseSize)}</strong>
               </div>
               <div>
                  <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '6px' }}>Assertions</span>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '1.4rem' }}>{response?.assertions?.total || 0}</strong>
                    <span style={{ fontSize: '0.75rem', padding: '3px 6px', background: 'var(--success-bg)', color: 'var(--success-text)', borderRadius: '4px', fontWeight: 600 }}>{response?.assertions?.passed || 0} Pass</span>
                    <span style={{ fontSize: '0.75rem', padding: '3px 6px', background: 'var(--danger-bg)', color: 'var(--danger-text)', borderRadius: '4px', fontWeight: 600 }}>{(response?.assertions?.total || 0) - (response?.assertions?.passed || 0)} Fail</span>
                  </div>
               </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginBottom: '16px' }}>
               <button type="button" onClick={handleExportHTML} style={{ padding: '10px 18px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                 <Download size={16}/> Export HTML Report
               </button>
               <button type="button" onClick={handleExportResponse} style={{ padding: '10px 18px', background: 'transparent', color: 'var(--primary)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                 <Download size={16}/> Download JSON Report
               </button>
            </div>

            <div className="editor-grid" style={{ gridTemplateColumns: '1.2fr 0.8fr' }}>
              <div className="response-card">
                <div className="card-header">
                  <span className="inline-label"><Braces size={14} /> Response Body</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" onClick={handleCopyResponse} style={{background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', display: 'flex'}}>
                      <Copy size={14} />
                    </button>
                  </div>
                </div>
                <pre>{responseBody}</pre>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px'}}>
                <div className="response-card" style={{ marginBottom: 0 }}>
                  <div className="card-header">
                    <span className="inline-label"><FileJson size={14} /> Headers</span>
                  </div>
                  <pre style={{ minHeight: '100px' }}>{responseHeaders}</pre>
                </div>

                <div className="response-card" style={{ marginBottom: 0 }}>
                  <div className="card-header">
                    <span className="inline-label"><CheckCircle2 size={14} /> Assertions</span>
                  </div>
                  {assertionResults ? (
                    <div style={{ padding: '16px', background: 'var(--panel-alt)', fontSize: '0.85rem' }}>
                      <strong style={{display: 'block', marginBottom: '8px'}}>{`${assertionResults.passed}/${assertionResults.total} passed`}</strong>
                      <div style={{display: 'flex', flexDirection: 'column', gap: '6px'}}>
                        {assertionResults.results?.map((item, index) => (
                          <div key={index} style={{ color: item.success ? 'var(--success-text)' : 'var(--danger-text)' }}>
                            <span style={{fontWeight: 600}}>{item.name}</span>: {item.message}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <pre style={{minHeight: '40px', color: 'var(--muted)'}}>No assertions run.</pre>
                  )}
                </div>
              </div>
            </div>
          </section>
          )}
        </div>
      </main>

      {/* MODALS */}
      {showSaveModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000}}>
          <div style={{ background: 'var(--panel)', padding: '24px', borderRadius: '12px', width: '400px', maxWidth: '90%', border: '1px solid var(--border)' }}>
            <h2 style={{marginTop: 0}}>Save Request</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <div className="field">
                <span className="inline-label">Request Info Name</span>
                <input value={saveReqName} onChange={e => setSaveReqName(e.target.value)} />
              </div>
              
              <div className="field">
                <span className="inline-label">Save to Collection</span>
                <select value={selectedColId} onChange={e => { setSelectedColId(e.target.value); setNewColName(''); }}>
                  <option value="">-- Create New Collection --</option>
                  {collections.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              
              {!selectedColId && (
                <div className="field">
                  <span className="inline-label">New Collection Name</span>
                  <input value={newColName} onChange={e => setNewColName(e.target.value)} placeholder="e.g. My API Project" />
                </div>
              )}
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
              <button type="button" onClick={() => setShowSaveModal(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)', cursor: 'pointer' }}>Cancel</button>
              <button type="button" onClick={handleSaveToCollection} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: 'var(--primary)', color: 'white', cursor: 'pointer', fontWeight: 600 }}>Save</button>
            </div>
          </div>
        </div>
      )}
      {showEnvModal && editingEnv && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--panel)', padding: '24px', borderRadius: '12px', width: '500px', maxWidth: '90%', border: '1px solid var(--border)', maxHeight: '80vh', overflowY: 'auto' }}>
            <h2 style={{ marginTop: 0 }}>{editingEnv._id ? 'Edit' : 'New'} Environment</h2>
            <div className="field" style={{ marginBottom: '16px' }}>
              <span className="inline-label">Environment Name</span>
              <input value={editingEnv.name} onChange={e => setEditingEnv({ ...editingEnv, name: e.target.value })} placeholder="e.g. Production" />
            </div>
            <span className="inline-label" style={{ display: 'block', marginBottom: '8px' }}>Variables</span>
            {editingEnv.variables.map((v, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '8px', marginBottom: '8px' }}>
                <input value={v.key} onChange={e => { const vars = [...editingEnv.variables]; vars[i] = { ...vars[i], key: e.target.value }; setEditingEnv({ ...editingEnv, variables: vars }); }} placeholder="Variable name" style={{ margin: 0 }} />
                <input value={v.value} onChange={e => { const vars = [...editingEnv.variables]; vars[i] = { ...vars[i], value: e.target.value }; setEditingEnv({ ...editingEnv, variables: vars }); }} placeholder="Value" style={{ margin: 0 }} />
                <button type="button" onClick={() => setEditingEnv({ ...editingEnv, variables: editingEnv.variables.filter((_, idx) => idx !== i) })} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', color: 'var(--danger-text)', padding: '0 10px' }}>✕</button>
              </div>
            ))}
            <button type="button" onClick={() => setEditingEnv({ ...editingEnv, variables: [...editingEnv.variables, { key: '', value: '' }] })} style={{ background: 'none', border: '1px dashed var(--border)', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, marginTop: '4px' }}>+ Add Variable</button>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
              <button type="button" onClick={() => { setShowEnvModal(false); setEditingEnv(null); }} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)', cursor: 'pointer' }}>Cancel</button>
              <button type="button" onClick={handleSaveEnv} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: 'var(--primary)', color: 'white', cursor: 'pointer', fontWeight: 600 }}>Save</button>
            </div>
          </div>
        </div>
      )}
      {showMockModal && editingMock && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--panel)', padding: '24px', borderRadius: '12px', width: '520px', maxWidth: '90%', border: '1px solid var(--border)', maxHeight: '85vh', overflowY: 'auto' }}>
            <h2 style={{ marginTop: 0 }}>{editingMock._id ? 'Edit' : 'New'} Mock Route</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '12px', marginBottom: '12px' }}>
              <div className="field">
                <span className="inline-label">Method</span>
                <select value={editingMock.method} onChange={e => setEditingMock({ ...editingMock, method: e.target.value })} style={{ marginTop: '6px' }}>
                  {['GET','POST','PUT','PATCH','DELETE'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="field">
                <span className="inline-label">Path (e.g. /users)</span>
                <input value={editingMock.path} onChange={e => setEditingMock({ ...editingMock, path: e.target.value })} placeholder="/users" style={{ marginTop: '6px' }} />
              </div>
            </div>
            <div className="field" style={{ marginBottom: '12px' }}>
              <span className="inline-label">Status Code</span>
              <input type="number" value={editingMock.statusCode} onChange={e => setEditingMock({ ...editingMock, statusCode: Number(e.target.value) })} style={{ marginTop: '6px' }} />
            </div>
            <div className="field" style={{ marginBottom: '12px' }}>
              <span className="inline-label">Response Body (JSON)</span>
              <textarea value={editingMock.responseBody} onChange={e => setEditingMock({ ...editingMock, responseBody: e.target.value })} rows="6" style={{ marginTop: '6px', fontFamily: 'Consolas, monospace', fontSize: '0.85rem' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
              <button type="button" onClick={() => { setShowMockModal(false); setEditingMock(null); }} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)', cursor: 'pointer' }}>Cancel</button>
              <button type="button" onClick={handleSaveMock} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: 'var(--primary)', color: 'white', cursor: 'pointer', fontWeight: 600 }}>Save Mock</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
