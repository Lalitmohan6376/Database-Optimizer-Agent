import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/Navbar';
import OptimizerChatTab from './components/OptimizerChatTab';
import DatabaseStudioTab from './components/DatabaseStudioTab';
import PerformanceMLTab from './components/PerformanceMLTab';
import { LoaderRing, AlertCircleIcon, CloseIcon } from './components/Icons';
import { apiFetch, apiJson, getApiDownloadUrl } from './api';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected interface error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', backgroundColor: '#F8FAFC' }}>
          <div className="studio-card" style={{ maxWidth: '460px', width: '100%', padding: '28px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#FEF2F2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertCircleIcon size={22} />
            </div>
            <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>Something went wrong</h2>
            <p style={{ fontSize: '13px', color: '#64748B', lineHeight: 1.5 }}>{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const [activeTab, setActiveTab] = useState('chat');
  const [dbInfo, setDbInfo] = useState({ tables: [], suggested_questions: [] });
  const [initialQuestion, setInitialQuestion] = useState(null);
  const [uploadState, setUploadState] = useState({ active: false, fileName: '', stage: '' });
  const [globalError, setGlobalError] = useState(null);
  const fileInputRef = useRef(null);

  const [chatMessages, setChatMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem('optimizer_chat_messages');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('optimizer_chat_messages', JSON.stringify(chatMessages));
    } catch {
      // Ignore storage quota errors
    }
  }, [chatMessages]);

  const fetchTables = useCallback(async () => {
    try {
      const data = await apiJson('/tables-info', { timeoutMs: 25000, retries: 0 });
      if (data.connected && Array.isArray(data.tables) && data.tables.length > 0) {
        setDbInfo({
          tables: data.tables.map((t) => t.name),
          suggested_questions: data.tables.map((t) => `How can I optimize the '${t.name}' table?`),
        });
      }
    } catch {
      // Initial cold check silently skipped until user interacts
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    if (isMounted) {
      fetchTables();
    }
    return () => {
      isMounted = false;
    };
  }, [fetchTables]);

  const handleUploadFile = async (file) => {
    if (!file) return;
    setGlobalError(null);
    setUploadState({
      active: true,
      fileName: file.name,
      stage: 'Uploading database and parsing SQLite schema...'
    });

    const formData = new FormData();
    formData.append('file', file);

    try {
      const data = await apiJson('/upload-db', {
        method: 'POST',
        body: formData,
        timeoutMs: 75000,
        retries: 1,
        onRetry: (msg) => setUploadState((prev) => ({ ...prev, stage: msg })),
      });

      setUploadState((prev) => ({ ...prev, stage: 'Loading tables into studio...' }));
      setDbInfo(data);
      fetchTables();
      setActiveTab('chat');
    } catch (err) {
      setGlobalError(`Database upload failed: ${err.message}`);
    } finally {
      setUploadState({ active: false, fileName: '', stage: '' });
    }
  };

  const handleDownload = (type) => {
    const url = getApiDownloadUrl(type);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', type === 'sql' ? 'optimized_database.sql' : 'optimized_database.db');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetDb = async () => {
    setGlobalError(null);
    try {
      const res = await apiFetch('/reset-db', { method: 'POST', timeoutMs: 20000, retries: 0 });
      if (res && res.ok) {
        setDbInfo({ tables: [], suggested_questions: [] });
      }
    } catch {
      setDbInfo({ tables: [], suggested_questions: [] });
    }
    setChatMessages([]);
    try {
      sessionStorage.removeItem('optimizer_chat_messages');
    } catch {
      // Ignore storage error
    }
  };

  return (
    <div style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#F8FAFC' }}>

      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          if (e.target.files?.[0]) {
            handleUploadFile(e.target.files[0]);
            e.target.value = '';
          }
        }}
        accept=".sql,.db,.sqlite"
        style={{ display: 'none' }}
      />

      {/* Smooth Animated Upload Modal */}
      {uploadState.active && (
        <div
          className="animate-fade-up"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.42)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 100
          }}
        >
          <div
            className="studio-card"
            style={{
              maxWidth: '400px',
              width: '100%',
              padding: '28px 24px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '14px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.2)'
            }}
          >
            <LoaderRing size={42} color="#2563EB" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                Importing Database
              </span>
              {uploadState.fileName && (
                <span style={{ fontSize: '12px', fontFamily: "'JetBrains Mono', monospace", color: '#2563EB', fontWeight: 500 }}>
                  {uploadState.fileName}
                </span>
              )}
              <span style={{ fontSize: '12.5px', color: '#64748B', marginTop: '2px' }}>
                {uploadState.stage}
              </span>
            </div>
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
              <div className="skeleton-line" style={{ width: '100%', height: '6px' }} />
            </div>
          </div>
        </div>
      )}

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        dbInfo={dbInfo}
        onDownload={handleDownload}
      />

      {/* Non-blocking Global Error Banner */}
      {globalError && (
        <div style={{ padding: '10px 16px 0 16px', maxWidth: '1000px', width: '100%', margin: '0 auto' }}>
          <div className="error-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircleIcon size={16} />
              <span>{globalError}</span>
            </div>
            <button
              type="button"
              onClick={() => setGlobalError(null)}
              style={{ background: 'transparent', border: 'none', color: '#991B1B', cursor: 'pointer', padding: '2px', display: 'flex' }}
              aria-label="Dismiss error"
            >
              <CloseIcon size={15} />
            </button>
          </div>
        </div>
      )}

      <main style={{ flex: 1, minHeight: 0, width: '100%', position: 'relative', overflow: 'hidden' }}>

        <div style={{ display: activeTab === 'chat' ? 'flex' : 'none', height: '100%', width: '100%', flexDirection: 'column' }}>
          <OptimizerChatTab
            dbInfo={dbInfo}
            messages={chatMessages}
            setMessages={setChatMessages}
            onTriggerUpload={() => fileInputRef.current?.click()}
            initialQuestion={initialQuestion}
            onClearInitialQuestion={() => setInitialQuestion(null)}
            onResetDb={handleResetDb}
          />
        </div>

        <div style={{ display: activeTab === 'studio' ? 'block' : 'none', height: '100%', width: '100%', overflowY: 'auto' }}>
          <DatabaseStudioTab
            dbInfo={dbInfo}
          />
        </div>

        <div style={{ display: activeTab === 'models' ? 'block' : 'none', height: '100%', width: '100%', overflowY: 'auto' }}>
          <PerformanceMLTab />
        </div>

      </main>

    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppContent />
    </AppErrorBoundary>
  );
}
