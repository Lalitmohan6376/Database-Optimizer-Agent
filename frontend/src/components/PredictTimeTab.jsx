import React, { useState } from 'react';
import { ClockIcon, PlayIcon, LoaderWave, AlertCircleIcon } from './Icons';
import { apiJson } from '../api';

export default function PredictTimeTab() {
  const [formData, setFormData] = useState({
    'Rows Returned': 100,
    'Columns Returned': 5,
    'CPU Used (%)': 20.0,
    'RAM Used (MB)': 50.0,
    'Disk Read (MB)': 2.5,
    'Type': 'SELECT',
    'Table(s)': 'customers',
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const presets = [
    {
      label: 'Light SELECT',
      data: {
        'Rows Returned': 25,
        'Columns Returned': 4,
        'CPU Used (%)': 8.0,
        'RAM Used (MB)': 20.0,
        'Disk Read (MB)': 0.5,
        'Type': 'SELECT',
        'Table(s)': 'customers',
      },
    },
    {
      label: 'Medium JOIN',
      data: {
        'Rows Returned': 500,
        'Columns Returned': 8,
        'CPU Used (%)': 35.0,
        'RAM Used (MB)': 85.0,
        'Disk Read (MB)': 6.2,
        'Type': 'SELECT',
        'Table(s)': 'orders, customers',
      },
    },
    {
      label: 'Heavy Scan',
      data: {
        'Rows Returned': 2500,
        'Columns Returned': 12,
        'CPU Used (%)': 75.0,
        'RAM Used (MB)': 210.0,
        'Disk Read (MB)': 28.5,
        'Type': 'SELECT',
        'Table(s)': 'order_items, products',
      },
    },
  ];

  const handlePredict = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = JSON.stringify({
        'Rows Returned': Number(formData['Rows Returned']),
        'Columns Returned': Number(formData['Columns Returned']),
        'CPU Used (%)': Number(formData['CPU Used (%)']),
        'RAM Used (MB)': Number(formData['RAM Used (MB)']),
        'Disk Read (MB)': Number(formData['Disk Read (MB)']),
        'Type': formData['Type'],
        'Table(s)': formData['Table(s)'],
      });
      const data = await apiJson('/predict-time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      });
      setResult(data.result);
    } catch (err) {
      setError(err.message || 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  const getLatencyTier = (val) => {
    const num = parseFloat(val);
    if (isNaN(num)) return { label: 'Normal', color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' };
    if (num < 0.1) return { label: 'Fast (< 100ms)', color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' };
    if (num < 1.0) return { label: 'Moderate (< 1s)', color: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE' };
    if (num < 5.0) return { label: 'Slow (> 1s)', color: '#B45309', bg: '#FFFBEB', border: '#FDE68A' };
    return { label: 'Critical (> 5s)', color: '#B91C1C', bg: '#FEF2F2', border: '#FECACA' };
  };

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>

      {/* Header + Presets */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #E2E8F0', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
            Query Latency Predictor
          </h3>
          <p style={{ fontSize: '12.5px', color: '#64748B', margin: '2px 0 0 0' }}>
            Estimate execution time from query telemetry and hardware footprint.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', fontWeight: 500, color: '#64748B' }}>Presets:</span>
          {presets.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setFormData(preset.data);
                setResult(null);
                setError(null);
              }}
              className="btn-outline"
              style={{ padding: '5px 10px', fontSize: '11.5px' }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Equal-Height Symmetric 2-Column Layout */}
      <div className="simulator-layout-grid">

        {/* Left: Input Card */}
        <form onSubmit={handlePredict} className="studio-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
          <div style={{ paddingBottom: '8px', borderBottom: '1px solid #F1F5F9', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#64748B' }}>
            Input Parameters
          </div>

          <div className="simulator-fields-grid">
            <div>
              <label className="input-label">Rows Returned</label>
              <input
                type="number"
                value={formData['Rows Returned']}
                onChange={(e) => setFormData({ ...formData, 'Rows Returned': e.target.value })}
                className="studio-input"
                required
                min="1"
              />
            </div>

            <div>
              <label className="input-label">Columns Returned</label>
              <input
                type="number"
                value={formData['Columns Returned']}
                onChange={(e) => setFormData({ ...formData, 'Columns Returned': e.target.value })}
                className="studio-input"
                required
                min="1"
              />
            </div>

            <div>
              <label className="input-label">RAM Used (MB)</label>
              <input
                type="number"
                step="0.1"
                value={formData['RAM Used (MB)']}
                onChange={(e) => setFormData({ ...formData, 'RAM Used (MB)': e.target.value })}
                className="studio-input"
                required
              />
            </div>

            <div>
              <label className="input-label">Disk Read (MB)</label>
              <input
                type="number"
                step="0.1"
                value={formData['Disk Read (MB)']}
                onChange={(e) => setFormData({ ...formData, 'Disk Read (MB)': e.target.value })}
                className="studio-input"
                required
              />
            </div>

            <div>
              <label className="input-label">Query Type</label>
              <select
                value={formData['Type']}
                onChange={(e) => setFormData({ ...formData, 'Type': e.target.value })}
                className="studio-select"
              >
                <option value="SELECT">SELECT</option>
                <option value="INSERT">INSERT</option>
                <option value="UPDATE">UPDATE</option>
                <option value="DELETE">DELETE</option>
                <option value="JOIN">JOIN</option>
              </select>
            </div>

            <div>
              <label className="input-label">Target Table(s)</label>
              <input
                type="text"
                value={formData['Table(s)']}
                onChange={(e) => setFormData({ ...formData, 'Table(s)': e.target.value })}
                className="studio-input"
                required
              />
            </div>

            <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="input-label" style={{ margin: 0 }}>CPU Usage</label>
                <span style={{ fontSize: '12px', fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", color: '#0F172A' }}>
                  {formData['CPU Used (%)']}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="0.5"
                value={formData['CPU Used (%)']}
                onChange={(e) => setFormData({ ...formData, 'CPU Used (%)': e.target.value })}
                style={{ width: '100%', height: '6px', cursor: 'pointer', accentColor: '#2563EB' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{ width: '100%', padding: '10px 14px', marginTop: 'auto' }}
          >
            {loading ? <LoaderWave size="sm" color="#FFFFFF" /> : <PlayIcon size={14} />}
            <span>{loading ? 'Running Model...' : 'Predict Latency'}</span>
          </button>
        </form>

        {/* Right: Output Card */}
        <div className="studio-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
          <div style={{ paddingBottom: '8px', borderBottom: '1px solid #F1F5F9', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#64748B' }}>
            Prediction Output
          </div>

          {error && (
            <div className="error-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircleIcon size={15} />
                <span>{error}</span>
              </div>
            </div>
          )}

          {loading ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '12px', padding: '16px 0' }}>
              <div className="skeleton-line" style={{ width: '100%', height: '108px', borderRadius: '10px' }} />
              <div className="skeleton-line" style={{ width: '100%', height: '32px' }} />
              <div className="skeleton-line" style={{ width: '100%', height: '32px' }} />
              <div className="skeleton-line" style={{ width: '100%', height: '32px' }} />
            </div>
          ) : result !== null && result !== undefined ? (
            <div className="animate-fade-up" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
              <div style={{ textAlign: 'center', padding: '22px 16px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Predicted Execution Time
                </span>
                <div style={{ fontSize: '34px', fontWeight: 700, color: '#0F172A', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '-0.02em' }}>
                  {typeof result === 'number' ? `${result.toFixed(4)}s` : String(result)}
                </div>
                {(() => {
                  const tier = getLatencyTier(result);
                  return (
                    <span style={{
                      display: 'inline-block',
                      padding: '3px 10px',
                      borderRadius: '9999px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      backgroundColor: tier.bg,
                      color: tier.color,
                      border: `1px solid ${tier.border}`
                    }}>
                      {tier.label}
                    </span>
                  );
                })()}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                  <span style={{ color: '#64748B' }}>Rows Processed</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: '#0F172A' }}>{formData['Rows Returned']}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                  <span style={{ color: '#64748B' }}>CPU Footprint</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: '#0F172A' }}>{formData['CPU Used (%)']}%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                  <span style={{ color: '#64748B' }}>Disk Read Load</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: '#0F172A' }}>{formData['Disk Read (MB)']} MB</span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ flex: 1, minHeight: '220px', padding: '28px 16px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px dashed #CBD5E1', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <ClockIcon size={28} className="text-slate-400" />
              <p style={{ fontSize: '13.5px', fontWeight: 600, color: '#334155', margin: 0 }}>
                Ready to Predict
              </p>
              <p style={{ fontSize: '12.5px', color: '#64748B', margin: 0, maxWidth: '240px', lineHeight: 1.5 }}>
                Adjust the metrics or pick a preset, then click Predict Latency.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
