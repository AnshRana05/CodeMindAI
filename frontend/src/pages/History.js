import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiClock, FiSearch, FiTrash2, FiCode, FiExternalLink, FiChevronRight, FiInbox, FiCalendar } from 'react-icons/fi';
import { getHistory, deleteHistoryItem } from '../services/api';
import toast from 'react-hot-toast';
import useStore from '../store';

export default function History() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadHistory(); }, []);

  const loadHistory = async () => {
    try {
      const data = await getHistory();
      setItems(data);
    } catch (err) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteHistoryItem(id);
      setItems(items.filter(i => i.id !== id));
      toast.success('Deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const filtered = items.filter(i =>
    i.code?.toLowerCase().includes(search.toLowerCase()) ||
    i.language?.toLowerCase().includes(search.toLowerCase()) ||
    i.title?.toLowerCase().includes(search.toLowerCase())
  );

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } },
  };
  const itemAnim = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 lg:px-6 py-3.5 pl-12 lg:pl-6 border-b border-surface-700/50 flex-shrink-0 bg-surface-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-blue/15 to-accent-purple/15 flex items-center justify-center flex-shrink-0">
            <FiClock className="text-accent-blue text-lg" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-100">History</h1>
            <p className="text-xs text-gray-500">Previously analyzed code snippets</p>
          </div>
        </div>
        <div className="relative w-full sm:w-auto">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search history..."
            className="input-field pl-9 w-full sm:w-64"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-surface-700 border-t-accent-blue rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state h-64">
            <div className="empty-state-icon">
              <FiInbox className="text-xl text-gray-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">No history found</p>
              <p className="text-xs text-gray-600">{search ? 'Try a different search term' : 'Analyze some code on the Dashboard first!'}</p>
            </div>
          </div>
        ) : (
          <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((item) => (
              <motion.div key={item.id} variants={itemAnim} className="card-border-glow p-4 group cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-blue/10 to-accent-purple/10 flex items-center justify-center">
                      <FiCode className="text-accent-blue text-sm" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-200 truncate max-w-[160px]">{item.title || `Analysis #${item.id}`}</p>
                      <span className="badge-blue text-[10px]">{item.language}</span>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg text-gray-600 hover:text-accent-red hover:bg-surface-800 opacity-0 group-hover:opacity-100 transition-all">
                    <FiTrash2 className="text-sm" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 line-clamp-2 font-mono bg-surface-800/80 p-2.5 rounded-lg border border-surface-700/30">{item.code}</p>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-700/50">
                  <span className="text-[10px] text-gray-600 flex items-center gap-1">
                    <FiCalendar className="text-[9px]" />
                    {item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                  </span>
                  <span className="text-xs text-gray-600 group-hover:text-accent-blue transition-colors flex items-center gap-1">
                    Open <FiChevronRight className="text-[10px]" />
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
