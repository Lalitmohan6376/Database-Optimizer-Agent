import React, { useState } from 'react';
import PredictTimeTab from './PredictTimeTab';
import PredictIndexTab from './PredictIndexTab';
import AnomalyDetectorTab from './AnomalyDetectorTab';
import { ClockIcon, TrendingUpIcon, ShieldAlertIcon } from './Icons';

export default function PerformanceMLTab() {
  const [activeModel, setActiveModel] = useState('time');

  const models = [
    {
      id: 'time',
      name: 'Query Latency Model',
      icon: ClockIcon,
      desc: 'Predicts execution latency in seconds from row count, I/O, and CPU load.',
      tag: 'Regression'
    },
    {
      id: 'index',
      name: 'Index Benefit Model',
      icon: TrendingUpIcon,
      desc: 'Estimates query throughput improvement when adding secondary indexes.',
      tag: 'Throughput'
    },
    {
      id: 'anomaly',
      name: 'System Anomaly Detector',
      icon: ShieldAlertIcon,
      desc: 'Flags CPU spikes, memory saturation, and runaway query conditions.',
      tag: 'Classifier'
    },
  ];

  return (
    <div className="scroll-view" style={{ padding: '24px 16px 80px 16px' }}>
      <div className="page-shell animate-fade-up">

        {/* Clean Centered Header */}
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
          <h2 style={{ fontSize: 'clamp(21px, 3.5vw, 26px)', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', margin: 0 }}>
            Performance ML Models
          </h2>
          <p style={{ fontSize: '13.5px', color: '#64748B', maxWidth: '560px', margin: 0, lineHeight: 1.5 }}>
            Select one of the three trained scikit-learn models below to run live database telemetry predictions.
          </p>
        </div>

        {/* 3 Equal-Height Model Cards */}
        <div className="ml-models-grid">
          {models.map((m) => {
            const Icon = m.icon;
            const isActive = activeModel === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveModel(m.id)}
                className={`ml-model-tab-card ${isActive ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <div style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '8px',
                    backgroundColor: isActive ? '#EFF6FF' : '#F1F5F9',
                    color: isActive ? '#2563EB' : '#475569',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Icon size={17} />
                  </div>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: '6px',
                    backgroundColor: isActive ? '#2563EB' : '#F1F5F9',
                    color: isActive ? '#FFFFFF' : '#64748B'
                  }}>
                    {isActive ? 'Selected' : m.tag}
                  </span>
                </div>

                <div style={{ fontSize: '14.5px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>
                  {m.name}
                </div>

                <p style={{ fontSize: '12.5px', color: '#64748B', lineHeight: 1.45, margin: 0 }}>
                  {m.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Model Simulator */}
        <div style={{ width: '100%' }}>
          {activeModel === 'time' && <PredictTimeTab />}
          {activeModel === 'index' && <PredictIndexTab />}
          {activeModel === 'anomaly' && <AnomalyDetectorTab />}
        </div>

      </div>
    </div>
  );
}
