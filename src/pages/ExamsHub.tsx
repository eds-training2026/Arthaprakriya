import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, ExternalLink, ArrowRight, Bell, Award, Users } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

type ExamViewMode = 'directory' | 'result' | 'admission_alert' | 'mock_session';

export const ExamsHub: React.FC = () => {
  const location = useLocation();

  const mode: ExamViewMode = location.pathname.endsWith('/results')
    ? 'result'
    : location.pathname.endsWith('/alerts')
      ? 'admission_alert'
      : location.pathname.endsWith('/mock-sessions')
        ? 'mock_session'
        : 'directory';

  const [exams, setExams] = useState<any[]>([]);
  const [updates, setUpdates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        setLoading(true);
        if (mode === 'directory') {
          const { data } = await supabase.from('entrance_exams').select('*').order('name', { ascending: true });
          if (active) setExams(data || []);
        } else {
          const { data } = await supabase
            .from('exam_updates')
            .select('*')
            .eq('is_published', true)
            .eq('kind', mode)
            .order('created_at', { ascending: false });
          if (active) setUpdates(data || []);
        }
      } catch {
        if (active) {
          setExams([]);
          setUpdates([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, [mode]);

  const tabClass = (active: boolean) =>
    `min-h-[44px] px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
      active ? 'border-[#DC2626] text-black bg-white' : 'border-transparent text-[#4B5563] hover:text-black'
    }`;

  const headingMeta = {
    directory: {
      eyebrow: 'Exams Hub',
      title: 'Entrance Exam Directory',
      lead: 'Key national and state-level entrance examinations accepted by our partner colleges.',
    },
    result: {
      eyebrow: 'Exam Updates',
      title: 'Exam Results & Scorecards',
      lead: 'Official exam result announcements, scorecard release schedules, and counselling cutoffs.',
    },
    admission_alert: {
      eyebrow: 'Exam Updates',
      title: 'Admission Alerts & Deadlines',
      lead: 'Latest application window openings, counselling round timelines, and important notices.',
    },
    mock_session: {
      eyebrow: 'Preparation',
      title: 'Mock GD / PI Sessions',
      lead: 'Live Group Discussion and Personal Interview prep sessions led by admission mentors.',
    },
  }[mode];

  return (
    <div className="bg-white text-black">
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col gap-4">
        <span className="eyebrow text-xs uppercase tracking-wider">{headingMeta.eyebrow}</span>
        <h1>{headingMeta.title}</h1>
        <p className="lead max-w-2xl">{headingMeta.lead}</p>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="border-y border-[#E5E7EB] bg-[#F5F5F5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 flex items-center overflow-x-auto gap-1">
          <Link to="/exams" className={tabClass(mode === 'directory')}>
            Entrance Exams
          </Link>
          <Link to="/exams/results" className={tabClass(mode === 'result')}>
            Results
          </Link>
          <Link to="/exams/alerts" className={tabClass(mode === 'admission_alert')}>
            Admission Alerts
          </Link>
          <Link to="/exams/mock-sessions" className={tabClass(mode === 'mock_session')}>
            Mock GD / PI Sessions
          </Link>
        </div>
      </div>

      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-12">
        {loading ? (
          <div className="py-12 text-sm text-[#4B5563]">Loading updates...</div>
        ) : mode === 'directory' ? (
          exams.length === 0 ? (
            <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-8 text-center flex flex-col items-center gap-3">
              <p className="text-sm text-[#4B5563]">No entrance exams listed yet.</p>
              <Link to="/consultancy" className="button button--outline text-xs min-h-[44px]">
                View Guidance Overview
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {exams.map((exam) => (
                <div key={exam.id} className="bg-white border border-[#E5E7EB] p-6 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="eyebrow text-xs uppercase tracking-wider">
                      {exam.category || 'Entrance Exam'}
                    </span>
                    <h2 className="text-lg font-bold text-black">{exam.name || exam.title}</h2>
                    {exam.exam_date && (
                      <span className="text-xs font-medium text-black tabular-nums flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                        <span>Exam Window: {exam.exam_date}</span>
                      </span>
                    )}
                    <p className="text-sm text-[#4B5563] leading-relaxed">
                      {exam.description || 'Counselling & score cutoff guidance available through our advisors.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-callback-modal'))}
                    className="button button--outline text-xs py-2 px-4 min-h-[40px] w-fit"
                  >
                    Get Exam Guidance
                  </button>
                </div>
              ))}
            </div>
          )
        ) : updates.length === 0 ? (
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-10 text-center flex flex-col items-center gap-3">
            {mode === 'result' && <Award className="w-7 h-7 text-[#DC2626]" aria-hidden="true" />}
            {mode === 'admission_alert' && <Bell className="w-7 h-7 text-[#DC2626]" aria-hidden="true" />}
            {mode === 'mock_session' && <Users className="w-7 h-7 text-[#DC2626]" aria-hidden="true" />}
            <h2 className="text-base font-bold text-black">No Published Updates Yet</h2>
            <p className="text-sm text-[#4B5563] max-w-md">
              Check back soon or request a free counselling callback for upcoming exam timelines.
            </p>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-callback-modal'))}
              className="button text-xs min-h-[44px]"
            >
              Get Free Counselling
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {updates.map((u) => (
              <article
                key={u.id}
                className="bg-white border border-[#E5E7EB] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex flex-col gap-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="eyebrow uppercase tracking-wider">
                      {mode === 'result' ? 'Result' : mode === 'admission_alert' ? 'Admission Alert' : 'Mock GD/PI Session'}
                    </span>
                    {u.event_date && (
                      <span className="inline-flex items-center gap-1 font-semibold text-black bg-[#F5F5F5] border border-[#E5E7EB] px-2.5 py-0.5 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                        <span>
                          {new Date(u.event_date).toLocaleString(undefined, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                      </span>
                    )}
                    {!u.event_date && u.created_at && (
                      <span className="text-[#4B5563] tabular-nums">
                        Posted {new Date(u.created_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-black">{u.title}</h2>
                  {u.body && <p className="text-sm text-[#4B5563] leading-relaxed">{u.body}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {u.link ? (
                    <a
                      href={u.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="button text-xs py-2.5 px-4 min-h-[44px]"
                    >
                      <span>{mode === 'mock_session' ? 'Join / Register' : 'Open Notice'}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('open-callback-modal'))}
                      className="button button--outline text-xs py-2.5 px-4 min-h-[44px]"
                    >
                      <span>{mode === 'mock_session' ? 'Book Session' : 'Ask Advisor'}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
