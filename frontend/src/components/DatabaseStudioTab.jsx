import React, { useState, useEffect, useCallback } from 'react';
import { TableIcon, DatabaseIcon, AlertCircleIcon, RefreshIcon } from './Icons';
import { apiJson } from '../api';

export default function DatabaseStudioTab({ dbInfo }) {
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadTables = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiJson('/tables-info', { timeoutMs: 30000, retries: 1 });
      if (data.tables && data.tables.length > 0) {
        setTables(data.tables);
        setSelectedTable((prev) => {
          if (prev) {
            const found = data.tables.find((t) => t.name === prev.name);
            if (found) return found;
          }
          return data.tables[0];
        });
      } else {
        setTables([]);
        setSelectedTable(null);
      }
    } catch (err) {
      setError(err.message || 'Unable to load database tables.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTables();
  }, [dbInfo, loadTables]);

  useEffect(() => {
    if (!selectedTable?.name) return;
    let isMounted = true;
    const tableName = selectedTable.name;

    setPreviewLoading(true);
    setError(null);
    apiJson(`/table-preview/${encodeURIComponent(tableName)}`, { timeoutMs: 30000 })
      .then((data) => {
        if (isMounted) setPreviewData(data);
      })
      .catch((err) => {
        if (isMounted) setError(err.message || 'Failed to load table rows.');
      })
      .finally(() => {
        if (isMounted) setPreviewLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedTable]);

  if (loading) {
    return (
      <div className="scroll-view" style={{ padding: '24px 16px 80px 16px' }}>
        <div className="page-shell">
          <div className="studio-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="skeleton-line" style={{ width: '210px', height: '16px' }} />
            <div className="skeleton-line" style={{ width: '100%', height: '34px' }} />
            <div className="skeleton-line" style={{ width: '100%', height: '28px' }} />
            <div className="skeleton-line" style={{ width: '100%', height: '28px' }} />
            <div className="skeleton-line" style={{ width: '88%', height: '28px' }} />
          </div>
        </div>
      </div>
    );
  }

  if (error && tables.length === 0) {
    return (
      <div className="scroll-view" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div className="studio-card animate-fade-up" style={{ maxWidth: '460px', width: '100%', padding: '28px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: '#FEF2F2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertCircleIcon size={22} />
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>Could Not Load Database</h3>
          <p style={{ fontSize: '13px', color: '#64748B', lineHeight: 1.5 }}>{error}</p>
          <button type="button" onClick={loadTables} className="btn-primary">
            <RefreshIcon size={14} />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  if (tables.length === 0) {
    return (
      <div className="scroll-view" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div className="studio-card animate-fade-up" style={{ maxWidth: '460px', width: '100%', textAlign: 'center', padding: '32px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#F1F5F9', color: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <DatabaseIcon size={24} />
          </div>
          <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
            No Database Connected
          </h3>
          <p style={{ fontSize: '13.5px', color: '#64748B', lineHeight: 1.55 }}>
            Attach an SQLite database (.db) or SQL dump (.sql) in <strong>Optimizer Chat</strong> to browse table records here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="scroll-view" style={{ padding: '24px 16px 80px 16px' }}>
      <div className="page-shell animate-fade-up">

        {/* Clean Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #E2E8F0', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '19px', fontWeight: 700, color: '#0F172A', margin: 0, letterSpacing: '-0.015em' }}>
              Database Studio
            </h2>
            <p style={{ fontSize: '13px', color: '#64748B', margin: '2px 0 0 0' }}>
              Browse uploaded table records (top 100 rows per table).
            </p>
          </div>
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A', backgroundColor: '#F1F5F9', padding: '5px 10px', borderRadius: '7px', border: '1px solid #E2E8F0' }}>
            {tables.length} Tables
          </span>
        </div>

        {/* Table Selector Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {tables.map((t) => {
            const isSelected = selectedTable?.name === t.name;
            return (
              <button
                key={t.name}
                type="button"
                onClick={() => setSelectedTable(t)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '7px 13px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  border: isSelected ? '1px solid #0F172A' : '1px solid #CBD5E1',
                  backgroundColor: isSelected ? '#0F172A' : '#FFFFFF',
                  color: isSelected ? '#FFFFFF' : '#334155',
                }}
              >
                <TableIcon size={13} />
                <span>{t.name}</span>
                <span style={{
                  fontSize: '11px',
                  padding: '1px 6px',
                  borderRadius: '9999px',
                  backgroundColor: isSelected ? 'rgba(255,255,255,0.18)' : '#F1F5F9',
                  color: isSelected ? '#E2E8F0' : '#64748B'
                }}>
                  {t.row_count?.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="error-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircleIcon size={16} />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Data Table Card */}
        {selectedTable && (
          <div className="studio-card" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #F1F5F9', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', fontFamily: "'JetBrains Mono', monospace" }}>
                  {selectedTable.name}
                </span>
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  {selectedTable.row_count?.toLocaleString()} total rows
                </span>
              </div>
              <span style={{ fontSize: '11.5px', color: '#475569', fontWeight: 500 }}>
                Showing {previewData?.rows?.length || 0} rows (limit 100)
              </span>
            </div>

            {previewLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '8px 0' }}>
                <div className="skeleton-line" style={{ width: '100%', height: '32px' }} />
                <div className="skeleton-line" style={{ width: '100%', height: '26px' }} />
                <div className="skeleton-line" style={{ width: '100%', height: '26px' }} />
                <div className="skeleton-line" style={{ width: '90%', height: '26px' }} />
              </div>
            ) : previewData?.rows && previewData.rows.length > 0 ? (
              <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid #E2E8F0', maxHeight: '520px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px', fontFamily: "'JetBrains Mono', monospace" }}>
                  <thead style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1', position: 'sticky', top: 0, zIndex: 10 }}>
                    <tr>
                      <th style={{ padding: '9px 12px', fontWeight: 600, color: '#64748B', width: '44px', textAlign: 'center', backgroundColor: '#F8FAFC', borderRight: '1px solid #E2E8F0' }}>
                        #
                      </th>
                      {previewData.columns.map((col, idx) => (
                        <th key={idx} style={{ padding: '9px 14px', fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap', backgroundColor: '#F8FAFC' }}>
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody style={{ backgroundColor: '#FFFFFF' }}>
                    {previewData.rows.map((row, rIdx) => (
                      <tr key={rIdx} style={{ borderBottom: '1px solid #F1F5F9', backgroundColor: rIdx % 2 === 1 ? '#F8FAFC' : '#FFFFFF' }}>
                        <td style={{ padding: '7px 10px', color: '#94A3B8', textAlign: 'center', fontSize: '11px', borderRight: '1px solid #F1F5F9' }}>
                          {rIdx + 1}
                        </td>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} style={{ padding: '7px 14px', color: '#334155', whiteSpace: 'nowrap' }}>
                            {cell === null ? (
                              <span style={{ color: '#94A3B8', fontStyle: 'italic', fontSize: '11px' }}>NULL</span>
                            ) : (
                              String(cell)
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: '28px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                No records found in this table.
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
