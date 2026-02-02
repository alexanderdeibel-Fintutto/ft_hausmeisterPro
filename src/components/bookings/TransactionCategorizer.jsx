import React, { useState } from 'react';
import { 
  ArrowUpRight, ArrowDownLeft, Check, AlertTriangle, 
  RefreshCw, ExternalLink
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function TransactionCategorizer({
  transactions,
  onCategorized,
  appSource = 'hausmeisterpro'
}) {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const categorizeAll = async () => {
    setLoading(true);
    
    try {
      const response = await base44.functions.invoke('categorizeTransaction', {
        transactions: transactions,
        auto_assign: true,
        learning_mode: true,
        app_source: appSource
      });
      
      setResults(response.data);
      
      if (onCategorized) {
        onCategorized(response.data);
      }
    } catch (error) {
      console.error('Categorization Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = results?.results?.filter(r => {
    if (filter === 'needs_review') return r.needs_review;
    if (filter === 'auto_assigned') return r.auto_assigned;
    return true;
  });

  return (
    <div className="transaction-categorizer bg-gray-800 rounded-lg p-6 border border-gray-700">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-100">Transaktionen kategorisieren</h2>
          <p className="text-gray-400">
            {transactions?.length || 0} Transaktionen · KI-gestützte Zuordnung
          </p>
        </div>
        
        {!results && (
          <button
            onClick={categorizeAll}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:bg-gray-700"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Analysiere...
              </>
            ) : (
              <>
                <RefreshCw className="w-5 h-5" />
                Jetzt kategorisieren
              </>
            )}
          </button>
        )}
      </div>

      {/* Summary */}
      {results && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="p-4 bg-gray-900 rounded-lg border border-gray-700">
            <p className="text-sm text-gray-400">Gesamt</p>
            <p className="text-2xl font-bold text-gray-100">{results.summary.total}</p>
          </div>
          <div className="p-4 bg-green-900/30 rounded-lg border border-green-700">
            <p className="text-sm text-green-400">Auto-zugeordnet</p>
            <p className="text-2xl font-bold text-green-300">{results.summary.auto_assigned}</p>
          </div>
          <div className="p-4 bg-yellow-900/30 rounded-lg border border-yellow-700">
            <p className="text-sm text-yellow-400">Zur Prüfung</p>
            <p className="text-2xl font-bold text-yellow-300">{results.summary.needs_review}</p>
          </div>
          <div className="p-4 bg-blue-900/30 rounded-lg border border-blue-700">
            <p className="text-sm text-blue-400">Ø Konfidenz</p>
            <p className="text-2xl font-bold text-blue-300">
              {Math.round(results.stats.confidence_avg * 100)}%
            </p>
          </div>
        </div>
      )}

      {/* Filter */}
      {results && (
        <div className="flex gap-2 mb-4">
          {[
            { value: 'all', label: 'Alle' },
            { value: 'needs_review', label: 'Zur Prüfung' },
            { value: 'auto_assigned', label: 'Zugeordnet' }
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-1 rounded-full text-sm transition-colors ${
                filter === f.value 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {/* Transaktionen */}
      {filteredResults && (
        <div className="space-y-3">
          {filteredResults.map((result, index) => (
            <TransactionCard key={index} result={result} />
          ))}
        </div>
      )}

      {/* Cross-Sell */}
      {results?.cross_sell && (
        <div className="mt-6 p-4 bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-700 rounded-lg">
          <p className="text-sm text-gray-300 mb-2">{results.cross_sell.message}</p>
          <a 
            href={results.cross_sell.url}
            className="inline-flex items-center gap-1 text-sm font-medium text-purple-400 hover:text-purple-300"
          >
            {results.cross_sell.cta}
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
    </div>
  );
}

function TransactionCard({ result }) {
  const [expanded, setExpanded] = useState(false);
  const tx = result.transaction;
  const isIncome = tx.amount > 0;

  return (
    <div className={`p-4 border rounded-lg ${
      result.needs_review 
        ? 'border-yellow-700 bg-yellow-900/20' 
        : 'border-gray-700 bg-gray-900'
    }`}>
      <div className="flex items-center gap-4">
        
        {/* Icon */}
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          isIncome ? 'bg-green-900/30' : 'bg-red-900/30'
        }`}>
          {isIncome 
            ? <ArrowDownLeft className="w-5 h-5 text-green-400" />
            : <ArrowUpRight className="w-5 h-5 text-red-400" />
          }
        </div>

        {/* Details */}
        <div className="flex-1">
          <p className="font-medium text-gray-200">{tx.counterparty_name || tx.name || 'Unbekannt'}</p>
          <p className="text-sm text-gray-400 truncate">{tx.reference || tx.purpose || '-'}</p>
        </div>

        {/* Betrag */}
        <div className="text-right">
          <p className={`text-lg font-bold ${isIncome ? 'text-green-400' : 'text-red-400'}`}>
            {isIncome ? '+' : ''}{tx.amount?.toFixed(2)} €
          </p>
          <p className="text-xs text-gray-500">{tx.date}</p>
        </div>

        {/* Status */}
        <div className="w-24 text-right">
          {result.auto_assigned ? (
            <span className="inline-flex items-center gap-1 text-xs text-green-400">
              <Check className="w-3 h-3" /> Zugeordnet
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-yellow-400">
              <AlertTriangle className="w-3 h-3" /> Prüfen
            </span>
          )}
        </div>

        {/* Expand */}
        <button 
          onClick={() => setExpanded(!expanded)}
          className="p-2 hover:bg-gray-700 rounded transition-colors"
        >
          <span className="text-gray-400">{expanded ? '▲' : '▼'}</span>
        </button>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-700 space-y-3">
          
          {/* Kategorisierung */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-400 mb-1">Kategorie</p>
              <p className="text-sm text-gray-200">{result.categorization?.category || '-'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Gebäude</p>
              <p className="text-sm text-gray-200">{result.assignment?.matched_building?.id || '-'}</p>
            </div>
          </div>

          {/* Konfidenz */}
          <div className="flex items-center gap-2">
            <p className="text-xs text-gray-400">KI-Konfidenz:</p>
            <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className={`h-full ${
                  result.confidence >= 0.8 ? 'bg-green-500' : 
                  result.confidence >= 0.5 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${result.confidence * 100}%` }}
              />
            </div>
            <span className="text-xs font-medium text-gray-300">{Math.round(result.confidence * 100)}%</span>
          </div>

          {/* Steuer-Relevanz */}
          {result.categorization?.tax_relevance?.anlage_v_relevant && (
            <div className="p-2 bg-purple-900/30 rounded text-sm border border-purple-700">
              <span className="font-medium text-purple-300">Steuerrelevant:</span>
              <span className="ml-2 text-purple-400">
                Anlage V Zeile {result.categorization.tax_relevance.anlage_v_line}
              </span>
              {result.categorization.tax_relevance.paragraph_35a && (
                <span className="ml-2 px-2 py-0.5 bg-purple-700 rounded text-xs text-purple-200">
                  §35a
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}