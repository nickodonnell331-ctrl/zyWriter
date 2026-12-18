"use client";

import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Sparkles,
  CircleHelp,
  RotateCcw,
  UserRound,
  Clock3,
  Layers3,
  Settings2,
  MessageCircle,
  Lightbulb,
} from "lucide-react";
import { profiles, questions } from "@/data";

type Result = {
  status: "correct" | "incorrect";
  selectedIndex: number;
  explanation?: string;
  loading?: boolean;
  source?: "openrouter" | "fallback";
  error?: string;
};

function TutorActivity() {
  const [profileId, setProfileId] = useState("regular");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Result>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const requestIdRef = useRef(0);

  const profile = profiles.find((item) => item.id === profileId) ?? profiles[0];
  const question = questions[questionIndex];
  const currentResult = answers[question.id];
  const progress = Object.keys(answers).length;

  const answerLetters = ["A", "B", "C", "D"];
  const statusText = currentResult?.status === "correct" ? "Correct" : "Not quite";

  const resetQuestionState = (nextIndex: number) => {
    requestIdRef.current += 1;
    setQuestionIndex(nextIndex);
    setSelected(null);
    setExpanded(false);
  };

  const selectProfile = (id: string) => {
    requestIdRef.current += 1;
    setProfileId(id);
    setShowProfileMenu(false);
    setAnswers({});
    setSelected(null);
    setExpanded(false);
    setQuestionIndex(0);
  };

  async function submitAnswer(index: number) {
    if (currentResult?.selectedIndex === index) return;

    // Ignore any in-flight explanation from a previously selected answer.
    const requestId = ++requestIdRef.current;
    setSelected(index);
    if (currentResult) setExpanded(false);

    if (index === question.correctIndex) {
      setAnswers((prev) => ({
        ...prev,
        [question.id]: { status: "correct", selectedIndex: index },
      }));
      return;
    }

    setAnswers((prev) => ({
      ...prev,
      [question.id]: { status: "incorrect", selectedIndex: index, loading: true },
    }));

    try {
      const response = await fetch("/api/tutor/explanation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: {
            name: profile.name,
            experience: profile.tenure,
            completedSets: profile.completedSets,
            conceptsSeen: profile.conceptsSeen,
            learningContext: profile.learningContext,
            teachingApproach: profile.teachingApproach,
          },
          question: question.prompt,
          topic: question.topic,
          choices: question.choices,
          selectedAnswer: `${answerLetters[index]}. ${question.choices[index]}`,
          correctAnswer: `${answerLetters[question.correctIndex]}. ${question.choices[question.correctIndex]}`,
          authoredExplanation:
            question.incorrectExplanations[index] || question.explanation,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Unable to generate an explanation.");
      }

      if (requestId !== requestIdRef.current) return;

      setAnswers((prev) => ({
        ...prev,
        [question.id]: {
          status: "incorrect",
          selectedIndex: index,
          explanation: data.explanation,
          source: "openrouter",
        },
      }));
    } catch (error) {
      if (requestId !== requestIdRef.current) return;

      // The local fallback keeps the prototype usable without a configured API key.
      // It reuses the authored explanation for the selected misconception and is
      // explicitly labelled as a local demo explanation in the UI.
      setAnswers((prev) => ({
        ...prev,
        [question.id]: {
          status: "incorrect",
          selectedIndex: index,
          explanation:
            question.incorrectExplanations[index] || question.explanation,
          source: "fallback",
          error: error instanceof Error ? error.message : "AI service unavailable.",
        },
      }));
    }
  }

  const resetAll = () => {
    requestIdRef.current += 1;
    setAnswers({});
    setSelected(null);
    setExpanded(false);
    setQuestionIndex(0);
  };

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-[#25282d]">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark"><BookOpen size={17} strokeWidth={2.2} /></div>
          <span className="brand-name">zybooks</span>
          <span className="brand-divider" />
          <span className="product-name">Question sets</span>
        </div>
        <div className="topbar-right">
          <span className="prototype-pill"><span /> AI TUTOR PROTOTYPE</span>
          <button className="icon-button" onClick={() => setShowSettings(!showSettings)} aria-label="Prototype settings">
            <Settings2 size={18} />
          </button>
          <div className="avatar-small">{profile.initials}</div>
        </div>
      </header>

      <main className="page-shell">
        <div className="breadcrumb">
          <span>Computer science</span><ChevronRight size={14} /><span>Chapter 5</span><ChevronRight size={14} /><strong>Participation activities</strong>
        </div>

        <div className="page-heading">
          <div>
            <div className="eyebrow">ACTIVE READING · CHAPTER 5</div>
            <h1>Loops and iteration</h1>
            <p>Practice tracing code and understanding how loops execute.</p>
          </div>
          <div className="progress-card">
            <div className="progress-label"><span>YOUR PROGRESS</span><strong>{progress} / {questions.length}</strong></div>
            <div className="progress-track"><div style={{ width: `${(progress / questions.length) * 100}%` }} /></div>
            <span className="progress-sub">Questions attempted</span>
          </div>
        </div>

        {showSettings && (
          <div className="settings-note">
            <Sparkles size={16} /> Prototype mode: incorrect answers call OpenRouter. Correct answers use the authored explanation. API keys stay on the server.
          </div>
        )}

        <section className="profile-strip">
          <div className="profile-strip-icon"><UserRound size={18} /></div>
          <div className="profile-meta">
            <span className="profile-label">PREVIEW AS STUDENT</span>
            <strong>{profile.name}</strong>
            <span>{profile.role} <i>·</i> {profile.tenure}</span>
          </div>
          <div className="profile-switch-wrap">
            <button className="profile-switch" onClick={() => setShowProfileMenu(!showProfileMenu)}>
              Switch profile <ChevronDown size={15} />
            </button>
            {showProfileMenu && (
              <div className="profile-menu">
                {profiles.map((item) => (
                  <button key={item.id} className={`profile-menu-item ${item.id === profileId ? "active" : ""}`} onClick={() => selectProfile(item.id)}>
                    <span className={`profile-avatar ${item.accent}`}>{item.initials}</span>
                    <span><strong>{item.name}</strong><small>{item.role} · {item.completedSets} sets</small></span>
                    {item.id === profileId && <Check size={15} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="workspace">
          <section className="question-card">
            <div className="activity-header">
              <div className="activity-type"><span className="activity-line" /><span>PARTICIPATION<br />ACTIVITY</span></div>
              <div className="activity-title">{question.section}</div>
              <div className="activity-actions"><span className="question-count">QUESTION {questionIndex + 1} OF {questions.length}</span><button className="dots-button">···</button></div>
            </div>

            <div className="question-content">
              <div className="question-number">{questionIndex + 1})</div>
              <div className="question-main">
                <h2>{question.prompt}</h2>
                {question.code && <pre className="code-block"><code>{question.code}</code></pre>}
                <div className="answer-list">
                  {question.choices.map((choice, index) => {
                    const isSelected = currentResult?.selectedIndex === index || (!currentResult && selected === index);
                    const isCorrect = index === question.correctIndex;
                    const showCorrect = currentResult && isCorrect;
                    const showWrong = currentResult?.status === "incorrect" && isSelected;
                    return (
                      <button
                        key={choice}
                        className={`answer-option ${isSelected ? "selected" : ""} ${showCorrect ? "answer-correct" : ""} ${showWrong ? "answer-wrong" : ""}`}
                        onClick={() => submitAnswer(index)}
                        aria-pressed={isSelected}
                      >
                        <span className="radio-indicator">
                          {showCorrect ? <Check size={14} /> : showWrong ? <X size={14} /> : <span />}
                        </span>
                        <span className="answer-letter">{answerLetters[index]}.</span>
                        <span className="answer-text">{choice}</span>
                        {showCorrect && <span className="answer-tag">CORRECT ANSWER</span>}
                        {showWrong && <span className="answer-tag wrong-tag">YOUR ANSWER</span>}
                      </button>
                    );
                  })}
                </div>
                {!currentResult && (
                  <div className="question-footnote"><CircleHelp size={14} /> {currentResult ? "Select a different answer to try again." : "Select an answer to see feedback. This activity is for practice, not a grade."}</div>
                )}
                {currentResult && (
                  <div className={`feedback-panel ${currentResult.status}`}>
                    <div className="feedback-heading">
                      <span className="feedback-status-icon">{currentResult.status === "correct" ? <Check size={17} /> : <X size={17} />}</span>
                      <strong>{statusText}</strong>
                      <span className="feedback-context">{currentResult.status === "correct" ? "Nice work — keep going." : "That's not the right answer. You can learn from this."}</span>
                    </div>
                    <button className="explain-toggle" onClick={() => setExpanded(!expanded)}>
                      <span><Sparkles size={16} /> Explain more</span>
                      <ChevronDown size={17} className={expanded ? "rotate" : ""} />
                    </button>
                    {expanded && (
                      <div className="explanation-content">
                        {currentResult.status === "incorrect" ? (
                          currentResult.loading ? (
                            <div className="loading-explanation"><span className="spinner" /> <span>Preparing an explanation for {profile.name.split(" ")[0]}…</span></div>
                          ) : (
                            <>
                              <div className="explanation-source"><Sparkles size={13} /> {currentResult.source === "openrouter" ? "PERSONALIZED AI EXPLANATION" : "LOCAL DEMO EXPLANATION"}
                                {currentResult.source === "fallback" && <span className="fallback-label">API unavailable</span>}
                              </div>
                              <div className="markdown-body"><ReactMarkdown>{currentResult.explanation || ""}</ReactMarkdown></div>
                              {currentResult.error && <p className="fallback-note">OpenRouter note: {currentResult.error}</p>}
                            </>
                          )
                        ) : (
                          <div className="markdown-body"><ReactMarkdown>{question.explanation}</ReactMarkdown></div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="question-card-footer">
              <button className="text-button" onClick={resetAll}><RotateCcw size={14} /> Reset activity</button>
              <div className="question-navigation">
                <button className="nav-button" onClick={() => resetQuestionState(Math.max(0, questionIndex - 1))} disabled={questionIndex === 0}><ChevronLeft size={16} /> Previous</button>
                <button className="next-button" onClick={() => resetQuestionState(Math.min(questions.length - 1, questionIndex + 1))} disabled={questionIndex === questions.length - 1}>Next question <ChevronRight size={16} /></button>
              </div>
            </div>
          </section>

          <aside className="right-rail">
            <div className="rail-card tutor-card">
              <div className="rail-card-heading">
                <div className="tutor-icon"><Sparkles size={17} /></div>
                <div><strong>AI learning companion</strong><span>Context-aware support</span></div>
                <span className="online-dot" />
              </div>
              <p className="tutor-intro">Get help understanding this question. The tutor adapts its explanations to the learner&apos;s experience.</p>
              <div className="tutor-context">
                <div className="context-row"><span>Learning level</span><strong>{profile.level}</strong></div>
                <div className="context-row"><span>Completed activities</span><strong>{profile.completedSets}</strong></div>
                <div className="context-row"><span>Prior topics</span><strong>{profile.conceptsSeen.length || "None yet"}</strong></div>
              </div>
              <div className="tutor-note"><Lightbulb size={15} /><span>Hints are designed to guide thinking, not give away the answer.</span></div>
            </div>

            <div className="rail-card learner-card">
              <div className="rail-section-title"><Layers3 size={15} /> LEARNER CONTEXT</div>
              <p>{profile.learningContext}</p>
              <div className="context-tags">
                {profile.conceptsSeen.length ? profile.conceptsSeen.map((topic) => <span key={topic}>{topic}</span>) : <span className="muted-tag">No prior topics</span>}
              </div>
            </div>

            <div className="rail-card how-card">
              <div className="rail-section-title"><MessageCircle size={15} /> PROTOTYPE BEHAVIOR</div>
              <div className="behavior-item"><span className="behavior-dot green" /><div><strong>Correct answer</strong><span>Positive confirmation + authored explanation on demand.</span></div></div>
              <div className="behavior-item"><span className="behavior-dot red" /><div><strong>Incorrect answer</strong><span>Brief feedback first; personalized AI explanation stays collapsed.</span></div></div>
              <div className="behavior-item"><span className="behavior-dot blue" /><div><strong>Explain more</strong><span>Fetches/opens the explanation only when expanded.</span></div></div>
            </div>

            <div className="rail-footer"><Clock3 size={13} /> Untimed practice <span>·</span> Not graded</div>
          </aside>
        </div>

        <footer className="app-footer">
          <span>Question sets prototype</span><span>Built to explore contextual AI tutoring interactions</span>
        </footer>
      </main>
    </div>
  );
}

export default TutorActivity;
