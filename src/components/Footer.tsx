import React from 'react';
import { Send } from 'lucide-react';
import { ActivePage } from '../types';
import { SectionVisibility } from '../services/firebase';
import { isPageVisible } from '../config/visibilityRegistry';

interface FooterProps {
  onNavigate: (page: ActivePage) => void;
  sectionVisibility?: Partial<SectionVisibility>;
  telegramBotLink?: string;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  sectionVisibility,
  telegramBotLink = 'http://t.me/Daleelak_AlJamaei_bot',
}) => {
  const academicLinks = [
    { label: 'الصفحة الرئيسية', page: 'main' as const },
    { label: 'رحلتك في الطب', page: 'journey' as const },
    { label: 'بنك الأسئلة MCQ', page: 'mcq' as const },
    { label: 'المواد الدراسية', page: 'subjects' as const },
    { label: 'جدول المحاضرات', page: 'schedule' as const },
  ].filter((item) => isPageVisible(item.page, sectionVisibility));

  const resourceLinks = [
    { label: 'المصادر والمكتبة', page: 'resources' as const },
    { label: 'فهرس المصطلحات الطبية', page: 'dictionary' as const },
    { label: 'المكتبة المرئية', page: 'videos' as const },
    { label: 'المقالات والأخبار', page: 'articles' as const },
    { label: 'حاسبة GPA', page: 'gpa' as const },
    { label: 'مؤقت التركيز', page: 'pomodoro' as const },
    { label: 'جمعية INNOVA', page: 'innova' as const },
    { label: 'معلومات الكلية', page: 'college' as const },
  ].filter((item) => isPageVisible(item.page, sectionVisibility));

  return (
    <footer className="mt-10 border-t border-[#E3EDF0] bg-white text-[#5C6F7E] py-8 px-4 sm:px-6">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 text-right">
          {/* Brand */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F6FAFB] border border-[#E3EDF0] flex items-center justify-center p-1 overflow-hidden">
                <img
                  src="/assets/aistudio/______________42663aaf.svg"
                  alt="دليلك الجامعي"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#071A3D] leading-tight">دليلك الجامعي</h3>
                <p className="text-[11px] text-slate-500">كلية الطب — جامعة وادي النيل</p>
              </div>
            </div>
            <p className="text-xs text-[#5C6F7E] leading-relaxed max-w-md">
              منصة أكاديمية شاملة تساعد طلاب الطب على تنظيم المحاضرات، متابعة المقررات، ومراجعة بنك الأسئلة في بيئة رقمية هادئة ومنظمة.
            </p>
            {sectionVisibility?.telegramCard !== false && (
              <a
                href={telegramBotLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F1F6F8] hover:bg-[#EAF7F7] text-[#071A3D] font-bold text-xs border border-[#E3EDF0] transition-colors"
              >
                <Send className="w-3.5 h-3.5 rotate-180 text-[#16958E]" />
                <span>بوت التلجرام: @Daleelak_AlJamaei_bot</span>
              </a>
            )}
          </div>

          {/* Academic Links */}
          {academicLinks.length > 0 && (
            <div>
              <h4 className="font-extrabold text-[#071A3D] text-xs mb-3">أقسام المنصة</h4>
              <ul className="space-y-2 text-xs font-semibold">
                {academicLinks.map((item) => (
                  <li key={item.page}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.page)}
                      className="hover:text-[#16958E] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Resources & Info */}
          {resourceLinks.length > 0 && (
            <div>
              <h4 className="font-extrabold text-[#071A3D] text-xs mb-3">مراجع ومعلومات</h4>
              <ul className="space-y-2 text-xs font-semibold">
                {resourceLinks.map((item) => (
                  <li key={item.page}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.page)}
                      className="hover:text-[#16958E] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="pt-5 border-t border-[#EEF4F6] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} دليلك الجامعي — جميع الحقوق محفوظة لطلاب جامعة وادي النيل.</p>
          <p className="font-mono">Daleelak AlJamaei</p>
        </div>
      </div>
    </footer>
  );
};
