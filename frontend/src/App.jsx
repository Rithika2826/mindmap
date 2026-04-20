import React, { useState, useCallback } from 'react';
import NotesPanel from './components/NotesPanel';
import MindMapPanel from './components/MindMapPanel';
import QuizPanel from './components/QuizPanel';
import Header from './components/Header';
import Toast from './components/Toast';
import { buildFlowElements } from './utils/mindmapUtils';
import { apiFetch } from './utils/api';

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [notes, setNotes] = useState('');
  const [mindMapData, setMindMapData] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [quizData, setQuizData] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [loadingMindMap, setLoadingMindMap] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleGenerateMindMap = useCallback(async () => {
    if (!notes.trim()) { showToast('Please enter some notes first.', 'warning'); return; }
    setLoadingMindMap(true);
    try {
      const res = await apiFetch('/api/generate-mindmap', {
        method: 'POST',
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate mind map');
      setMindMapData(data.mindMap);
      const { nodes: n, edges: e } = buildFlowElements(data.mindMap);
      setNodes(n);
      setEdges(e);
      setShowQuiz(false);
      showToast('Mind map generated successfully!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingMindMap(false);
    }
  }, [notes]);

  const handleGenerateQuiz = useCallback(async () => {
    if (!notes.trim()) { showToast('Please enter some notes first.', 'warning'); return; }
    setLoadingQuiz(true);
    try {
      const res = await apiFetch('/api/generate-quiz', {
        method: 'POST',
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate quiz');
      setQuizData(data.quiz);
      setShowQuiz(true);
      showToast('Quiz generated successfully!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingQuiz(false);
    }
  }, [notes]);

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
        <Header darkMode={darkMode} onToggleDark={() => setDarkMode(d => !d)} />
        <div className="flex flex-1 overflow-hidden">
          {/* Left Panel */}
          <div className="w-[420px] min-w-[380px] flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <NotesPanel
              notes={notes}
              setNotes={setNotes}
              onGenerateMindMap={handleGenerateMindMap}
              onGenerateQuiz={handleGenerateQuiz}
              loadingMindMap={loadingMindMap}
              loadingQuiz={loadingQuiz}
              showToast={showToast}
            />
          </div>
          {/* Right Panel */}
          <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
            {showQuiz && quizData ? (
              <QuizPanel quiz={quizData} onBack={() => setShowQuiz(false)} />
            ) : (
              <MindMapPanel
                nodes={nodes}
                edges={edges}
                setNodes={setNodes}
                setEdges={setEdges}
                mindMapData={mindMapData}
                darkMode={darkMode}
                showToast={showToast}
              />
            )}
          </div>
        </div>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    </div>
  );
}
