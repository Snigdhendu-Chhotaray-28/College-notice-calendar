import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import {
  Send,
  Sparkles,
  CheckCircle2,
  Calendar,
  Clock,
  Undo2,
  AlertCircle,
  MessageSquarePlus,
} from 'lucide-react';
import type { TaskItem } from '../types/task';
import { parseNoticeText } from '../services/noticeParser';

interface QuickMessageInputProps {
  onAddTasks: (tasks: TaskItem[]) => void;
  onUndoLastAdd?: (taskIds: string[]) => void;
}

const EXAMPLE_MESSAGES = [
  {
    label: 'Date + Month ("15 Jan")',
    text: 'Data Structures exam on 15 January 2027 at 10:00 AM for all students in Hall A.',
  },
  {
    label: 'Date Only (Current Month)',
    text: 'Submit assignment report on 28th at 02:30 PM for all students.',
  },
  {
    label: 'Month First ("Feb 10")',
    text: 'Guest lecture on Feb 10 at 11:15 AM in Auditorium for everyone.',
  },
];

export function QuickMessageInput({
  onAddTasks,
  onUndoLastAdd,
}: QuickMessageInputProps) {
  const [message, setMessage] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastAdded, setLastAdded] = useState<TaskItem[]>([]);

  const handleAutoAdd = () => {
    const trimmed = message.trim();
    if (!trimmed) {
      setErrorMsg('Please type or paste a message first.');
      return;
    }

    setErrorMsg(null);
    const parsedTasks = parseNoticeText(trimmed, new Date());

    if (parsedTasks.length === 0) {
      setErrorMsg('Could not detect any task from this message.');
      return;
    }

    onAddTasks(parsedTasks);
    setLastAdded(parsedTasks);
    setMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleAutoAdd();
    }
  };

  const handleUndo = () => {
    if (lastAdded.length > 0 && onUndoLastAdd) {
      onUndoLastAdd(lastAdded.map((t) => t.id));
    }
    setLastAdded([]);
  };

  const currentMonthName = format(new Date(), 'MMMM yyyy');

  return (
    <section className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-slate-200/80 space-y-3">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <MessageSquarePlus className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Quick Add Message to Calendar
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500">
              Paste any notice to auto-add by date &amp; time. Mention a month (e.g.{' '}
              <span className="font-semibold text-slate-700">15 Jan</span>) or just a date (adds to{' '}
              <span className="font-semibold text-indigo-600">{currentMonthName}</span>).
            </p>
          </div>
        </div>

        {/* Example Quick-Fill Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {EXAMPLE_MESSAGES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => {
                setMessage(ex.text);
                setErrorMsg(null);
              }}
              className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 border border-slate-200/70 transition-colors"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input + Submit Row */}
      <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
        <textarea
          rows={2}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder='e.g. "Quiz on 15 January at 10:30 AM" or "Submit report on 28th at 2:00 PM"'
          className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition-all resize-none leading-relaxed"
        />

        <button
          type="button"
          onClick={handleAutoAdd}
          disabled={!message.trim()}
          className="sm:w-44 h-11 sm:h-auto px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 disabled:cursor-not-allowed active:scale-95 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Auto-Add</span>
          <Send className="w-3.5 h-3.5 hidden sm:inline" />
        </button>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="flex items-center gap-1.5 text-xs text-rose-600 bg-rose-50 px-3 py-2 rounded-xl border border-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Instant Confirmation Banner */}
      {lastAdded.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
          <div className="flex items-start sm:items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-bold">
                Added {lastAdded.length} {lastAdded.length === 1 ? 'notice' : 'notices'} to calendar:
              </span>
              {lastAdded.map((task) => {
                let prettyDate = task.targetDate;
                try {
                  prettyDate = format(parseISO(task.targetDate), 'MMM d, yyyy');
                } catch {
                  // fallback
                }
                return (
                  <span
                    key={task.id}
                    className="inline-flex items-center gap-1.5 bg-white px-2 py-0.5 rounded-md border border-emerald-200/90 text-[11px] font-medium text-slate-800"
                  >
                    <span className="font-semibold text-emerald-900 truncate max-w-[160px]">
                      {task.title}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-indigo-700 font-semibold">
                      <Calendar className="w-3 h-3" />
                      {prettyDate}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-slate-600 font-semibold">
                      <Clock className="w-3 h-3" />
                      {task.time}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          {onUndoLastAdd && (
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-rose-700 self-end sm:self-auto shrink-0 transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
