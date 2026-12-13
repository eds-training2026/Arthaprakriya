import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowRight, ChevronLeft, Check, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabaseClient';

interface QuizAnswers {
  background: string;
  interest: string;
  goal: 'admissions' | 'exams' | 'both' | '';
  requirement: string;
}

const QUESTIONS = [
  {
    key: 'background' as const,
    title: 'Your Educational Background',
    prompt: 'Where are you currently in your academic journey?',
    options: [
      { label: 'High School / 12th Grade', value: 'High School / 12th Grade' },
      { label: 'Undergraduate Student', value: 'Undergraduate Student' },
      { label: 'Graduate / MBA Aspirant', value: 'Graduate / MBA Aspirant' },
      { label: 'Entrance Exam Aspirant', value: 'Entrance Exam Aspirant' },
    ],
  },
  {
    key: 'interest' as const,
    title: 'Degree Stream',
    prompt: 'Which degree stream are you targeting?',
    options: [
      { label: 'Engineering (B.Tech, M.Tech)', value: 'Engineering' },
      { label: 'Management (MBA, BBA)', value: 'Management' },
      { label: 'Medical (MBBS, BDS, BAMS)', value: 'Medical' },
      { label: 'Pharmacy (B.Pharm, D.Pharm)', value: 'Pharmacy' },
    ],
  },
  {
    key: 'goal' as const,
    title: 'Your Primary Goal',
    prompt: 'What kind of support are you looking for right now?',
    options: [
      { label: 'College Shortlisting & Admissions', value: 'admissions' },
      { label: 'Entrance Exams & Mock GD/PI', value: 'exams' },
      { label: 'Both Admissions & Exam Guidance', value: 'both' },
    ],
  },
  {
    key: 'requirement' as const,
    title: 'Preferred Support',
    prompt: 'What matters most to you right now?',
    options: [
      { label: '1-on-1 Counsellor Guidance', value: '1-on-1 Counsellor Guidance' },
      { label: 'Top Ranked & State-wise Colleges', value: 'Top Ranked & State-wise Colleges' },
      { label: 'Fees, Placements & Scholarships', value: 'Fees, Placements & Scholarships' },
    ],
  },
];

const VISITOR_STORAGE_KEY = 'arthaprakriya_quick_quiz_visitor';

export const QuickQuestionsPopup: React.FC = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [answers, setAnswers] = useState<QuizAnswers>({
    background: '',
    interest: '',
    goal: '',
    requirement: '',
  });
  const [recommendedColleges, setRecommendedColleges] = useState<any[]>([]);

  useEffect(() => {
    const handleOpenEvent = () => {
      setStep(0);
      setShowResults(false);
      setIsOpen(true);
    };
    window.addEventListener('open-quick-questions', handleOpenEvent);
    return () => window.removeEventListener('open-quick-questions', handleOpenEvent);
  }, []);

  const markDismissed = () => {
    localStorage.setItem(VISITOR_STORAGE_KEY, 'true');
    if (user?.id) {
      localStorage.setItem(`arthaprakriya_quick_quiz_user_${user.id}`, 'true');
    }
    setIsOpen(false);
  };

  const buildRecommendations = async (finalAnswers: QuizAnswers) => {
    setLoadingRecs(true);
    setShowResults(true);
    localStorage.setItem(VISITOR_STORAGE_KEY, 'true');
    if (user?.id) {
      localStorage.setItem(`arthaprakriya_quick_quiz_user_${user.id}`, 'true');
    }

    try {
      const collegesRes = await supabase
        .from('colleges')
        .select('id, name, category, city, state, is_published')
        .eq('is_published', true)
        .limit(12);

      if (collegesRes.error) throw collegesRes.error;
      const allColleges = collegesRes.data || [];

      const interestLower = finalAnswers.interest.toLowerCase();
      const matchedColleges = allColleges.filter(
        (c) =>
          (c.category || '').toLowerCase().includes(interestLower) ||
          (c.name || '').toLowerCase().includes(interestLower)
      );
      setRecommendedColleges((matchedColleges.length > 0 ? matchedColleges : allColleges).slice(0, 3));
    } catch {
      setRecommendedColleges([]);
    } finally {
      setLoadingRecs(false);
    }
  };

  const handleSelectOption = (value: string) => {
    const currentKey = QUESTIONS[step].key;
    setAnswers((prev) => ({ ...prev, [currentKey]: value } as QuizAnswers));
  };

  const handleNext = () => {
    const currentKey = QUESTIONS[step].key;
    const currentVal = answers[currentKey];
    if (!currentVal) return;

    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      buildRecommendations(answers);
    }
  };

  const handleReset = () => {
    setAnswers({ background: '', interest: '', goal: '', requirement: '' });
    setStep(0);
    setShowResults(false);
  };

  if (!isOpen) return null;

  const currentQuestion = QUESTIONS[step];
  const currentSelected = answers[currentQuestion.key];

  const getPathHeadline = () => {
    if (answers.goal === 'exams') return `Entrance Exams & Prep — ${answers.interest}`;
    if (answers.goal === 'admissions') return `College Admissions — ${answers.interest}`;
    return `Admissions & Exam Guidance — ${answers.interest}`;
  };

  const getNextSteps = () => {
    const steps: string[] = [];
    if (answers.goal === 'admissions' || answers.goal === 'both') {
      steps.push(`Compare top ${answers.interest} partner colleges, fees, and placement records.`);
    }
    if (answers.goal === 'exams' || answers.goal === 'both') {
      steps.push(`Check upcoming ${answers.interest} exam dates, alerts, and mock GD/PI sessions.`);
    }
    steps.push('Book a free 1-on-1 callback with a verified academic counsellor.');
    return steps;
  };

  return (
    <div
      role="dialog"
      aria-label="Quick Education Guidance Quiz"
      className="fixed top-20 inset-x-4 sm:inset-x-auto sm:top-24 sm:right-6 z-40 sm:w-[390px] max-h-[calc(100vh-6.5rem)] overflow-y-auto bg-white border border-black p-5 sm:p-6 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5E7EB]">
        <div>
          <span className="eyebrow text-xs uppercase tracking-wider block">
            {showResults ? 'Personalized Match' : `Quick Questions · 0${step + 1}/0${QUESTIONS.length}`}
          </span>
          <h3 className="text-base font-bold text-black mt-0.5">
            {showResults ? 'Recommended Path' : currentQuestion.title}
          </h3>
        </div>
        <button
          type="button"
          onClick={markDismissed}
          aria-label="Close quick questions popup"
          className="p-2 border border-[#E5E7EB] text-black hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {!showResults ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-[#4B5563] leading-snug">{currentQuestion.prompt}</p>

          <div className="flex flex-col gap-2">
            {currentQuestion.options.map(({ label, value }) => {
              const isSelected = currentSelected === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleSelectOption(value)}
                  className={`w-full text-left px-4 py-3 border transition-colors flex items-center justify-between gap-3 min-h-[44px] text-xs font-medium ${
                    isSelected
                      ? 'bg-black text-white border-black'
                      : 'bg-[#F5F5F5] text-black border-[#E5E7EB] hover:border-black'
                  }`}
                >
                  <span>{label}</span>
                  {isSelected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB]">
            <div className="flex items-center gap-3">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="text-xs font-medium text-black hover:text-[#DC2626] flex items-center gap-1 min-h-[40px]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back</span>
                </button>
              )}
              <button
                type="button"
                onClick={markDismissed}
                className="text-xs font-medium text-[#4B5563] hover:text-[#DC2626] min-h-[40px]"
              >
                Skip for now
              </button>
            </div>

            <button
              type="button"
              onClick={handleNext}
              disabled={!currentSelected}
              className="button text-xs py-2.5 px-5 disabled:opacity-40 disabled:cursor-not-allowed min-h-[40px]"
            >
              <span>{step === QUESTIONS.length - 1 ? 'See Results' : 'Next'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="p-3.5 bg-[#F5F5F5] border border-[#E5E7EB] flex flex-col gap-1">
            <div className="text-xs font-bold text-black">{getPathHeadline()}</div>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              {answers.background} · {answers.requirement}
            </p>
          </div>

          {loadingRecs ? (
            <div className="py-6 text-center text-xs text-[#4B5563]">
              Finding matched recommendations...
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {recommendedColleges.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="eyebrow text-[11px] uppercase tracking-wider">Recommended Colleges</span>
                  <div className="space-y-2">
                    {recommendedColleges.map((college) => (
                      <Link
                        key={college.id}
                        to={`/colleges/${college.id}`}
                        onClick={() => setIsOpen(false)}
                        className="block p-3 bg-white border border-[#E5E7EB] hover:border-[#DC2626] transition-colors"
                      >
                        <div className="text-xs font-bold text-black line-clamp-1">{college.name}</div>
                        <div className="text-xs text-[#4B5563] mt-0.5">
                          {college.category} · {[college.city, college.state].filter(Boolean).join(', ') || 'India'}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-3.5 bg-[#F5F5F5] border border-[#E5E7EB] flex flex-col gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-black">
                  Suggested Next Steps
                </span>
                <ul className="space-y-1.5">
                  {getNextSteps().map((item, idx) => (
                    <li key={idx} className="text-xs text-[#4B5563] leading-snug">
                      0{idx + 1}. {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 pt-2 border-t border-[#E5E7EB]">
            <div className="grid grid-cols-2 gap-2">
              <Link
                to={`/colleges?category=${encodeURIComponent(answers.interest || '')}`}
                onClick={() => setIsOpen(false)}
                className="button text-xs py-2.5 px-3 min-h-[40px]"
              >
                <span className="truncate">View Colleges</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/contact#callback"
                onClick={() => setIsOpen(false)}
                className="button button--outline text-xs py-2.5 px-3 min-h-[40px]"
              >
                Free Callback
              </Link>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-[#4B5563] hover:text-[#DC2626] flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Retake Questions</span>
              </button>
              <button
                type="button"
                onClick={markDismissed}
                className="text-xs font-medium text-[#4B5563] hover:text-black"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
