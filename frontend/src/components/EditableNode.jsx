import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Handle, Position } from 'reactflow';

const depthStyles = [
  { bg: 'from-indigo-500 to-violet-600', shadow: 'shadow-indigo-200 dark:shadow-indigo-900/50', ring: 'ring-indigo-300' },
  { bg: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-200 dark:shadow-violet-900/50', ring: 'ring-violet-300' },
  { bg: 'from-sky-500 to-blue-600', shadow: 'shadow-sky-200 dark:shadow-sky-900/50', ring: 'ring-sky-300' },
  { bg: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-200 dark:shadow-emerald-900/50', ring: 'ring-emerald-300' },
  { bg: 'from-amber-500 to-orange-500', shadow: 'shadow-amber-200 dark:shadow-amber-900/50', ring: 'ring-amber-300' },
  { bg: 'from-rose-500 to-pink-600', shadow: 'shadow-rose-200 dark:shadow-rose-900/50', ring: 'ring-rose-300' },
];

export default function EditableNode({ data, selected }) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(data.label || '');
  const inputRef = useRef(null);
  const depth = data.depth || 0;
  const style = depthStyles[Math.min(depth, depthStyles.length - 1)];

  useEffect(() => { setLabel(data.label || ''); }, [data.label]);
  useEffect(() => { if (editing && inputRef.current) { inputRef.current.focus(); inputRef.current.select(); } }, [editing]);

  const commitEdit = useCallback(() => {
    setEditing(false);
    const trimmed = label.trim() || data.label;
    setLabel(trimmed);
    if (data.onLabelChange) data.onLabelChange(trimmed);
  }, [label, data]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') { setLabel(data.label); setEditing(false); }
  };

  const isRoot = data.isRoot;

  return (
    <div
      className={`
        relative group
        ${isRoot ? 'min-w-[140px] max-w-[220px]' : 'min-w-[110px] max-w-[190px]'}
        ${selected ? `ring-2 ring-offset-2 ${style.ring}` : ''}
      `}
      onDoubleClick={() => setEditing(true)}
    >
      <div className={`
        bg-gradient-to-br ${style.bg}
        ${isRoot ? 'px-5 py-3 rounded-2xl shadow-lg' : 'px-3.5 py-2 rounded-xl shadow-md'}
        ${style.shadow}
        transition-all duration-150 group-hover:scale-105 group-hover:shadow-xl
      `}>
        {/* Delete button */}
        <button
          onClick={(e) => { e.stopPropagation(); if (data.onDelete) data.onDelete(); }}
          className="absolute -top-2 -right-2 w-5 h-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-400 hover:text-red-500 hover:border-red-300 rounded-full text-xs items-center justify-center hidden group-hover:flex shadow-sm z-10 transition-all"
          title="Delete node"
        >
          <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {editing ? (
          <input
            ref={inputRef}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={handleKeyDown}
            className={`w-full bg-white/20 text-white placeholder-white/50 rounded-lg px-2 py-0.5 outline-none border border-white/40 focus:border-white/80 ${isRoot ? 'text-sm font-semibold' : 'text-xs font-medium'}`}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <div className={`text-white text-center leading-snug select-none cursor-pointer ${isRoot ? 'text-sm font-bold' : 'text-xs font-semibold'}`}>
            {label}
          </div>
        )}
      </div>

      <Handle type="target" position={Position.Left} className="!w-2.5 !h-2.5 !bg-white/80 !border-2 !border-white/40 !-left-1.5" />
      <Handle type="source" position={Position.Right} className="!w-2.5 !h-2.5 !bg-white/80 !border-2 !border-white/40 !-right-1.5" />
    </div>
  );
}
