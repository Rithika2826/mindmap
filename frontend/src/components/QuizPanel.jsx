import React, { useState } from 'react';

export default function QuizPanel({ quiz, onBack }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const totalQ = (quiz.mcq?.length || 0) + (quiz.trueFalse?.length || 0);
  const answered = Object.keys(answers).length;

  const correctCount = submitted
    ? [
        ...(quiz.mcq || []).map((q, i) => answers[`mcq-${i}`] === q.answer),
        ...(quiz.trueFalse || []).map((q, i) => answers[`tf-${i}`] === q.answer),
      ].filter(Boolean).length
    : 0;

  const scorePercent = submitted ? Math.round((correctCount / totalQ) * 100) : 0;

  const scoreConfig = submitted
    ? scorePercent === 100
      ? { label: 'Perfect Score!', color: 'emerald', emoji: '🏆' }
      : scorePercent >= 70
      ? { label: 'Great Job!', color: 'sky', emoji: '👍' }
      : scorePercent >= 40
      ? { label: 'Keep Practicing', color: 'amber', emoji: '📚' }
      : { label: 'Need More Study', color: 'rose', emoji: '💪' }
    : null;

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="h-[53px] flex items-center justify-between px-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Quiz</span>
          <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
            {totalQ} questions
          </span>
        </div>
        <div className="flex items-center gap-3">
          {submitted && (
            <div className="flex items-center gap-2">
              <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {correctCount}/{totalQ}
              </div>
              <div className="w-24 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    scorePercent >= 70 ? 'bg-emerald-500' : scorePercent >= 40 ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${scorePercent}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-slate-500">{scorePercent}%</span>
            </div>
          )}
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Mind Map
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-5 py-5 space-y-5">
          {/* Score Banner */}
          {submitted && scoreConfig && (
            <div className={`fade-in p-5 rounded-2xl border text-center ${
              scoreConfig.color === 'emerald' ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' :
              scoreConfig.color === 'sky' ? 'bg-sky-50 dark:bg-sky-900/20 border-sky-200 dark:border-sky-800' :
              scoreConfig.color === 'amber' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' :
              'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800'
            }`}>
              <div className="text-3xl mb-2">{scoreConfig.emoji}</div>
              <div className={`text-lg font-bold ${
                scoreConfig.color === 'emerald' ? 'text-emerald-700 dark:text-emerald-300' :
                scoreConfig.color === 'sky' ? 'text-sky-700 dark:text-sky-300' :
                scoreConfig.color === 'amber' ? 'text-amber-700 dark:text-amber-300' :
                'text-rose-700 dark:text-rose-300'
              }`}>{scoreConfig.label}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                You got {correctCount} out of {totalQ} questions correct
              </div>
            </div>
          )}

          {/* MCQ */}
          {quiz.mcq?.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-md bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">M</span>
                </div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Multiple Choice</h3>
              </div>
              <div className="space-y-3">
                {quiz.mcq.map((q, idx) => {
                  const sel = answers[`mcq-${idx}`];
                  const isCorrect = submitted && sel === q.answer;
                  const isWrong = submitted && sel && sel !== q.answer;
                  return (
                    <div key={idx} className={`p-4 rounded-xl border bg-white dark:bg-slate-900 transition-colors ${
                      isCorrect ? 'border-emerald-300 dark:border-emerald-700' :
                      isWrong ? 'border-rose-300 dark:border-rose-700' :
                      'border-slate-200 dark:border-slate-700'
                    }`}>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-3">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold mr-2">{idx + 1}</span>
                        {q.question}
                      </p>
                      <div className="grid grid-cols-1 gap-1.5">
                        {q.options.map((opt) => {
                          const isSelected = sel === opt;
                          const isAnswer = submitted && opt === q.answer;
                          const isSelectedWrong = isSelected && submitted && !isAnswer;
                          return (
                            <button
                              key={opt}
                              onClick={() => !submitted && setAnswers(p => ({ ...p, [`mcq-${idx}`]: opt }))}
                              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm transition-all border ${
                                isAnswer
                                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200 font-medium'
                                  : isSelectedWrong
                                  ? 'border-rose-400 bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300'
                                  : isSelected
                                  ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-200'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-300 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10'
                              } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                            >
                              <span className="flex items-center justify-between">
                                <span>{opt}</span>
                                {isAnswer && <span className="text-emerald-500">✓</span>}
                                {isSelectedWrong && <span className="text-rose-500">✗</span>}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* True/False */}
          {quiz.trueFalse?.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-md bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center">
                  <span className="text-xs font-bold text-purple-600 dark:text-purple-400">T</span>
                </div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">True / False</h3>
              </div>
              <div className="space-y-3">
                {quiz.trueFalse.map((q, idx) => {
                  const sel = answers[`tf-${idx}`];
                  const isCorrect = submitted && sel === q.answer;
                  const isWrong = submitted && sel !== undefined && sel !== q.answer;
                  return (
                    <div key={idx} className={`p-4 rounded-xl border bg-white dark:bg-slate-900 transition-colors ${
                      isCorrect ? 'border-emerald-300 dark:border-emerald-700' :
                      isWrong ? 'border-rose-300 dark:border-rose-700' :
                      'border-slate-200 dark:border-slate-700'
                    }`}>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-3">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 text-xs font-bold mr-2">{idx + 1}</span>
                        {q.question}
                      </p>
                      <div className="flex gap-2">
                        {[true, false].map((val) => {
                          const isSelected = sel === val;
                          const isAnswer = submitted && val === q.answer;
                          const isSelectedWrong = isSelected && submitted && !isAnswer;
                          return (
                            <button
                              key={String(val)}
                              onClick={() => !submitted && setAnswers(p => ({ ...p, [`tf-${idx}`]: val }))}
                              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all border ${
                                isAnswer
                                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                                  : isSelectedWrong
                                  ? 'border-rose-400 bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300'
                                  : isSelected
                                  ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-300 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10'
                              } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                            >
                              {val ? '✓ True' : '✗ False'}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Submit / Reset */}
          <div className="pb-6">
            {!submitted ? (
              <button
                onClick={() => setSubmitted(true)}
                disabled={answered < totalQ}
                className="w-full py-3 rounded-xl font-semibold text-sm text-white transition-all disabled:cursor-not-allowed"
                style={{
                  background: answered < totalQ
                    ? '#c4b5fd'
                    : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                }}
              >
                {answered < totalQ
                  ? `Answer all questions (${answered}/${totalQ})`
                  : 'Submit Answers'}
              </button>
            ) : (
              <button
                onClick={() => { setAnswers({}); setSubmitted(false); }}
                className="w-full py-3 rounded-xl font-semibold text-sm text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
