import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBookmark, FiTrash2, FiFileText, FiPlus, FiInbox } from 'react-icons/fi';
import { getNotes, deleteNote, saveNote } from '../services/api';
import toast from 'react-hot-toast';
import useStore from '../store';

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => { loadNotes(); }, []);

  const loadNotes = async () => {
    try {
      const data = await getNotes();
      setNotes(data);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  const handleCreate = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Title and content required');
      return;
    }
    try {
      await saveNote(title, content);
      toast.success('Note created');
      setShowCreate(false);
      setTitle('');
      setContent('');
      loadNotes();
    } catch {
      toast.error('Failed to save note');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNote(id);
      setNotes(notes.filter(n => n.id !== id));
      toast.success('Deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-4 lg:px-6 py-3.5 pl-12 lg:pl-6 border-b border-surface-700/50 flex-shrink-0 bg-surface-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-purple/15 to-accent-pink/15 flex items-center justify-center flex-shrink-0">
            <FiBookmark className="text-accent-purple text-lg" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-gray-100 truncate">Saved Notes</h1>
            <p className="text-xs text-gray-500 truncate">Your study notes from code explanations</p>
          </div>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-gradient flex items-center gap-2 text-xs flex-shrink-0">
          <FiPlus className="text-sm" /> New Note
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <AnimatePresence>
          {showCreate && (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              className="card p-5 mb-6 overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-accent-purple via-accent-pink to-transparent" />
              <h3 className="text-sm font-medium text-gray-200 mb-4">Create New Note</h3>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title..."
                className="input-field mb-3"
                autoFocus
              />
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your notes..."
                rows={6}
                className="input-field mb-3 resize-none font-mono text-sm"
              />
              <div className="flex gap-2">
                <button onClick={handleCreate} className="btn-gradient text-xs">Save Note</button>
                <button onClick={() => setShowCreate(false)} className="btn-primary text-xs">Cancel</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-surface-700 border-t-accent-blue rounded-full animate-spin" />
          </div>
        ) : notes.length === 0 ? (
          <div className="empty-state h-64">
            <div className="empty-state-icon">
              <FiInbox className="text-xl text-gray-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">No saved notes</p>
              <p className="text-xs text-gray-600">Create your first note to get started!</p>
            </div>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map((note) => (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="card-border-glow p-4 group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-purple/10 to-accent-pink/10 flex items-center justify-center">
                      <FiFileText className="text-accent-purple text-sm" />
                    </div>
                    <h3 className="text-sm font-medium text-gray-200 truncate max-w-[160px]">{note.title}</h3>
                  </div>
                  <button onClick={() => handleDelete(note.id)} className="p-1.5 rounded-lg text-gray-600 hover:text-accent-red hover:bg-surface-800 opacity-0 group-hover:opacity-100 transition-all">
                    <FiTrash2 className="text-sm" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 line-clamp-4 whitespace-pre-wrap bg-surface-800/50 rounded-lg p-2.5 border border-surface-700/30">{note.content}</p>
                <p className="text-[10px] text-gray-600 mt-3 pt-3 border-t border-surface-700/50 flex items-center gap-1">
                  {note.created_at ? new Date(note.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                </p>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
