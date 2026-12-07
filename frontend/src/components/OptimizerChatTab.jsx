import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ZapIcon,
  BarChartIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  PlusIcon,
  MicIcon,
  ArrowUpIcon,
  CopyIcon,
  CheckIcon,
  PlayIcon,
  UploadIcon,
  TrashIcon,
  LoaderWave,
  AlertCircleIcon,
  RefreshIcon
} from './Icons';
import { apiJson } from '../api';

function renderInlineContent(text) {
  if (!text) return null;

  const tokens = text.split(/(\*\*[^*]+?\*\*|`[^`]+?`|\*[^*]+?\*)/g);

  return tokens.map((token, idx) => {
    if (!token) return null;

    if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      const boldText = token.slice(2, -2).trim();
      return (
        <strong key={idx} style={{ color: '#0F172A', fontWeight: 600 }}>
          {boldText}
        </strong>
      );
    }

    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      const codeText = token.slice(1, -1).trim();
      return (
        <code
          key={idx}
          style={{
            backgroundColor: '#F1F5F9',
            color: '#0F172A',
            padding: '2px 6px',
            borderRadius: '5px',
            fontSize: '12.5px',
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 500,
            border: '1px solid #E2E8F0',
            wordBreak: 'break-all',
          }}
        >
          {codeText}
        </code>
      );
    }

    if (token.startsWith('*') && token.endsWith('*') && token.length >= 2) {
      const italicText = token.slice(1, -1).trim();
      return (
        <span key={idx} style={{ color: '#334155', fontStyle: 'italic' }}>
          {italicText}
        </span>
      );
    }

    const cleanText = token.replace(/[*`]/g, '');
    return <span key={idx}>{cleanText}</span>;
  });
}

function renderTextBlock(block, blockIndex) {
  const lines = block.split('\n');

  return (
    <div key={blockIndex} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      {lines.map((rawLine, lineIndex) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={lineIndex} style={{ height: '6px' }} />;
        }

        const isHeader =
          /^[#]{1,4}\s+/.test(line) ||
          /^(🔍|⚠️|🛠|⚡|✅|📊|📌|💡|❌|🚀|🎯)/u.test(line) ||
          /^(Current Database Findings|Bottlenecks & Slow Queries|Recommended Fixes|Expected Performance Impact)/i.test(line);

        if (isHeader) {
          const headerClean = line
            .replace(/^[#]{1,4}\s+/, '')
            .replace(/^(?:🔍|⚠️|🛠️|🛠|⚡|✅|📊|📌|💡|❌|🚀|🎯)\s*/u, '');
          return (
            <div
              key={lineIndex}
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: '#0F172A',
                marginTop: lineIndex === 0 ? '2px' : '10px',
                marginBottom: '2px',
                letterSpacing: '-0.01em'
              }}
            >
              {renderInlineContent(headerClean)}
            </div>
          );
        }

        const isBullet = /^[-*•]\s+/.test(line);
        if (isBullet) {
          const bulletText = line.replace(/^[-*•]\s+/, '');
          return (
            <div
              key={lineIndex}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                margin: '2px 0 2px 2px',
                lineHeight: 1.6,
              }}
            >
              <span
                style={{
                  color: '#2563EB',
                  fontWeight: 700,
                  fontSize: '14px',
                  lineHeight: '22px',
                  userSelect: 'none',
                  flexShrink: 0,
                }}
              >
                •
              </span>
              <div style={{ flex: 1, color: '#334155' }}>
                {renderInlineContent(bulletText)}
              </div>
            </div>
          );
        }

        return (
          <p key={lineIndex} style={{ margin: '2px 0', lineHeight: 1.6, color: '#334155' }}>
            {renderInlineContent(line)}
          </p>
        );
      })}
    </div>
  );
}

function FormattedMessage({ content, onApplySql }) {
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [applyingIndex, setApplyingIndex] = useState(null);
  const [appliedIndices, setAppliedIndices] = useState(new Set());

  const parts = content.split(/(```(?:sql)?[\s\S]*?```)/gi);

  const handleCopy = (code, index) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleApply = async (code, index) => {
    setApplyingIndex(index);
    try {
      await onApplySql(code);
      setAppliedIndices((prev) => new Set(prev).add(index));
    } catch {
      // Handled by parent toast
    } finally {
      setApplyingIndex(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px', lineHeight: 1.6, color: '#1E293B' }}>
      {parts.map((part, idx) => {
        if (part.startsWith('```')) {
          const cleanCode = part.replace(/^```(?:sql)?\s*/i, '').replace(/```$/, '').trim();
          const isCopied = copiedIndex === idx;
          const isApplied = appliedIndices.has(idx);
          const isApplying = applyingIndex === idx;

          return (
            <div key={idx} style={{ margin: '8px 0', borderRadius: '10px', overflow: 'hidden', border: '1px solid #1E293B', backgroundColor: '#0F172A', maxWidth: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: '#0B1120', borderBottom: '1px solid #1E293B', fontSize: '12px', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", color: '#94A3B8', fontWeight: 600, fontSize: '11.5px' }}>
                  SQL Recommendation
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => handleCopy(cleanCode, idx)}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 9px', borderRadius: '6px', backgroundColor: '#1E293B', color: '#E2E8F0', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}
                  >
                    {isCopied ? <CheckIcon size={12} className="text-emerald-400" /> : <CopyIcon size={12} />}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApply(cleanCode, idx)}
                    disabled={isApplied || isApplying}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 11px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: isApplied || isApplying ? 'not-allowed' : 'pointer',
                      border: 'none',
                      backgroundColor: isApplied ? '#065F46' : '#2563EB',
                      color: isApplied ? '#A7F3D0' : '#FFFFFF',
                    }}
                  >
                    {isApplying ? <LoaderWave size="sm" color="#FFFFFF" /> : <PlayIcon size={11} />}
                    <span>{isApplying ? 'Applying' : isApplied ? 'Applied' : 'Apply Index'}</span>
                  </button>
                </div>
              </div>
              <pre style={{ margin: 0, padding: '13px 14px', fontSize: '12.5px', fontFamily: "'JetBrains Mono', monospace", color: '#E2E8F0', overflowX: 'auto', backgroundColor: '#0F172A' }}>
                <code>{cleanCode}</code>
              </pre>
            </div>
          );
        }

        return renderTextBlock(part, idx);
      })}
    </div>
  );
}

const THINKING_STAGES = [
  'Reading table schemas and indexes...',
  'Inspecting execution plan bottlenecks...',
  'Preparing index and query recommendations...'
];

export default function OptimizerChatTab({
  dbInfo,
  messages: externalMessages,
  setMessages: setExternalMessages,
  onTriggerUpload,
  initialQuestion,
  onClearInitialQuestion,
  onResetDb
}) {
  const [internalMessages, setInternalMessages] = useState([]);
  const messages = externalMessages !== undefined ? externalMessages : internalMessages;
  const setMessages = setExternalMessages || setInternalMessages;
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(THINKING_STAGES[0]);
  const [isListening, setIsListening] = useState(false);
  const [toast, setToast] = useState(null);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const prevDbRef = useRef('');

  const tables = useMemo(() => dbInfo?.tables || [], [dbInfo?.tables]);
  const suggestedQuestions = useMemo(() => dbInfo?.suggested_questions || [], [dbInfo?.suggested_questions]);
  const hasDb = tables.length > 0;

  useEffect(() => {
    if (!loading) return;
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % THINKING_STAGES.length;
      setLoadingStage(THINKING_STAGES[idx]);
    }, 2200);
    return () => clearInterval(interval);
  }, [loading]);

  useEffect(() => {
    if (tables.length > 0) {
      const dbKey = tables.join(',');
      if (prevDbRef.current !== dbKey) {
        prevDbRef.current = dbKey;
        const confirmMsg = {
          id: `db-connected-${Date.now()}`,
          sender: 'bot',
          isConnectionNotice: true,
          content: `Database connected with ${tables.length} tables: ${tables.join(', ')}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => (prev.length === 0 ? [confirmMsg] : [...prev, confirmMsg]));
      }
    } else {
      prevDbRef.current = '';
    }
  }, [tables, setMessages]);

  const sendMessage = useCallback(async (textToSend) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setLoadingStage(THINKING_STAGES[0]);

    try {
      const data = await apiJson('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
        timeoutMs: 75000,
        retries: 1,
        onRetry: (msg) => setLoadingStage(msg),
      });

      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        content: data.reply || 'No analysis returned from agent.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errorMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        isError: true,
        failedPrompt: text,
        content: err.message || 'Failed to reach optimizer agent. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, setMessages]);

  useEffect(() => {
    if (!initialQuestion) return;
    const timer = setTimeout(() => {
      sendMessage(initialQuestion);
      onClearInitialQuestion?.();
    }, 10);
    return () => clearTimeout(timer);
  }, [initialQuestion, sendMessage, onClearInitialQuestion]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setToast({ type: 'error', text: 'Voice input is not supported in this browser.' });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        setToast({ type: 'info', text: 'Listening... speak your database question.' });
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
        setToast(null);
      };

      recognition.onerror = () => {
        setIsListening(false);
        setToast({ type: 'error', text: 'Microphone access denied or unavailable.' });
        setTimeout(() => setToast(null), 3000);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      setIsListening(false);
      setToast({ type: 'error', text: `Voice input error: ${e.message}` });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleApplySqlWrapper = async (sql) => {
    try {
      const data = await apiJson('/apply-sql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql }),
      });
      if (data.success) {
        setToast({ type: 'success', text: data.message });
      } else {
        setToast({ type: 'error', text: data.error || 'Failed to apply index.' });
      }
    } catch (e) {
      setToast({ type: 'error', text: e.message });
      throw e;
    } finally {
      setTimeout(() => setToast(null), 4000);
    }
  };

  const handleClearAndReset = async () => {
    try {
      if (onResetDb) {
        await onResetDb();
      }
    } catch {
      // Handled upstream
    }
    setMessages([]);
    prevDbRef.current = '';
    setInput('');
    setToast({ type: 'info', text: 'Database and chat history cleared.' });
    setTimeout(() => setToast(null), 3000);
  };

  const capabilityCards = [
    {
      icon: ZapIcon,
      title: 'Execution Plan Analysis',
      desc: 'Inspects EXPLAIN QUERY PLAN output to uncover full table scans and inefficient join orders.'
    },
    {
      icon: BarChartIcon,
      title: 'Composite Index Design',
      desc: 'Recommends single and covering B-Tree indexes tailored to your exact filter and sort columns.'
    },
    {
      icon: ShieldCheckIcon,
      title: 'Read-Only Schema Audit',
      desc: 'Evaluates primary keys, foreign keys, and table cardinalities without altering existing records.'
    },
    {
      icon: TrendingUpIcon,
      title: 'ML Latency & Health Models',
      desc: 'Combines query latency regression, index benefit scoring, and workload anomaly diagnostics.'
    }
  ];

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

      {toast && (
        <div
          className="animate-fade-up"
          style={{
            padding: '10px 16px',
            fontSize: '13px',
            fontWeight: 500,
            textAlign: 'center',
            zIndex: 60,
            backgroundColor: toast.type === 'success' ? '#ECFDF5' : toast.type === 'info' ? '#EFF6FF' : '#FEF2F2',
            color: toast.type === 'success' ? '#065F46' : toast.type === 'info' ? '#1E40AF' : '#991B1B',
            borderBottom: `1px solid ${toast.type === 'success' ? '#A7F3D0' : toast.type === 'info' ? '#BFDBFE' : '#FECACA'}`
          }}
        >
          {toast.text}
        </div>
      )}

      <div className="scroll-view chat-scroll-container">
        <div style={{ width: '100%', maxWidth: '820px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Clean Hero Section (Shown when NO database is uploaded & no messages) */}
          {!hasDb && messages.length === 0 && (
            <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '28px', paddingTop: '16px' }}>

              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', maxWidth: '580px' }}>
                <h1 style={{ fontSize: 'clamp(24px, 4vw, 34px)', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.025em', lineHeight: 1.2, margin: 0 }}>
                  SQLite Query & Index Optimizer
                </h1>

                <p style={{ fontSize: '14.5px', color: '#475569', lineHeight: 1.55, margin: 0 }}>
                  Upload a SQLite database or SQL dump to inspect query execution plans, eliminate full table scans, and apply verified B-Tree indexes.
                </p>

                <div style={{ marginTop: '6px' }}>
                  <button type="button" onClick={onTriggerUpload} className="btn-primary" style={{ padding: '10px 20px' }}>
                    <UploadIcon size={15} />
                    <span>Attach Database (.db / .sql)</span>
                  </button>
                </div>
              </div>

              {/* Clean 2x2 Equal-Height Capability Grid */}
              <div className="capabilities-grid">
                {capabilityCards.map((card, idx) => {
                  const Icon = card.icon;
                  return (
                    <div key={idx} className="capability-card">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#F1F5F9', color: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon size={16} />
                        </div>
                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>
                          {card.title}
                        </h3>
                      </div>
                      <p style={{ fontSize: '13px', color: '#64748B', lineHeight: 1.5, margin: 0 }}>
                        {card.desc}
                      </p>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* Simple Trash/Clear Button */}
          {(messages.length > 0 || hasDb) && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2px' }}>
              <button
                type="button"
                onClick={handleClearAndReset}
                className="btn-outline"
                style={{
                  padding: '6px 9px',
                  color: '#DC2626',
                  borderColor: '#FECACA',
                  backgroundColor: '#FEF2F2',
                }}
                title="Clear chat and delete uploaded database"
                aria-label="Clear chat and delete uploaded database"
              >
                <TrashIcon size={15} />
              </button>
            </div>
          )}

          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className="animate-fade-up"
                style={{ display: 'flex', gap: '10px', justifyContent: isUser ? 'flex-end' : 'flex-start', alignItems: 'flex-start' }}
              >
                {!isUser && (
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: msg.isError ? '#DC2626' : '#0F172A', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, flexShrink: 0, marginTop: '2px' }}>
                    {msg.isError ? '!' : 'DB'}
                  </div>
                )}

                {msg.isConnectionNotice ? (
                  <div
                    className="chat-bubble-notice"
                    style={{
                      padding: '16px 20px',
                      borderRadius: '12px',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10B981', display: 'inline-block' }} />
                        <span style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A' }}>
                          Database Connected
                        </span>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '6px', backgroundColor: '#ECFDF5', color: '#065F46', border: '1px solid #A7F3D0' }}>
                        {tables.length} Tables Ready
                      </span>
                    </div>

                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5, margin: 0 }}>
                      Schemas and existing indexes are loaded. Ask a SQL question or select a prompt below to analyze query bottlenecks.
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {tables.map((t) => (
                        <span
                          key={t}
                          style={{
                            padding: '3px 9px',
                            borderRadius: '6px',
                            backgroundColor: '#F1F5F9',
                            border: '1px solid #E2E8F0',
                            color: '#0F172A',
                            fontSize: '12px',
                            fontFamily: "'JetBrains Mono', monospace",
                            fontWeight: 500
                          }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div style={{ paddingTop: '8px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'flex-end' }}>
                      <span style={{ fontSize: '11px', color: '#94A3B8', fontFamily: "'JetBrains Mono', monospace" }}>
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                ) : msg.isError ? (
                  <div
                    className="chat-bubble-msg"
                    style={{
                      padding: '14px 18px',
                      borderRadius: '12px',
                      backgroundColor: '#FEF2F2',
                      border: '1px solid #FECACA',
                      color: '#991B1B',
                      fontSize: '13px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <AlertCircleIcon size={16} />
                      <span style={{ lineHeight: 1.5 }}>{msg.content}</span>
                    </div>
                    {msg.failedPrompt && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <button
                          type="button"
                          onClick={() => sendMessage(msg.failedPrompt)}
                          className="btn-outline"
                          style={{ padding: '4px 10px', fontSize: '12px', borderColor: '#FCA5A5', color: '#991B1B' }}
                        >
                          <RefreshIcon size={12} />
                          <span>Retry Request</span>
                        </button>
                        <span style={{ fontSize: '11px', color: '#B91C1C', fontFamily: "'JetBrains Mono', monospace" }}>
                          {msg.timestamp}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    className="chat-bubble-msg"
                    style={{
                      padding: '14px 18px',
                      borderRadius: '12px',
                      fontSize: '13.5px',
                      boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                      backgroundColor: isUser ? '#0F172A' : '#FFFFFF',
                      color: isUser ? '#FFFFFF' : '#0F172A',
                      border: isUser ? '1px solid #0F172A' : '1px solid #E2E8F0',
                    }}
                  >
                    {isUser ? (
                      <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.55, margin: 0 }}>{msg.content}</p>
                    ) : (
                      <FormattedMessage content={msg.content} onApplySql={handleApplySqlWrapper} />
                    )}
                    <span style={{ display: 'block', fontSize: '11px', marginTop: '8px', fontFamily: "'JetBrains Mono', monospace", color: isUser ? '#94A3B8' : '#94A3B8' }}>
                      {msg.timestamp}
                    </span>
                  </div>
                )}

                {isUser && (
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#E2E8F0', color: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, flexShrink: 0, marginTop: '2px' }}>
                    You
                  </div>
                )}
              </div>
            );
          })}

          {/* Smooth Animated AI Thinking Card */}
          {loading && (
            <div className="animate-fade-up" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#0F172A', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, flexShrink: 0, marginTop: '2px' }}>
                DB
              </div>
              <div
                className="chat-bubble-msg"
                style={{
                  flex: 1,
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  padding: '16px 18px',
                  borderRadius: '12px',
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#2563EB' }}>
                  <LoaderWave color="#2563EB" />
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
                    {loadingStage}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                  <div className="skeleton-line" style={{ width: '92%' }} />
                  <div className="skeleton-line" style={{ width: '74%' }} />
                </div>
              </div>
            </div>
          )}

          <div style={{ height: '90px', width: '100%', flexShrink: 0 }} aria-hidden="true" />
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Floating Bottom Input Bar */}
      <div className="floating-bar-wrapper">
        <div style={{ width: '100%', maxWidth: '780px', display: 'flex', flexDirection: 'column', gap: '6px', pointerEvents: 'auto' }}>

          {suggestedQuestions.length > 0 && (
            <div className="prompt-chips-container">
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', whiteSpace: 'nowrap' }}>
                Suggested:
              </span>
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendMessage(q)}
                  disabled={loading}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '9999px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    fontSize: '11.5px',
                    color: '#334155',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease'
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#EFF6FF'; e.currentTarget.style.borderColor = '#93C5FD'; e.currentTarget.style.color = '#1D4ED8'; }}
                  onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#FFFFFF'; e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.color = '#334155'; }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="floating-bar"
          >
            <button
              type="button"
              onClick={onTriggerUpload}
              className="bar-icon-btn"
              title="Attach a SQLite database or SQL dump"
            >
              <PlusIcon size={17} />
            </button>

            <button
              type="button"
              onClick={toggleListening}
              className="bar-icon-btn"
              style={{
                backgroundColor: isListening ? '#FEE2E2' : '#F1F5F9',
                color: isListening ? '#DC2626' : '#475569'
              }}
              title={isListening ? 'Listening... click to stop' : 'Voice query'}
            >
              <MicIcon size={17} />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about query plans, slow joins, or index recommendations..."
              disabled={loading}
              className="floating-input"
              style={{
                flex: 1,
                minWidth: 0,
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                padding: '6px 6px',
                fontSize: '13.5px',
                color: '#0F172A'
              }}
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bar-send-btn"
              title="Send query"
            >
              {loading ? <LoaderWave size="sm" color="#FFFFFF" /> : <ArrowUpIcon size={17} />}
            </button>
          </form>

        </div>
      </div>

    </div>
  );
}
