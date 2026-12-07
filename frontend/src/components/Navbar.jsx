import React from 'react';
import {
  BrandMark,
  ChatIcon,
  TableIcon,
  TrendingUpIcon,
  DownloadIcon
} from './Icons';

export default function Navbar({ activeTab, setActiveTab, dbInfo, onDownload }) {
  const tables = dbInfo?.tables || [];
  const hasDb = tables.length > 0;

  const tabs = [
    { id: 'chat', label: 'Optimizer Chat', shortLabel: 'Chat', icon: ChatIcon },
    { id: 'studio', label: 'Database Studio', shortLabel: 'Studio', icon: TableIcon },
    { id: 'models', label: 'Performance ML', shortLabel: 'ML Models', icon: TrendingUpIcon },
  ];

  return (
    <header className="studio-navbar">

      {/* Brand Logo & Name */}
      <div
        onClick={() => setActiveTab('chat')}
        className="studio-brand"
        title="Go to Optimizer Chat"
      >
        <BrandMark size={26} />
        <span className="brand-title">
          <span className="brand-full-name">SQLite Optimizer</span>
          <span className="brand-short-name">Optimizer</span>
        </span>
      </div>

      {/* Segmented Center Navigation Tabs */}
      <nav className="studio-nav-tabs" aria-label="Main navigation">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`studio-nav-tab ${isActive ? 'active' : ''}`}
              title={tab.label}
            >
              <Icon size={15} />
              <span className="tab-full-label">{tab.label}</span>
              <span className="tab-short-label">{tab.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>

        {hasDb && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #A7F3D0',
              backgroundColor: '#ECFDF5',
              color: '#065F46',
              fontSize: '12px',
              fontWeight: 600
            }}
          >
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10B981', flexShrink: 0 }} />
            <span className="badge-full-label">{tables.length} Tables</span>
            <span className="badge-short-label">{tables.length}T</span>
          </div>
        )}

        {hasDb && (
          <button
            type="button"
            onClick={() => onDownload('sql')}
            className="btn-primary"
            style={{ padding: '7px 12px', fontSize: '12.5px' }}
            title="Download optimized SQL script"
          >
            <DownloadIcon size={14} />
            <span className="export-full-label">Export SQL</span>
            <span className="export-short-label">SQL</span>
          </button>
        )}

      </div>

    </header>
  );
}
