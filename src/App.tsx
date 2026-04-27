import { useState, useEffect } from 'react';
import './App.css';

interface Order { side: 'BUY' | 'SELL'; entry: number; sl: number; tp: number; }
interface Trade extends Order { status: string; pnl: number; exit_time: number; }
interface AppState { balance: number; pending_order: Order | null; active_trade: Order | null; trade_history: Trade[]; }

function App() {
  const [data, setData] = useState<AppState | null>(null);

  // 👇 YOUR HEAVENCLOUD LINK 👇
  const API_URL = "/api/state";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(API_URL);
        const json: AppState = await res.json();
        setData(json);
      } catch (err) { console.error("API Error"); }
    };
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  if (!data) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#00e1ff', fontSize: '1.5rem' }}>
      <div className="pulse-dot" style={{ marginRight: '15px' }}></div> Establishing Secure Terminal Connection...
    </div>
  );

  // Automated Analytics
  const totalTrades = data.trade_history.length;
  const wins = data.trade_history.filter(t => t.pnl > 0).length;
  const winRate = totalTrades > 0 ? ((wins / totalTrades) * 100).toFixed(1) : "0.0";
  const netProfit = data.balance - 10000;

  return (
    <div className="dashboard">
      <nav className="nav">
        <div className="logo"><div className="pulse-dot"></div> QUANT ENGINE v2.0</div>
        <div className="mono text-white">SYSTEM: <span className="text-green">ONLINE & SCANNING</span></div>
      </nav>

      {/* TOP METRICS */}
      <div className="hero-grid">
        <div className="metric-card">
          <div className="metric-title">Total Equity</div>
          <div className="metric-value mono text-blue">${data.balance.toFixed(2)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Net PnL</div>
          <div className={`metric-value mono ${netProfit >= 0 ? 'text-green' : 'text-red'}`}>
            {netProfit > 0 ? '+' : ''}${netProfit.toFixed(2)}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Win Rate / Trades</div>
          <div className="metric-value mono text-white">{winRate}% <span style={{fontSize: '1rem', color: '#6b7a90'}}>({totalTrades})</span></div>
        </div>
      </div>

      <div className="main-grid">
        {/* LEFT COLUMN: ACTIVE & PENDING */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div className="panel">
            <div className="panel-header">⚡ Active Position</div>
            {data.active_trade ? (
              <div className={`trade-box ${data.active_trade.side === 'BUY' ? 'box-buy' : 'box-sell'}`}>
                <div className="trade-row">
                  <span className="label">Direction</span>
                  <span className={`badge ${data.active_trade.side.toLowerCase()}`}>{data.active_trade.side}</span>
                </div>
                <div className="trade-row">
                  <span className="label">Entry Filled</span>
                  <span className="value mono text-white">${data.active_trade.entry.toFixed(2)}</span>
                </div>
                <div className="trade-row">
                  <span className="label">Take Profit</span>
                  <span className="value mono text-green">${data.active_trade.tp.toFixed(2)}</span>
                </div>
                <div className="trade-row">
                  <span className="label">Stop Loss</span>
                  <span className="value mono text-red">${data.active_trade.sl.toFixed(2)}</span>
                </div>
              </div>
            ) : (
              <div style={{ color: '#474d57', fontStyle: 'italic', padding: '1rem 0' }}>No active positions. Market conditions flat.</div>
            )}
          </div>

          <div className="panel">
            <div className="panel-header">⏳ Pending Orders (Limit)</div>
            {data.pending_order ? (
              <div className="trade-box box-pending">
                <div className="trade-row">
                  <span className="label">Limit Order</span>
                  <span className={`badge ${data.pending_order.side.toLowerCase()}`}>{data.pending_order.side}</span>
                </div>
                <div className="trade-row">
                  <span className="label">Waiting For Price</span>
                  <span className="value mono text-yellow">${data.pending_order.entry.toFixed(2)}</span>
                </div>
                <div className="trade-row">
                  <span className="label">Risk Mgmt</span>
                  <span className="value mono" style={{fontSize: '0.9rem'}}>SL: ${data.pending_order.sl.toFixed(2)}</span>
                </div>
              </div>
            ) : (
              <div style={{ color: '#474d57', fontStyle: 'italic', padding: '1rem 0' }}>Algorithm is waiting for pattern alignment...</div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: HISTORY */}
        <div className="panel">
          <div className="panel-header">📜 Trade Ledger</div>
          <div className="history-list">
            {data.trade_history.length > 0 ? (
              data.trade_history.map((trade, i) => (
                <div key={i} className={`trade-box ${trade.pnl > 0 ? 'box-buy' : 'box-sell'}`} style={{ padding: '0.8rem', background: 'transparent', borderBottom: '1px solid #1f232d' }}>
                  <div className="trade-row">
                    <span className="label">{trade.side} at ${trade.entry.toFixed(2)}</span>
                    <span style={{ fontSize: '0.85rem', color: '#6b7a90' }}>{trade.status}</span>
                  </div>
                  <div className={`value mono ${trade.pnl > 0 ? 'text-green' : 'text-red'}`} style={{ display: 'flex', alignItems: 'center' }}>
                    {trade.pnl > 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ color: '#474d57', fontStyle: 'italic', padding: '1rem 0' }}>Ledger is empty. Waiting for first execution.</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;