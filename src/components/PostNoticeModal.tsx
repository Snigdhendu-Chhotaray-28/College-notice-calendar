import { useState } from 'react';
import {
  X,
  Sparkles,
  Calendar,
  Clock,
  Users,
  FileText,
  Trash2,
  Plus,
  Check,
  Send,
  AlertCircle,
  Lightbulb,
} from 'lucide-react';
import type { TaskCategory, TaskItem } from '../types/task';
import { parseNoticeText } from '../services/noticeParser';

interface PostNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublishTasks: (tasks: TaskItem[]) => void;
}

const SAMPLE_NOTICES = [
  {
    label: 'Mandatory Demo Notice (Multi-Task Attendance + Check)',
    text: 'Tomorrow 9.30 am. All should come to class. Group 5 and 4 come prepared with soft copy of report and ppt. Also I will check program folder. (from roll number 25 - 39)',
  },
  {
    label: 'Database Surprise Quiz (All Students)',
    text: 'Surprise quiz on Database Normalization scheduled for tomorrow at 11:15 AM in LH-3 for all students. Carry scientific calculators.',
  },
  {
    label: 'OS Practical Viva (Rolls 1 to 20)',
    text: 'OS Lab viva this Friday at 10:00 AM in Systems Lab. Batch A from roll number 1 to 20 should attend with verified lab records.',
  },
];

export function PostNoticeModal({
  isOpen,
  onClose,
  onPublishTasks,
}: PostNoticeModalProps) {
  const [rawText, setRawText] = useState<string>('');
  const [parsedCards, setParsedCards] = useState<TaskItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLoadSample = (sampleIndex: number = 0) => {
    const sample = SAMPLE_NOTICES[sampleIndex]?.text ?? SAMPLE_NOTICES[0].text;
    setRawText(sample);
    setErrorMsg(null);
  };

  const handleAnalyze = () => {
    if (!rawText.trim()) {
      setErrorMsg('Please enter or paste a notice first.');
      return;
    }
    setErrorMsg(null);
    setIsAnalyzing(true);

    try {
      const results = parseNoticeText(rawText, new Date());
      if (results.length === 0) {
        setErrorMsg('Could not detect any actionable tasks. Try adjusting the notice text.');
      } else {
        setParsedCards(results);
      }
    } catch {
      setErrorMsg('Error analyzing notice text. Please review and try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpdateCard = (index: number, updates: Partial<TaskItem>) => {
    setParsedCards((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], ...updates };
      return copy;
    });
  };

  const handleRemoveCard = (index: number) => {
    setParsedCards((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddBlankCard = () => {
    const newTask: TaskItem = {
      id: `task-manual-${Date.now()}`,
      title: 'New College Task',
      description: 'Task description details...',
      rawNotice: rawText || 'Manual task entry',
      targetDate: new Date().toISOString().split('T')[0],
      time: '10:00 AM',
      audienceType: 'ALL',
      category: 'CLASS',
    };
    setParsedCards((prev) => [...prev, newTask]);
  };

  const handlePublish = () => {
    if (parsedCards.length === 0) {
      setErrorMsg('Analyze notice first or add at least one task before publishing.');
      return;
    }

    onPublishTasks(parsedCards);
    // Reset state & close
    setRawText('');
    setParsedCards([]);
    setErrorMsg(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4"
      aria-modal="true"
      role="dialog"
    >
      {/* Modal Dialog: Full-screen on mobile (<375px), centered max-w-2xl on desktop */}
      <div className="bg-white w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Post Class Circular / WhatsApp Notice
              </h2>
              <p className="text-xs text-slate-500">
                AI Parser converts unstructured text into smart scheduled tasks
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {/* Notice Input Section */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-600" />
                Raw Notice Text
              </label>

              {/* Sample Loader */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Lightbulb className="w-3 h-3 text-amber-500" />
                  Quick Test:
                </span>
                <button
                  type="button"
                  onClick={() => handleLoadSample(0)}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-colors"
                >
                  Load Demo Scenario
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadSample(1)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-md transition-colors hidden sm:inline-block"
                >
                  Sample Quiz
                </button>
              </div>
            </div>

            <textarea
              rows={4}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder='Paste message, e.g. "Tomorrow 9.30 am. All should come to class. Group 5 and 4 come prepared with soft copy of report and ppt... (from roll number 25 - 39)"'
              className="w-full p-3 text-xs sm:text-sm border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 hover:bg-white focus:bg-white transition-all leading-relaxed"
            />

            {errorMsg && (
              <div className="flex items-center gap-1.5 text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Analyze Action Button */}
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={isAnalyzing || !rawText.trim()}
                className="w-full sm:w-auto h-11 sm:h-10 px-5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 active:scale-95 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAnalyzing ? 'Analyzing Notice...' : 'Analyze Notice'}</span>
              </button>
            </div>
          </div>

          {/* Parsed Output / Editable Preview Cards */}
          {parsedCards.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-slate-200/80">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600" />
                    Detected Tasks ({parsedCards.length})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Review and customize details before adding to the calendar
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddBlankCard}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-indigo-50 px-2.5 py-1 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Another Task</span>
                </button>
              </div>

              {/* Cards List */}
              <div className="space-y-3">
                {parsedCards.map((card, idx) => (
                  <div
                    key={card.id}
                    className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-3"
                  >
                    {/* Top Row: Task Index + Remove */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-700 bg-indigo-100/80 px-2 py-0.5 rounded">
                        Task #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCard(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                        title="Remove task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Title Input */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        Task Title
                      </label>
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) =>
                          handleUpdateCard(idx, { title: e.target.value })
                        }
                        className="w-full px-3 py-1.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-semibold"
                      />
                    </div>

                    {/* Grid of Inputs: Category, Target Date, Time */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      {/* Category */}
                      <div>
                        <label className="font-bold text-slate-600 block mb-1">
                          Category
                        </label>
                        <select
                          value={card.category}
                          onChange={(e) =>
                            handleUpdateCard(idx, {
                              category: e.target.value as TaskCategory,
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="CLASS">CLASS</option>
                          <option value="SUBMISSION">SUBMISSION</option>
                          <option value="EXAM">EXAM</option>
                          <option value="EVENT">EVENT</option>
                        </select>
                      </div>

                      {/* Target Date */}
                      <div>
                        <label className="font-bold text-slate-600 block mb-1 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          Date (YYYY-MM-DD)
                        </label>
                        <input
                          type="date"
                          value={card.targetDate}
                          onChange={(e) =>
                            handleUpdateCard(idx, { targetDate: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono"
                        />
                      </div>

                      {/* Time */}
                      <div>
                        <label className="font-bold text-slate-600 block mb-1 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          Time
                        </label>
                        <input
                          type="text"
                          value={card.time}
                          onChange={(e) =>
                            handleUpdateCard(idx, { time: e.target.value })
                          }
                          placeholder="09:30 AM"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono"
                        />
                      </div>
                    </div>

                    {/* Audience Configuration */}
                    <div className="p-3 bg-white rounded-lg border border-slate-200/90 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-indigo-600" />
                          Target Audience
                        </label>

                        {/* Audience Type Radio / Toggle */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateCard(idx, { audienceType: 'ALL' })
                            }
                            className={`px-2.5 py-0.5 rounded text-xs font-semibold transition-colors ${
                              card.audienceType === 'ALL'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            All Students
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateCard(idx, {
                                audienceType: 'RANGE',
                                rollStart: card.rollStart ?? 1,
                                rollEnd: card.rollEnd ?? 50,
                              })
                            }
                            className={`px-2.5 py-0.5 rounded text-xs font-semibold transition-colors ${
                              card.audienceType === 'RANGE'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            Roll Range
                          </button>
                        </div>
                      </div>

                      {/* Roll Range Fields */}
                      {card.audienceType === 'RANGE' && (
                        <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                          <div>
                            <label className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                              Roll Start
                            </label>
                            <input
                              type="number"
                              min="1"
                              max="999"
                              value={card.rollStart ?? ''}
                              onChange={(e) =>
                                handleUpdateCard(idx, {
                                  rollStart: parseInt(e.target.value, 10) || 0,
                                })
                              }
                              className="w-full px-2.5 py-1 border border-slate-300 rounded-md font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                              Roll End
                            </label>
                            <input
                              type="number"
                              min="1"
                              max="999"
                              value={card.rollEnd ?? ''}
                              onChange={(e) =>
                                handleUpdateCard(idx, {
                                  rollEnd: parseInt(e.target.value, 10) || 0,
                                })
                              }
                              className="w-full px-2.5 py-1 border border-slate-300 rounded-md font-mono"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-11 sm:h-10 px-4 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 active:scale-95 font-semibold text-xs sm:text-sm transition-all"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handlePublish}
            disabled={parsedCards.length === 0}
            className="h-11 sm:h-10 px-5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white active:scale-95 font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-all flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>
              Publish to Calendar ({parsedCards.length})
            </span>
          </button>
        </div>

      </div>
    </div>
  );
}
