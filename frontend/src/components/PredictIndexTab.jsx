import React, { useState } from 'react';
import { TrendingUpIcon, PlayIcon, LoaderWave, AlertCircleIcon } from './Icons';
import { apiJson } from '../api';

export default function PredictIndexTab() {
  const [formData, setFormData] = useState({
    vector_dimensions: 128,
    dataset_scale_millions: 1.0,
    top_k: 10,
    concurrent_clients: 5,
    database_engine: 'PostgreSQL',
    indexing_algorithm: 'HNSW',
    quantization_type: 'None',
    hardware_config: '4x CPU',
    use_case: 'Search',
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const presets = [
    {
      label: 'Standard E-commerce',
      data: {
        vector_dimensions: 128,
        dataset_scale_millions: 1.0,
        top_k: 10,
        concurrent_clients: 10,
        database_engine: 'PostgreSQL',
        indexing_algorithm: 'HNSW',
        quantization_type: 'None',
        hardware_config: '4x CPU',
        use_case: 'Search',
      },
    },
    {
      label: 'High-Concurrency Filter',
      data: {
        vector_dimensions: 256,
        dataset_scale_millions: 5.0,
        top_k: 20,
        concurrent_clients: 50,
        database_engine: 'PostgreSQL',
        indexing_algorithm: 'IVF-Flat',
        quantization_type: 'SQ8',
        hardware_config: '8x CPU',
        use_case: 'Recommendation',
      },
    },
    {
      label: 'Lightweight SQLite B-Tree',
      data: {
        vector_dimensions: 64,
        dataset_scale_millions: 0.2,
        top_k: 5,
        concurrent_clients: 2,
        database_engine: 'SQLite',
        indexing_algorithm: 'B-Tree',
        quantization_type: 'None',
        hardware_config: '4x CPU',
        use_case: 'Search',
      },
    },
  ];

  const handlePredict = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = JSON.stringify({
        vector_dimensions: Number(formData.vector_dimensions),
        dataset_scale_millions: Number(formData.dataset_scale_millions),
        top_k: Number(formData.top_k),
        concurrent_clients: Number(formData.concurrent_clients),
        database_engine: formData.database_engine,
        indexing_algorithm: formData.indexing_algorithm,
        quantization_type: formData.quantization_type,
        hardware_config: formData.hardware_config,
        use_case: formData.use_case,
      });
      const data = await apiJson('/predict-index', {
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

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>

      {/* Header + Presets */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #E2E8F0', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
            Index Benefit Calculator
          </h3>
          <p style={{ fontSize: '12.5px', color: '#64748B', margin: '2px 0 0 0' }}>
            Estimate throughput gain across dataset scale and index architecture.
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
            Architecture Parameters
          </div>

          <div className="simulator-fields-grid">
            <div>
              <label className="input-label">Dimensions / Columns</label>
              <input
                type="number"
                value={formData.vector_dimensions}
                onChange={(e) => setFormData({ ...formData, vector_dimensions: e.target.value })}
                className="studio-input"
                required
              />
            </div>

            <div>
              <label className="input-label">Dataset Scale (M Rows)</label>
              <input
                type="number"
                step="0.1"
                value={formData.dataset_scale_millions}
                onChange={(e) => setFormData({ ...formData, dataset_scale_millions: e.target.value })}
                className="studio-input"
                required
              />
            </div>

            <div>
              <label className="input-label">Top-K Results</label>
              <input
                type="number"
                value={formData.top_k}
                onChange={(e) => setFormData({ ...formData, top_k: e.target.value })}
                className="studio-input"
                required
              />
            </div>

            <div>
              <label className="input-label">Concurrent Clients</label>
              <input
                type="number"
                value={formData.concurrent_clients}
                onChange={(e) => setFormData({ ...formData, concurrent_clients: e.target.value })}
                className="studio-input"
                required
              />
            </div>

            <div>
              <label className="input-label">Database Engine</label>
              <select
                value={formData.database_engine}
                onChange={(e) => setFormData({ ...formData, database_engine: e.target.value })}
                className="studio-select"
              >
                <option value="PostgreSQL">PostgreSQL</option>
                <option value="SQLite">SQLite</option>
                <option value="MySQL">MySQL</option>
                <option value="Milvus">Milvus</option>
                <option value="Qdrant">Qdrant</option>
              </select>
            </div>

            <div>
              <label className="input-label">Indexing Algorithm</label>
              <select
                value={formData.indexing_algorithm}
                onChange={(e) => setFormData({ ...formData, indexing_algorithm: e.target.value })}
                className="studio-select"
              >
                <option value="HNSW">HNSW</option>
                <option value="IVF-Flat">IVF-Flat</option>
                <option value="B-Tree">B-Tree</option>
                <option value="DiskANN">DiskANN</option>
              </select>
            </div>

            <div>
              <label className="input-label">Quantization</label>
              <select
                value={formData.quantization_type}
                onChange={(e) => setFormData({ ...formData, quantization_type: e.target.value })}
                className="studio-select"
              >
                <option value="None">None (Uncompressed)</option>
                <option value="SQ8">SQ8 (Scalar 8-bit)</option>
                <option value="PQ">PQ (Product Quantization)</option>
              </select>
            </div>

            <div>
              <label className="input-label">Hardware Profile</label>
              <select
                value={formData.hardware_config}
                onChange={(e) => setFormData({ ...formData, hardware_config: e.target.value })}
                className="studio-select"
              >
                <option value="4x CPU">4x CPU (Standard)</option>
                <option value="8x CPU">8x CPU (High Compute)</option>
                <option value="16x CPU">16x CPU (Server Class)</option>
                <option value="GPU T4">GPU T4 (Accelerated)</option>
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
            <span>{loading ? 'Evaluating Model...' : 'Calculate Index Benefit'}</span>
          </button>
        </form>

        {/* Right: Output Card */}
        <div className="studio-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
          <div style={{ paddingBottom: '8px', borderBottom: '1px solid #F1F5F9', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#64748B' }}>
            Throughput Output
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
              <div style={{ textAlign: 'center', padding: '22px 16px', borderRadius: '10px', backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#1D4ED8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Throughput / Benefit Score
                </span>
                <div style={{ fontSize: '34px', fontWeight: 700, color: '#0F172A', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '-0.02em' }}>
                  {typeof result === 'number' ? `${result.toFixed(2)} QPS` : String(result)}
                </div>
                <span style={{
                  display: 'inline-block',
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  backgroundColor: '#DBEAFE',
                  color: '#1E40AF',
                  border: '1px solid #93C5FD'
                }}>
                  Estimated Speedup Score
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                  <span style={{ color: '#64748B' }}>Database Engine</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: '#0F172A' }}>{formData.database_engine}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                  <span style={{ color: '#64748B' }}>Algorithm</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: '#0F172A' }}>{formData.indexing_algorithm}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                  <span style={{ color: '#64748B' }}>Dataset Volume</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: '#0F172A' }}>{formData.dataset_scale_millions}M Rows</span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ flex: 1, minHeight: '220px', padding: '28px 16px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px dashed #CBD5E1', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <TrendingUpIcon size={28} className="text-slate-400" />
              <p style={{ fontSize: '13.5px', fontWeight: 600, color: '#334155', margin: 0 }}>
                Ready to Evaluate
              </p>
              <p style={{ fontSize: '12.5px', color: '#64748B', margin: 0, maxWidth: '240px', lineHeight: 1.5 }}>
                Select parameters or pick a preset, then click Calculate Index Benefit.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
