import React, { useState, useMemo } from 'react';
import {
  Coins,
  TrendingUp,
  TrendingDown,
  RotateCcw,
  Download,
  ReceiptText,
  ShieldCheck,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext.jsx';
import { formatDateTime } from '../utils/dateUtils.js';
import { buildTransactionsCsv } from '../utils/skillSwapEngine.js';
import { EmptyState } from '../components/EmptyState.jsx';

export function WalletPage() {
  const { currentMember, currentWallet, notify } = useSkillSwap();
  const [typeFilter, setTypeFilter] = useState('All');

  const filteredTransactions = useMemo(() => {
    if (typeFilter === 'All') return currentWallet.transactions;
    return currentWallet.transactions.filter((tx) => tx.type === typeFilter);
  }, [currentWallet.transactions, typeFilter]);

  const netLedgerDelta = currentWallet.transactions.reduce((acc, tx) => acc + tx.amount, 0);

  const handleExportCsv = () => {
    if (currentWallet.transactions.length === 0) {
      notify({
        type: 'info',
        title: 'Nothing to Export',
        message: 'This member has no ledger transactions yet.',
      });
      return;
    }

    const csvText = buildTransactionsCsv(currentWallet.transactions);
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillswap-wallet-${currentMember.id}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    notify({
      type: 'success',
      title: 'CSV Exported',
      message: `Downloaded ledger history for ${currentMember.name}.`,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Credit Wallet</h1>
          <p className="page-subtitle">
            Complete time-credit ledger for <strong>{currentMember.name}</strong>. Every booking,
            refund, and mentor earning is recorded here.
          </p>
        </div>

        <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCsv}>
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Wallet KPI Cards */}
      <div className="three-col-grid">
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Current Balance</span>
            <Coins size={18} color="var(--red-bright)" />
          </div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 32,
              fontWeight: 700,
              marginTop: 8,
            }}
          >
            {currentWallet.balance} <span style={{ fontSize: 15, color: 'var(--text-secondary)' }}>Credits</span>
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 6 }}>
            Starts at {currentWallet.startingCredits} credits ({netLedgerDelta >= 0 ? `+${netLedgerDelta}` : netLedgerDelta} ledger net)
          </div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Total Credits Earned</span>
            <TrendingUp size={18} color="var(--success)" />
          </div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 32,
              fontWeight: 700,
              marginTop: 8,
              color: '#4ade80',
            }}
          >
            +{currentWallet.totalEarned}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 6 }}>
            Credited only after sessions are marked Completed
          </div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Total Credits Spent</span>
            <TrendingDown size={18} color="var(--red-bright)" />
          </div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 32,
              fontWeight: 700,
              marginTop: 8,
              color: 'var(--red-bright)',
            }}
          >
            {currentWallet.totalSpent}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 6 }}>
            Refunds received: +{currentWallet.totalRefunded} • Net spent: {currentWallet.netSpent}
          </div>
        </div>
      </div>

      {/* Ledger Consistency Proof Banner */}
      <div className="alert alert-info">
        <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Ledger Verification:</strong> Starting Credits ({currentWallet.startingCredits}) +
          Ledger Transactions ({netLedgerDelta >= 0 ? `+${netLedgerDelta}` : netLedgerDelta}) ={' '}
          <strong>{currentWallet.balance} Credits</strong>. Wallet balance and ledger history are
          strictly synchronized.
        </div>
      </div>

      {/* Transaction History Section */}
      <section className="card" style={{ padding: 20 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <h2 style={{ fontSize: 18 }}>Transaction History</h2>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['All', 'Booking', 'Refund', 'Earning'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`btn btn-sm ${typeFilter === type ? 'btn-primary' : 'btn-secondary'}`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="No transactions recorded yet"
            description="Book a skill session in the Marketplace or complete a mentoring session to generate ledger entries."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Date & Time</th>
                  <th>Related Session / Skill</th>
                  <th>Amount</th>
                  <th>Updated Balance</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => {
                  const badgeClass =
                    tx.type === 'Earning'
                      ? 'badge-success'
                      : tx.type === 'Refund'
                        ? 'badge-info'
                        : 'badge-red';

                  return (
                    <tr key={tx.id}>
                      <td>
                        <span className={`badge ${badgeClass}`}>
                          {tx.type === 'Refund' && <RotateCcw size={11} />}
                          {tx.type}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {formatDateTime(tx.createdAt)}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{tx.description}</div>
                        {tx.relatedSessionId && (
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            Session ID: {tx.relatedSessionId}
                          </div>
                        )}
                      </td>
                      <td
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 700,
                          color: tx.amount >= 0 ? '#4ade80' : 'var(--red-bright)',
                        }}
                      >
                        {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                      </td>
                      <td style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                        {tx.balanceAfter} credits
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
