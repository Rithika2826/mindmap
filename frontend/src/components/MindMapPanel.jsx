import React, { useCallback, useRef } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  addEdge,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';
import EditableNode from './EditableNode';
import { exportAsJSON, exportAsPNG } from '../utils/exportUtils';

const nodeTypes = { editableNode: EditableNode };

export default function MindMapPanel({ nodes, edges, setNodes, setEdges, mindMapData, darkMode, showToast }) {
  const reactFlowWrapper = useRef(null);
  const [rfNodes, setRfNodes, onNodesChange] = useNodesState([]);
  const [rfEdges, setRfEdges, onEdgesChange] = useEdgesState([]);
  const rfInstance = useRef(null);

  const wireCallbacks = useCallback((rawNodes) => {
    return rawNodes.map((node) => ({
      ...node,
      data: {
        ...node.data,
        onLabelChange: (newLabel) => {
          setRfNodes((nds) =>
            nds.map((n) => n.id === node.id ? { ...n, data: { ...n.data, label: newLabel } } : n)
          );
        },
        onDelete: () => {
          setRfNodes((nds) => nds.filter((n) => n.id !== node.id));
          setRfEdges((eds) => eds.filter((e) => e.source !== node.id && e.target !== node.id));
        },
      },
    }));
  }, [setRfNodes, setRfEdges]);

  React.useEffect(() => {
    if (nodes.length > 0) {
      setRfNodes(wireCallbacks(nodes));
      setRfEdges(edges);
      setTimeout(() => rfInstance.current?.fitView({ padding: 0.2 }), 150);
    } else {
      setRfNodes([]);
      setRfEdges([]);
    }
  }, [nodes, edges]); // eslint-disable-line

  const onConnect = useCallback(
    (params) => setRfEdges((eds) => addEdge({ ...params, type: 'smoothstep' }, eds)),
    [setRfEdges]
  );

  const handleAddNode = useCallback(() => {
    const id = `node-${Date.now()}`;
    const newNode = {
      id,
      type: 'editableNode',
      position: { x: Math.random() * 300 + 150, y: Math.random() * 200 + 100 },
      data: {
        label: 'New Node',
        depth: 2,
        onLabelChange: (newLabel) => {
          setRfNodes((nds) =>
            nds.map((n) => n.id === id ? { ...n, data: { ...n.data, label: newLabel } } : n)
          );
        },
        onDelete: () => {
          setRfNodes((nds) => nds.filter((n) => n.id !== id));
          setRfEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
        },
      },
    };
    setRfNodes((nds) => [...nds, newNode]);
  }, [setRfNodes, setRfEdges]);

  const handleExportPNG = useCallback(async () => {
    if (reactFlowWrapper.current) {
      await exportAsPNG(reactFlowWrapper.current);
      showToast('Mind map exported as PNG', 'success');
    }
  }, [showToast]);

  const handleExportJSON = useCallback(() => {
    if (mindMapData) {
      exportAsJSON(mindMapData, 'mindmap');
      showToast('Mind map exported as JSON', 'success');
    }
  }, [mindMapData, showToast]);

  const isEmpty = rfNodes.length === 0;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="h-[53px] flex items-center justify-between px-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Mind Map</span>
          {!isEmpty && (
            <span className="text-xs text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
              {rfNodes.length} nodes
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ToolbarButton onClick={handleAddNode} disabled={isEmpty} color="emerald" icon={
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          } label="Add Node" />
          <ToolbarButton onClick={handleExportPNG} disabled={isEmpty} color="sky" icon={
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          } label="PNG" />
          <ToolbarButton onClick={handleExportJSON} disabled={!mindMapData} color="amber" icon={
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          } label="JSON" />
        </div>
      </div>

      {/* Canvas */}
      <div ref={reactFlowWrapper} className="flex-1 relative">
        {isEmpty ? (
          <EmptyState />
        ) : (
          <ReactFlow
            nodes={rfNodes}
            edges={rfEdges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            onInit={(instance) => { rfInstance.current = instance; }}
            fitView
            fitViewOptions={{ padding: 0.25 }}
            deleteKeyCode="Delete"
            className="bg-slate-50 dark:bg-slate-950"
            defaultEdgeOptions={{ type: 'smoothstep', style: { strokeWidth: 2, opacity: 0.6 } }}
          >
            <Controls className="!bottom-4 !left-4" />
            <MiniMap
              nodeColor={(n) => {
                const colors = ['#6366f1','#8b5cf6','#0ea5e9','#10b981','#f59e0b','#f43f5e'];
                return colors[Math.min(n.data?.depth || 0, colors.length - 1)];
              }}
              maskColor={darkMode ? 'rgba(15,23,42,0.7)' : 'rgba(248,250,252,0.7)'}
              className="!bottom-4 !right-4 !rounded-xl !border !border-slate-200 dark:!border-slate-700"
            />
            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1}
              color={darkMode ? '#1e293b' : '#e2e8f0'}
            />
          </ReactFlow>
        )}
      </div>

      {/* Footer hint */}
      {!isEmpty && (
        <div className="h-8 flex items-center px-5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shrink-0">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Double-click to edit · Drag to move · Delete key to remove · Connect handles to link nodes
          </p>
        </div>
      )}
    </div>
  );
}

function ToolbarButton({ onClick, disabled, color, icon, label }) {
  const colors = {
    emerald: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 border-emerald-200 dark:border-emerald-800',
    sky: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-900/20 hover:bg-sky-100 dark:hover:bg-sky-900/40 border-sky-200 dark:border-sky-800',
    amber: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/40 border-amber-200 dark:border-amber-800',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${colors[color]}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function EmptyState() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-900/30 dark:to-violet-900/30 flex items-center justify-center">
        <svg className="w-10 h-10 text-indigo-400 dark:text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-base font-semibold text-slate-600 dark:text-slate-400">Your mind map will appear here</p>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Enter notes on the left and click Generate Mind Map</p>
      </div>
      <div className="flex items-center gap-6 mt-2">
        {['Drag nodes', 'Edit labels', 'Export PNG'].map((tip) => (
          <div key={tip} className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-300 dark:bg-indigo-600" />
            {tip}
          </div>
        ))}
      </div>
    </div>
  );
}
