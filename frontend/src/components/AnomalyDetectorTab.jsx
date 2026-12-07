import React, { useState } from 'react';
import { ShieldAlertIcon, PlayIcon, LoaderWave, AlertCircleIcon } from './Icons';
import { apiJson } from '../api';

export default function AnomalyDetectorTab() {
  const [formData, setFormData] = useState({
    cpu_usage: 45.0,
    memory_usage: 60.0,
    network_traffic: 120.0,
    power_consumption: 85.0,
    num_executed_instructions: 500000,
    execution_time: 1.2,
    energy_efficiency: 0.85,
    task_type: 'database',
    task_priority: 'high',
    task_status: 'running',
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const presets = [
    {
      label: 'Healthy Workload',
      data: {
        cpu_usage: 35.0,
        memory_usage: 45.0,
        network_traffic: 80.0,
        power_consumption: 65.0,
        num_executed_instructions: 300000,
        execution_time: 0.8,
        energy_efficiency: 0.92,
        task_type: 'database',
        task_priority: 'medium',
        task_status: 'running',
      },
    },
    {
      label: 'Critical Spike',
      data: {
        cpu_usage: 98.5,
        memory_usage: 95.0,
        network_traffic: 850.0,
        power_consumption: 250.0,
        num_executed_instructions: 9800000,
        execution_time: 14.5,
        energy_efficiency: 0.15,
        task_type: 'database',
        task_priority: 'critical',
        task_status: 'running',
      },
    },
  ];

  const handlePredict = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = JSON.stringify({
        cpu_usage: Number(formData.cpu_usage),
        memory_usage: Number(formData.memory_usage),
        network_traffic: Number(formData.network_traffic),
        power_consumption: Number(formData.power_consumption),
        num_executed_instructions: Number(formData.num_executed_instructions),
        execution_time: Number(formData.execution_time),
        energy_efficiency: Number(formData.energy_efficiency),
        task_type: formData.task_type,
        task_priority: formData.task_priority,
        task_status: formData.task_status,
      });
      const data = await apiJson('/detect-anomaly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      });
      setResult(data.result);
    } catch (err) {
      setError(err.message || 'Detection failed');
    } finally {
      setLoading(false);
    }
  };

  const isAnomaly = () => {
    if (result === null || result === undefined) return false;
    const val = Number(result);
    if (!isNaN(val)) return val === 1;
    const str = String(result).toLowerCase();
    return str.includes('true') || str.includes('1') || str.includes('anomaly') || str.includes('yes');
  };

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>

      {/* Header + Presets */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #E2E8F0', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
            System Anomaly Detector
          </h3>
          <p style={{ fontSize: '12.5px', color: '#64748B', margin: '2px 0 0 0' }}>
            Identify runaway queries, memory saturation, and CPU load spikes.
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
            Telemetry Diagnostics
          </div>

          <div className="simulator-fields-grid">
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label className="input-label" style={{ margin: 0 }}>CPU Usage</label>
                <span style={{ fontSize: '12px', fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", color: '#0F172A' }}>
                  {formData.cpu_usage}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="0.5"
                value={formData.cpu_usage}
                onChange={(e) => setFormData({ ...formData, cpu_usage: e.target.value })}
                style={{ width: '100%', height: '6px', cursor: 'pointer', accentColor: '#2563EB', marginTop: '8px' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label className="input-label" style={{ margin: 0 }}>Memory Usage</label>
                <span style={{ fontSize: '12px', fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", color: '#0F172A' }}>
                  {formData.memory_usage}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="0.5"
                value={formData.memory_usage}
                onChange={(e) => setFormData({ ...formData, memory_usage: e.target.value })}
                style={{ width: '100%', height: '6px', cursor: 'pointer', accentColor: '#2563EB', marginTop: '8px' }}
              />
            </div>

            <div>
              <label className="input-label">Network Traffic (MB/s)</label>
              <input
                type="number"
                step="0.1"
                value={formData.network_traffic}
                onChange={(e) => setFormData({ ...formData, network_traffic: e.target.value })}
                className="studio-input"
                required
              />
            </div>

            <div>
              <label className="input-label">Power Consumption (W)</label>
              <input
                type="number"
                step="0.1"
                value={formData.power_consumption}
                onChange={(e) => setFormData({ ...formData, power_consumption: e.target.value })}
                className="studio-input"
                required
              />
            </div>

            <div>
              <label className="input-label">Executed Instructions</label>
              <input
                type="number"
                value={formData.num_executed_instructions}
                onChange={(e) => setFormData({ ...formData, num_executed_instructions: e.target.value })}
                className="studio-input"
                required
              />
            </div>

            <div>
              <label className="input-label">Execution Time (s)</label>
              <input
                type="number"
                step="0.1"
                value={formData.execution_time}
                onChange={(e) => setFormData({ ...formData, execution_time: e.target.value })}
                className="studio-input"
                required
              />
            </div>

            <div>
              <label className="input-label">Task Priority</label>
              <select
                value={formData.task_priority}
                onChange={(e) => setFormData({ ...formData, task_priority: e.target.value })}
                className="studio-select"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div>
              <label className="input-label">Task Status</label>
              <select
                value={formData.task_status}
                onChange={(e) => setFormData({ ...formData, task_status: e.target.value })}
                className="studio-select"
              >
                <option value="running">Running</option>
                <option value="idle">Idle</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{ width: '100%', padding: '10px 14px', marginTop: 'auto' }}
          >
            {loading ? <LoaderWave size="sm" color="#FFFFFF" /> : <PlayIcon size={14} />}
            <span>{loading ? 'Evaluating Workload...' : 'Run Anomaly Diagnostic'}</span>
          </button>
        </form>

        {/* Right: Output Card */}
        <div className="studio-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
          <div style={{ paddingBottom: '8px', borderBottom: '1px solid #F1F5F9', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#64748B' }}>
            Diagnostic Output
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
              <div style={{
                textAlign: 'center',
                padding: '22px 16px',
                borderRadius: '10px',
                backgroundColor: isAnomaly() ? '#FEF2F2' : '#ECFDF5',
                border: `1px solid ${isAnomaly() ? '#FECACA' : '#A7F3D0'}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: isAnomaly() ? '#B91C1C' : '#047857'
                }}>
                  {isAnomaly() ? 'Anomaly Detected' : 'Normal Operation'}
                </span>
                <div style={{
                  fontSize: '26px',
                  fontWeight: 700,
                  fontFamily: "'JetBrains Mono', monospace",
                  letterSpacing: '-0.02em',
                  color: isAnomaly() ? '#991B1B' : '#065F46'
                }}>
                  {isAnomaly() ? 'Critical Health Risk' : 'Healthy Workload'}
                </div>
                <span style={{
                  display: 'inline-block',
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  backgroundColor: isAnomaly() ? '#FEE2E2' : '#D1FAE5',
                  color: isAnomaly() ? '#991B1B' : '#065F46'
                }}>
                  Status Code: {typeof result === 'object' ? JSON.stringify(result) : String(result)} ({isAnomaly() ? 'Risk: HIGH' : 'Risk: LOW'})
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                  <span style={{ color: '#64748B' }}>CPU Saturation</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: '#0F172A' }}>{formData.cpu_usage}%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                  <span style={{ color: '#64748B' }}>Memory Load</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: '#0F172A' }}>{formData.memory_usage}%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                  <span style={{ color: '#64748B' }}>Executed Instructions</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: '#0F172A' }}>{Number(formData.num_executed_instructions).toLocaleString()}</span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ flex: 1, minHeight: '220px', padding: '28px 16px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px dashed #CBD5E1', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <ShieldAlertIcon size={28} className="text-slate-400" />
              <p style={{ fontSize: '13.5px', fontWeight: 600, color: '#334155', margin: 0 }}>
                Ready to Diagnose
              </p>
              <p style={{ fontSize: '12.5px', color: '#64748B', margin: 0, maxWidth: '240px', lineHeight: 1.5 }}>
                Adjust telemetry values or pick a preset, then click Run Anomaly Diagnostic.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
