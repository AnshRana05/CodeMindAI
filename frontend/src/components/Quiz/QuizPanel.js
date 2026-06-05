import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHelpCircle, FiCheckCircle, FiXCircle, FiRefreshCw, FiAward, FiBarChart2 } from 'react-icons/fi';
import useStore from '../../store';
import { generateQuiz } from '../../services/api';
import toast from 'react-hot-toast';

const DIFFICULTY_COLORS = {
  easy: 'bg-green-500/20 text-green-300 border-green-500/30',
  medium: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  hard: 'bg-red-500/20 text-red-300 border-red-500/30',
};

export default function QuizPanel() {
  const { code, language } = useStore();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const handleGenerateQuiz = async () => {
    if (!code.trim()) {
      toast.error('Please write some code first');
      return;
    }
    setLoading(true);
    setShowResults(false);
    setSelectedAnswers({});
    setCurrentQuestion(0);
    try {
      const result = await generateQuiz(code, language);
      setQuiz(result);
      toast.success('Quiz generated!');
    } catch {
      toast.error('Failed to generate quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (questionIndex, answerIndex) => {
    if (selectedAnswers[questionIndex] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: answerIndex }));
    if (currentQuestion < (quiz?.questions?.length || 1) - 1) {
      setTimeout(() => setCurrentQuestion((prev) => prev + 1), 800);
    }
  };

  const calculateScore = () => {
    if (!quiz) return 0;
    return quiz.questions.reduce((score, q, i) => {
      return selectedAnswers[i] === q.correct_answer ? score + 1 : score;
    }, 0);
  };

  const resetQuiz = () => {
    setQuiz(null);
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setShowResults(false);
  };

  if (!quiz) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center py-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-purple/15 to-accent-pink/15 flex items-center justify-center">
          <FiHelpCircle className="text-2xl text-accent-purple" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-300 mb-1">Test Your Knowledge</p>
          <p className="text-xs text-gray-500">Generate a quiz based on your code to check understanding</p>
        </div>
        <button
          onClick={handleGenerateQuiz}
          disabled={loading}
          className="btn-gradient flex items-center gap-2 text-xs"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <FiAward className="text-sm" />
          )}
          {loading ? 'Generating...' : 'Generate Quiz'}
        </button>
      </div>
    );
  }

  const questions = quiz.questions || [];
  const score = calculateScore();
  const totalQuestions = questions.length;
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const allAnswered = Object.keys(selectedAnswers).length === totalQuestions;

  if (totalQuestions === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center py-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-purple/15 to-accent-pink/15 flex items-center justify-center">
          <FiHelpCircle className="text-2xl text-accent-purple" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-300 mb-1">No Questions Available</p>
          <p className="text-xs text-gray-500">Could not generate quiz questions for this code. Try again with different code.</p>
        </div>
        <button onClick={resetQuiz} className="btn-gradient flex items-center gap-2 text-xs">
          <FiRefreshCw className="text-sm" /> Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Score Bar */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-surface-800/50 border border-surface-700/50">
        <div className="flex items-center gap-2">
          <FiBarChart2 className="text-accent-blue" />
          <span className="text-sm font-medium text-gray-200">Quiz</span>
          <span className="text-xs text-gray-500">({totalQuestions} questions)</span>
        </div>
        <div className="flex items-center gap-2">
          {allAnswered && (
            <span className={`badge ${
              percentage >= 80 ? 'badge-green' : percentage >= 50 ? 'badge-orange' : 'badge-red'
            }`}>
              {score}/{totalQuestions} ({percentage}%)
            </span>
          )}
          <button onClick={resetQuiz} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-surface-800 transition-all" title="Reset quiz">
            <FiRefreshCw className="text-sm" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{ width: `${(Object.keys(selectedAnswers).length / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Questions */}
      <AnimatePresence mode="wait">
        {!showResults ? (
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            {questions.map((q, qi) => (
              qi === currentQuestion && (
                <div key={qi} className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-accent-purple/15 to-accent-pink/15 flex items-center justify-center text-sm font-semibold text-accent-purple">
                      {qi + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`badge text-[10px] ${DIFFICULTY_COLORS[q.difficulty] || DIFFICULTY_COLORS.easy}`}>
                          {q.difficulty}
                        </span>
                      </div>
                      <p className="text-sm text-gray-200 font-medium">{q.question}</p>
                    </div>
                  </div>
                  <div className="space-y-2 ml-11">
                    {q.options.map((option, oi) => {
                      const isSelected = selectedAnswers[qi] === oi;
                      const isCorrect = q.correct_answer === oi;
                      const showResult = selectedAnswers[qi] !== undefined;
                      return (
                        <button
                          key={oi}
                          onClick={() => handleSelectAnswer(qi, oi)}
                          disabled={showResult}
                          className={`w-full text-left p-3 rounded-xl border text-sm transition-all duration-200 ${
                            showResult
                              ? isCorrect
                                ? 'border-accent-green/50 bg-accent-green/10 text-accent-green'
                                : isSelected
                                  ? 'border-accent-red/50 bg-accent-red/10 text-accent-red'
                                  : 'border-surface-700/50 text-gray-500'
                              : isSelected
                                ? 'border-accent-blue/50 bg-accent-blue/10 text-accent-blue'
                                : 'border-surface-700/50 text-gray-300 hover:border-surface-600 hover:bg-surface-800/50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono ${
                              showResult
                                ? isCorrect
                                  ? 'bg-accent-green/20 text-accent-green'
                                  : isSelected
                                    ? 'bg-accent-red/20 text-accent-red'
                                    : 'bg-surface-700 text-gray-500'
                                : 'bg-surface-700 text-gray-400'
                            }`}>
                              {String.fromCharCode(65 + oi)}
                            </span>
                            <span className="flex-1">{option}</span>
                            {showResult && isCorrect && <FiCheckCircle className="text-accent-green flex-shrink-0" />}
                            {showResult && isSelected && !isCorrect && <FiXCircle className="text-accent-red flex-shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {selectedAnswers[qi] !== undefined && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="ml-11 p-3 rounded-xl bg-surface-800/50 border border-surface-700/50"
                    >
                      <p className="text-xs text-gray-400">
                        <span className="text-accent-green font-medium">Explanation: </span>
                        {q.explanation}
                      </p>
                    </motion.div>
                  )}
                </div>
              )
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent-blue/20 to-accent-purple/20 flex items-center justify-center mx-auto mb-4">
              <FiAward className="text-4xl text-accent-blue" />
            </div>
            <h3 className="text-xl font-bold text-gray-100 mb-2">Quiz Complete!</h3>
            <p className="text-sm text-gray-500 mb-6">Here's how you did</p>
            <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto mb-6">
              <div className="p-3 rounded-xl bg-accent-green/10 border border-accent-green/20">
                <p className="text-2xl font-bold text-accent-green">{score}</p>
                <p className="text-xs text-gray-500">Correct</p>
              </div>
              <div className="p-3 rounded-xl bg-accent-red/10 border border-accent-red/20">
                <p className="text-2xl font-bold text-accent-red">{totalQuestions - score}</p>
                <p className="text-xs text-gray-500">Wrong</p>
              </div>
              <div className="p-3 rounded-xl bg-accent-blue/10 border border-accent-blue/20">
                <p className="text-2xl font-bold text-accent-blue">{percentage}%</p>
                <p className="text-xs text-gray-500">Score</p>
              </div>
            </div>
            <button onClick={resetQuiz} className="btn-gradient flex items-center gap-2 mx-auto text-xs">
              <FiRefreshCw className="text-sm" /> Try Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      {!showResults && allAnswered && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center pt-2"
        >
          <button
            onClick={() => setShowResults(true)}
            className="btn-gradient flex items-center gap-2 text-xs"
          >
            <FiAward className="text-sm" /> View Results
          </button>
        </motion.div>
      )}
    </div>
  );
}
