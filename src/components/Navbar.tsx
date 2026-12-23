import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  Calendar,
  GraduationCap,
  Plus,
  X,
  Edit2,
  Check,
  User,
} from 'lucide-react';

interface NavbarProps {
  rollNumber: number | null;
  onRollNumberChange: (roll: number | null) => void;
  onPostNoticeClick?: () => void;
}

const STORAGE_KEY = 'campussync_roll_number';

export function Navbar({
  rollNumber,
  onRollNumberChange,
  onPostNoticeClick,
}: NavbarProps) {
  const [inputValue, setInputValue] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const todayFormatted = format(new Date(), 'EEEE, MMMM d, yyyy');

  // Sync input value whenever rollNumber prop changes
  useEffect(() => {
    if (rollNumber !== null && rollNumber !== undefined) {
      setInputValue(rollNumber.toString());
      setIsEditing(false);
    } else {
      setInputValue('');
    }
  }, [rollNumber]);

  const handleApply = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const parsed = parseInt(inputValue.trim(), 10);
    if (!isNaN(parsed) && parsed > 0) {
      localStorage.setItem(STORAGE_KEY, parsed.toString());
      onRollNumberChange(parsed);
      setIsEditing(false);
    } else if (inputValue.trim() === '') {
      handleClear();
    }
  };

  const handleClear = () => {
    localStorage.removeItem(STORAGE_KEY);
    setInputValue('');
    onRollNumberChange(null);
    setIsEditing(false);
  };

  const handleQuickSelect = (roll: number) => {
    localStorage.setItem(STORAGE_KEY, roll.toString());
    setInputValue(roll.toString());
    onRollNumberChange(roll);
    setIsEditing(false);
  };

  return (
    <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        {/* Responsive Container: Single row on md+, stacked 2 rows on mobile */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          
          {/* Row 1 (Mobile): Logo + Title & Date (left), "+ Post Notice" (right on mobile) */}
          <div className="flex items-center justify-between gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-100 shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold tracking-tight text-slate-900 truncate">
                    CampusSync
                  </span>
                  <span className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-semibold tracking-wide bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100 shrink-0">
                    Smart Notice Hub
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium truncate">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{todayFormatted}</span>
                </div>
              </div>
            </div>

            {/* Mobile "+ Post Notice" button (Row 1) */}
            <div className="md:hidden shrink-0">
              <button
                type="button"
                onClick={onPostNoticeClick}
                className="h-11 px-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm transition-all whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>+ Post Notice</span>
              </button>
            </div>
          </div>

          {/* Row 2 (Mobile) / Right side (Desktop): Roll Number Input / Active Pill + Desktop "+ Post Notice" */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            {/* Roll Number Input / Active Pill Widget */}
            {rollNumber !== null && !isEditing ? (
              // Active State: Pill with Edit/Clear
              <div className="flex items-center justify-between sm:justify-start gap-2 h-11 md:h-10 px-3.5 bg-indigo-50/90 border border-indigo-200/90 rounded-xl text-xs md:text-sm shadow-xs w-full sm:w-auto">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="text-slate-600">Active:</span>
                  <span className="font-bold text-indigo-900 bg-white px-2 py-0.5 rounded-md border border-indigo-200 shadow-2xs">
                    Roll #{rollNumber}
                  </span>
                </div>

                <div className="flex items-center gap-1 ml-auto sm:ml-1">
                  <button
                    type="button"
                    title="Edit Roll Number"
                    onClick={() => setIsEditing(true)}
                    className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Clear Roll Number"
                    onClick={handleClear}
                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              // Inactive / Editing State: 44px full-width input on mobile
              <form
                onSubmit={handleApply}
                className="flex items-center gap-2 w-full sm:w-auto"
              >
                <div className="relative flex-1 sm:w-44">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="number"
                    min="1"
                    max="999"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Enter Roll No..."
                    className="w-full h-11 md:h-10 pl-9 pr-3 text-sm bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="h-11 md:h-10 px-4 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs md:text-sm font-semibold rounded-xl transition-all shadow-xs shrink-0 flex items-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  <span>Apply</span>
                </button>

                {isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setInputValue(rollNumber !== null ? rollNumber.toString() : '');
                    }}
                    className="h-11 md:h-10 px-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors shrink-0 text-xs"
                  >
                    Cancel
                  </button>
                )}
              </form>
            )}

            {/* Quick Test Switcher Presets (Roll 17 & Roll 28) */}
            <div className="flex items-center gap-1 justify-center sm:justify-start shrink-0">
              <span className="text-[11px] text-slate-400 font-medium hidden lg:inline-block">
                Quick:
              </span>
              <button
                type="button"
                onClick={() => handleQuickSelect(17)}
                className={`h-8 px-2.5 rounded-lg text-xs font-semibold transition-all ${
                  rollNumber === 17
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
                title="Select Roll #17 (Outside 25-39)"
              >
                #17
              </button>
              <button
                type="button"
                onClick={() => handleQuickSelect(28)}
                className={`h-8 px-2.5 rounded-lg text-xs font-semibold transition-all ${
                  rollNumber === 28
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
                title="Select Roll #28 (Inside 25-39)"
              >
                #28
              </button>
            </div>

            {/* Desktop "+ Post Notice" Button (Row 1 on Desktop) */}
            <div className="hidden md:block shrink-0">
              <button
                type="button"
                onClick={onPostNoticeClick}
                className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs md:text-sm font-semibold rounded-xl flex items-center gap-1.5 shadow-sm shadow-indigo-100 transition-all whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>+ Post Notice</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}
