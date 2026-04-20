import React, { useRef, useState } from 'react';
import { apiUpload } from '../utils/api';

export default function NotesPanel({
  notes, setNotes,
  onGenerateMindMap, onGenerateQuiz,
  loadingMindMap, loadingQuiz,
  showToast,
}) {
  const fileInputRef = useRef(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [pdfInfo, setPdfInfo] = useState(null);

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { showToast('Please upload a valid PDF file.', 'warning'); return; }
    setUploadingPdf(true);
    try {
      const formData = new FormData();
      formData.append('pdf', file);
      const res = await apiUpload('/api/upload-pdf', formData);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to process PDF');
      setNotes(data.text);
      setPdfInfo({ filename: data.filename, pages: data.pages });
      showToast(`Extracted ${data.pages} pages from "${data.filename}"`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingPdf(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const isLoading = loadingMindMap || loadingQuiz || uploadingPdf;
  const wordCount = notes.trim() ? notes.trim().split(/\s+/).length : 0;

  return (
    <div className="flex flex-col h-full">
      {/* Panel Header */}
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Notes</span>
          </div>
          <div className="flex items-center gap-2">
            {pdfInfo && (
              <div className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2.5 py-1 rounded-full border border-indigo-100 dark:border-indigo-800">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="font-medium truncate max-w-[100px]">{pdfInfo.filename}</span>
                <span className="text-indigo-400">·</span>
                <span>{pdfInfo.pages}p</span>
              </div>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-slate-200 dark:border-slate-700"
            >
              {uploadingPdf ? (
                <><Spinner size="xs" /><span>Extracting...</span></>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <span>Upload PDF</span>
                </>
              )}
            </button>
            <input ref={fileInputRef} type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
          </div>
        </div>
      </div>

      {/* Textarea */}
      <div className="flex-1 p-4 overflow-hidden flex flex-col gap-3">
        <div className="flex-1 relative">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={`Paste your notes here or upload a PDF...\n\nExample:\n• Photosynthesis converts sunlight to energy\n• Requires chlorophyll, water, and CO₂\n• Produces glucose and oxygen\n• Occurs in chloroplasts`}
            className="w-full h-full resize-none p-4 text-sm leading-relaxed rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-400 dark:focus:border-indigo-500 transition-all"
            disabled={isLoading}
            style={{ minHeight: '280px' }}
          />
          {notes.trim() && (
            <button
              onClick={() => { setNotes(''); setPdfInfo(null); }}
              disabled={isLoading}
              className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center rounded-md bg-slate-200 dark:bg-slate-700 hover:bg-red-100 dark:hover:bg-red-900/40 text-slate-400 hover:text-red-500 transition-colors"
              title="Clear notes"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Word count */}
        <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 px-1">
          <span>{wordCount > 0 ? `${wordCount.toLocaleString()} words` : 'No content yet'}</span>
          {wordCount > 0 && <span className="text-indigo-400">Ready to generate</span>}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 pt-0 space-y-2.5">
        <button
          onClick={onGenerateMindMap}
          disabled={isLoading || !notes.trim()}
          className="w-full relative flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl font-semibold text-sm text-white transition-all duration-200 disabled:cursor-not-allowed overflow-hidden group"
          style={{
            background: isLoading || !notes.trim()
              ? undefined
              : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            backgroundColor: isLoading || !notes.trim() ? '#c7d2fe' : undefined,
          }}
        >
          {!isLoading && notes.trim() && (
            <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          )}
          {loadingMindMap ? (
            <><Spinner /><span>Generating Mind Map...</span></>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              <span>Generate Mind Map</span>
            </>
          )}
        </button>

        <button
          onClick={onGenerateQuiz}
          disabled={isLoading || !notes.trim()}
          className="w-full relative flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-200 disabled:cursor-not-allowed overflow-hidden group border"
          style={{
            color: isLoading || !notes.trim() ? '#94a3b8' : '#6366f1',
            borderColor: isLoading || !notes.trim() ? '#e2e8f0' : '#c7d2fe',
            backgroundColor: isLoading || !notes.trim() ? '#f8fafc' : '#eef2ff',
          }}
        >
          {loadingQuiz ? (
            <><Spinner color="indigo" /><span>Generating Quiz...</span></>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Generate Quiz</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function Spinner({ size = 'sm', color = 'white' }) {
  const sz = size === 'xs' ? 'w-3 h-3' : 'w-4 h-4';
  const stroke = color === 'indigo' ? '#6366f1' : 'white';
  return (
    <svg className={`${sz} animate-spin`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke={stroke} strokeWidth="4" />
      <path className="opacity-75" fill={stroke} d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}
