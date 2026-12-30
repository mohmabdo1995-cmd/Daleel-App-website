import React, { useState, useEffect, useRef } from 'react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Sliders,
  Flame,
  Coffee,
  Brain,
  Bell,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PageHero } from './common/PageHero';
import { APP_ILLUSTRATIONS } from '../assets/illustrations';
import { useAuth } from '../contexts/AuthContext';
import { NotificationService } from '../services/notifications';

interface FocusTimerPageProps {
  onBack: () => void;
}

interface PresetOption {
  id: string;
  label: string;
  sublabel: string;
  work: number;
  brk: number;
}

const FOCUS_HISTORY_KEY = 'daleelak_focus_sessions_today_v1';

function loadTodaySessions(): { date: string; count: number; minutes: number } {
  const today = new Date().toISOString().split('T')[0];
  try {
    const raw = localStorage.getItem(FOCUS_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { date?: string; count?: number; minutes?: number };
      if (parsed.date === today) {
        return {
          date: today,
          count: Math.max(0, Number(parsed.count) || 0),
          minutes: Math.max(0, Number(parsed.minutes) || 0),
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { date: today, count: 0, minutes: 0 };
}

function saveTodaySessions(stats: { date: string; count: number; minutes: number }) {
  try {
    localStorage.setItem(FOCUS_HISTORY_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage errors
  }
}

export const FocusTimerPage: React.FC<FocusTimerPageProps> = ({ onBack }) => {
  const { preferences, isAuthenticated, openProfileModal } = useAuth();

  const defaultWork = preferences.pomodoroWorkMinutes || 25;
  const defaultBreak = preferences.pomodoroBreakMinutes || 5;

  const [workMinutes, setWorkMinutes] = useState<number>(defaultWork);
  const [breakMinutes, setBreakMinutes] = useState<number>(defaultBreak);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [secondsLeft, setSecondsLeft] = useState<number>(defaultWork * 60);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [completionBanner, setCompletionBanner] = useState<string | null>(null);
  const [todayStats, setTodayStats] = useState(() => loadTodaySessions());
  const [notifStatus, setNotifStatus] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  const targetEndTimeRef = useRef<number | null>(null);

  const presets: PresetOption[] = [
    { id: 'classic', label: '25 / 5', sublabel: 'كلاسيكي', work: 25, brk: 5 },
    { id: 'deep', label: '50 / 10', sublabel: 'تركيز عميق', work: 50, brk: 10 },
    { id: 'sprint', label: '15 / 3', sublabel: 'مراجعة سريعة', work: 15, brk: 3 },
  ];

  useEffect(() => {
    if (!isActive) {
      setWorkMinutes(defaultWork);
      setBreakMinutes(defaultBreak);
      setSecondsLeft((mode === 'work' ? defaultWork : defaultBreak) * 60);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultWork, defaultBreak]);

  useEffect(() => {
    if (!isActive) {
      targetEndTimeRef.current = null;
      return;
    }

    if (!targetEndTimeRef.current) {
      targetEndTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    const checkTime = () => {
      if (!targetEndTimeRef.current) return;
      const remaining = Math.max(0, Math.ceil((targetEndTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (remaining === 0) {
        setIsActive(false);
        targetEndTimeRef.current = null;
        confetti({ particleCount: 80, spread: 80 });

        if (mode === 'work') {
          const today = new Date().toISOString().split('T')[0];
          setTodayStats((prev) => {
            const base = prev.date === today ? prev : { date: today, count: 0, minutes: 0 };
            const updated = {
              date: today,
              count: base.count + 1,
              minutes: base.minutes + workMinutes,
            };
            saveTodaySessions(updated);
            return updated;
          });
          const msg = `أحسنت! انتهت جلسة التركيز (${workMinutes} دقيقة). استرح الآن لمدة ${breakMinutes} دقيقة.`;
          setCompletionBanner(msg);
          NotificationService.sendNotification('انتهت جلسة التركيز', { body: msg });
          setMode('break');
          setSecondsLeft(breakMinutes * 60);
        } else {
          const msg = `انتهت فترة الاستراحة (${breakMinutes} دقيقة)! حان وقت العودة للمذاكرة.`;
          setCompletionBanner(msg);
          NotificationService.sendNotification('انتهت الاستراحة', { body: msg });
          setMode('work');
          setSecondsLeft(workMinutes * 60);
        }
      }
    };

    const intervalId = window.setInterval(checkTime, 500);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkTime();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isActive, secondsLeft, mode, workMinutes, breakMinutes]);

  const toggleTimer = () => {
    setCompletionBanner(null);
    if (!isActive) {
      targetEndTimeRef.current = Date.now() + secondsLeft * 1000;
      setIsActive(true);
    } else {
      if (targetEndTimeRef.current) {
        const remaining = Math.max(0, Math.ceil((targetEndTimeRef.current - Date.now()) / 1000));
        setSecondsLeft(remaining);
      }
      targetEndTimeRef.current = null;
      setIsActive(false);
    }
  };

  const resetTimer = () => {
    setIsActive(false);
    setCompletionBanner(null);
    targetEndTimeRef.current = null;
    setSecondsLeft((mode === 'work' ? workMinutes : breakMinutes) * 60);
  };

  const switchMode = (nextMode: 'work' | 'break') => {
    setIsActive(false);
    setCompletionBanner(null);
    targetEndTimeRef.current = null;
    setMode(nextMode);
    setSecondsLeft((nextMode === 'work' ? workMinutes : breakMinutes) * 60);
  };

  const applyPreset = (preset: PresetOption) => {
    setIsActive(false);
    setCompletionBanner(null);
    targetEndTimeRef.current = null;
    setWorkMinutes(preset.work);
    setBreakMinutes(preset.brk);
    setMode('work');
    setSecondsLeft(preset.work * 60);
  };

  const requestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const permission = await Notification.requestPermission();
      setNotifStatus(permission);
    } catch {
      // ignore
    }
  };

  const totalSeconds = (mode === 'work' ? workMinutes : breakMinutes) * 60;
  const progressRatio = totalSeconds > 0 ? Math.min(1, Math.max(0, 1 - secondsLeft / totalSeconds)) : 0;
  const ringRadius = 104;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressRatio);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="max-w-[1200px] w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-6">
      <PageHero
        eyebrow="أداة التعلّم اليومي · Pomodoro"
        title="مؤقت التركيز والدراسة"
        subtitle="نظّم جلسات المذاكرة والاستراحة بدقة زمنية عالية دون انحراف عند إغلاق الشاشة أو التنقل بين التطبيقات."
        illustration={APP_ILLUSTRATIONS.focusAlarmClock}
        illustrationAlt="مؤقت التركيز والدراسة"
        tone="coral"
        onBack={onBack}
      />

      {completionBanner && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{completionBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Main Timer Card */}
        <section className="lg:col-span-7 app-card p-6 sm:p-8 flex flex-col items-center justify-center space-y-6">
          {/* Mode Switcher */}
          <div className="w-full max-w-sm flex items-center gap-2 bg-[#F1F6F8] border border-[#E3EDF0] p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => switchMode('work')}
              className={`flex-1 h-10 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'work'
                  ? 'bg-[#071A3D] text-white shadow-xs'
                  : 'text-[#5C6F7E] hover:text-[#071A3D]'
              }`}
            >
              <Brain className="w-4 h-4" />
              <span>مذاكرة ({workMinutes}د)</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode('break')}
              className={`flex-1 h-10 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'break'
                  ? 'bg-[#16958E] text-white shadow-xs'
                  : 'text-[#5C6F7E] hover:text-[#071A3D]'
              }`}
            >
              <Coffee className="w-4 h-4" />
              <span>استراحة ({breakMinutes}د)</span>
            </button>
          </div>

          {/* SVG Progress Ring */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            <svg viewBox="0 0 240 240" className="w-full h-full -rotate-90">
              <circle
                cx="120"
                cy="120"
                r={ringRadius}
                fill="none"
                stroke="#EAF1F4"
                strokeWidth="12"
              />
              <circle
                cx="120"
                cy="120"
                r={ringRadius}
                fill="none"
                stroke={mode === 'work' ? '#071A3D' : '#16958E'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none">
              <span className="text-5xl sm:text-6xl font-black font-mono tabular-nums text-[#071A3D] tracking-wider">
                {formattedTime}
              </span>
              <span
                className={`mt-2 text-xs font-extrabold ${
                  mode === 'work' ? 'text-[#A33648]' : 'text-[#0E6D68]'
                }`}
              >
                {mode === 'work' ? 'وقت التركيز العميق' : 'وقت الاستراحة والتجديد'}
              </span>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="flex items-center justify-center gap-3 w-full max-w-sm">
            <button
              type="button"
              onClick={toggleTimer}
              className={`flex-1 h-12 px-6 rounded-2xl text-sm font-extrabold text-white inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-[0.99] ${
                isActive
                  ? 'bg-[#16958E] hover:bg-[#117973]'
                  : 'bg-[#071A3D] hover:bg-[#16958E]'
              }`}
            >
              {isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              <span>{isActive ? 'إيقاف مؤقت' : 'بدء الجلسة'}</span>
            </button>

            <button
              type="button"
              onClick={resetTimer}
              aria-label="إعادة ضبط المؤقت"
              className="w-12 h-12 rounded-2xl bg-[#F1F6F8] hover:bg-[#E3EDF0] text-[#071A3D] flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* Side Panel: Presets, Stats & Settings */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Today's Focus Stats */}
          <div className="app-card p-5 space-y-4">
            <h2 className="text-sm font-black text-[#071A3D] flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#A33648]" />
              <span>إنجازك اليوم</span>
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#FDE6E9] border border-[#F8C8CE] p-4 text-right">
                <p className="text-[11px] font-bold text-[#A33648]">الجلسات المكتملة</p>
                <p className="text-2xl font-black font-mono tabular-nums text-[#071A3D] mt-1">
                  {todayStats.count}
                </p>
              </div>
              <div className="rounded-2xl bg-[#DBF2EE] border border-[#BFE5DF] p-4 text-right">
                <p className="text-[11px] font-bold text-[#0E6D68]">دقائق التركيز</p>
                <p className="text-2xl font-black font-mono tabular-nums text-[#071A3D] mt-1">
                  {todayStats.minutes}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="app-card p-5 space-y-3">
            <h2 className="text-sm font-black text-[#071A3D] flex items-center gap-2">
              <Timer className="w-4 h-4 text-[#16958E]" />
              <span>أنماط التركيز السريعة</span>
            </h2>
            <div className="grid grid-cols-3 gap-2.5">
              {presets.map((preset) => {
                const selected = workMinutes === preset.work && breakMinutes === preset.brk;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`rounded-2xl border p-3 text-center transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#071A3D] border-[#071A3D] text-white shadow-xs'
                        : 'bg-[#F6FAFB] border-[#E3EDF0] text-[#071A3D] hover:border-[#16958E]/50'
                    }`}
                  >
                    <span className="block text-sm font-black font-mono tabular-nums">
                      {preset.label}
                    </span>
                    <span
                      className={`block text-[10px] font-bold mt-0.5 ${
                        selected ? 'text-[#BCEBFF]' : 'text-[#5C6F7E]'
                      }`}
                    >
                      {preset.sublabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferences & Alerts */}
          <div className="app-card p-5 space-y-3">
            <h2 className="text-sm font-black text-[#071A3D]">التنبيهات والتخصيص</h2>

            {notifStatus === 'default' && (
              <button
                type="button"
                onClick={requestNotifications}
                className="w-full h-10 px-4 rounded-xl bg-[#FAF2DE] hover:bg-[#F5E7C3] border border-[#EDE0BA] text-[#876214] text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Bell className="w-4 h-4" />
                <span>تفعيل إشعارات انتهاء الجلسة</span>
              </button>
            )}

            {notifStatus === 'granted' && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>إشعارات المتصفح مفعّلة عند انتهاء كل جلسة.</span>
              </div>
            )}

            {isAuthenticated && (
              <button
                type="button"
                onClick={openProfileModal}
                className="w-full h-10 px-4 rounded-xl bg-[#F1F6F8] hover:bg-[#E3EDF0] text-[#071A3D] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Sliders className="w-4 h-4 text-[#16958E]" />
                <span>تخصيص المدة الافتراضية من حسابي</span>
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
