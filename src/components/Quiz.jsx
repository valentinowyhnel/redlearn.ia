import React, { useState } from 'react';

const Quiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);

  const quizData = [
    {
      id: 1,
      question: "What is the primary purpose of a firewall in network security?",
      options: [
        "To encrypt data transmissions",
        "To monitor and filter network traffic",
        "To create backups of data",
        "To generate security reports"
      ],
      correct: 1,
      explanation: "Firewalls are designed to monitor incoming and outgoing network traffic and decide whether to allow or block specific traffic based on a defined set of security rules."
    },
    {
      id: 2,
      question: "Which type of malware encrypts a victim's files and demands payment for decryption?",
      options: [
        "Trojan",
        "Worm",
        "Ransomware",
        "Spyware"
      ],
      correct: 2,
      explanation: "Ransomware is a type of malicious software designed to block access to a computer system until a sum of money is paid."
    },
    {
      id: 3,
      question: "What does 'phishing' refer to in cybersecurity?",
      options: [
        "Network scanning technique",
        "Password cracking method",
        "Social engineering attack to steal sensitive information",
        "Type of encryption algorithm"
      ],
      correct: 2,
      explanation: "Phishing is the fraudulent attempt to obtain sensitive information such as usernames, passwords, and credit card details by disguising oneself as a trustworthy entity."
    },
    {
      id: 4,
      question: "Which protocol is commonly used for secure web browsing?",
      options: [
        "HTTP",
        "FTP",
        "HTTPS",
        "SMTP"
      ],
      correct: 2,
      explanation: "HTTPS (HTTP Secure) is an encrypted version of HTTP that uses SSL/TLS to secure communications between web browsers and servers."
    },
    {
      id: 5,
      question: "What is a 'zero-day exploit'?",
      options: [
        "An attack that occurs on January 1st",
        "A vulnerability that is unknown to the vendor",
        "A type of malware that activates immediately",
        "A security patch released on the same day"
      ],
      correct: 1,
      explanation: "A zero-day exploit is a cyberattack that occurs on the same day a weakness is discovered in software, before the developer has a chance to create a patch."
    }
  ];

  const handleAnswerSelect = (questionId, optionIndex) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleNext = () => {
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResults(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    quizData.forEach((question) => {
      if (selectedAnswers[question.id] === question.correct) {
        correct++;
      }
    });
    return correct;
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setShowResults(false);
    setQuizStarted(false);
  };

  if (!quizStarted) {
    return (
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-8">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent mb-4">
            Cybersecurity Quiz
          </h2>
          <p className="text-gray-300 mb-6">
            Test your knowledge with our comprehensive cybersecurity quiz. 
            Answer 5 questions covering various security topics.
          </p>
        </div>

        <div className="glass-card p-8 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-cyber-blue mb-2">5</div>
              <div className="text-sm text-gray-400">Questions</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-cyber-purple mb-2">10 min</div>
              <div className="text-sm text-gray-400">Est. Time</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-cyber-pink mb-2">Mixed</div>
              <div className="text-sm text-gray-400">Difficulty</div>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex items-center space-x-3 text-gray-300">
              <span className="text-cyber-blue">✓</span>
              <span>Network Security Fundamentals</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-300">
              <span className="text-cyber-purple">✓</span>
              <span>Malware and Threats</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-300">
              <span className="text-cyber-pink">✓</span>
              <span>Security Best Practices</span>
            </div>
          </div>

          <button 
            onClick={() => setQuizStarted(true)}
            className="cyber-button text-lg px-8 py-4"
          >
            Start Quiz
          </button>
        </div>
      </div>
    );
  }

  if (showResults) {
    const score = calculateScore();
    const percentage = (score / quizData.length) * 100;

    return (
      <div className="max-w-2xl mx-auto">
        <div className="glass-card p-8 text-center">
          <div className="mb-6">
            <div className="text-6xl mb-4">
              {percentage >= 80 ? '🏆' : percentage >= 60 ? '👍' : '📚'}
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Quiz Complete!</h2>
            <div className="text-5xl font-bold bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent mb-2">
              {score}/{quizData.length}
            </div>
            <div className="text-xl text-gray-300">
              {percentage >= 80 ? 'Excellent work!' : 
               percentage >= 60 ? 'Good job!' : 
               'Keep learning!'}
            </div>
          </div>

          <div className="mb-8">
            <div className="progress-bar mb-2">
              <div 
                className="progress-fill"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
            <div className="text-sm text-gray-400">{percentage.toFixed(0)}% Score</div>
          </div>

          <div className="space-y-4 mb-8">
            {quizData.map((question, index) => (
              <div key={question.id} className="text-left p-4 bg-dark-bg rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <span className={selectedAnswers[question.id] === question.correct ? 'text-green-400' : 'text-red-400'}>
                    {selectedAnswers[question.id] === question.correct ? '✓' : '✗'}
                  </span>
                  <span className="text-sm text-gray-400">Question {index + 1}</span>
                </div>
                <p className="text-white text-sm mb-2">{question.question}</p>
                <p className="text-xs text-gray-400">{question.explanation}</p>
              </div>
            ))}
          </div>

          <div className="flex space-x-4 justify-center">
            <button 
              onClick={resetQuiz}
              className="cyber-button"
            >
              Try Again
            </button>
            <button 
              onClick={() => window.history.back()}
              className="px-6 py-3 border border-dark-border rounded-lg text-gray-300 hover:border-cyber-blue transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = quizData[currentQuestion];
  const progress = ((currentQuestion + 1) / quizData.length) * 100;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-3xl font-bold text-white">Cybersecurity Quiz</h2>
          <span className="text-gray-400">
            Question {currentQuestion + 1} of {quizData.length}
          </span>
        </div>
        <div className="progress-bar mb-2">
          <div 
            className="progress-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      <div className="glass-card p-8">
        <div className="mb-8">
          <h3 className="text-xl font-bold text-white mb-6">
            {question.question}
          </h3>
          
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <div
                key={index}
                onClick={() => handleAnswerSelect(question.id, index)}
                className={`quiz-option ${
                  selectedAnswers[question.id] === index ? 'selected' : ''
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-5 h-5 rounded-full border-2 ${
                    selectedAnswers[question.id] === index 
                      ? 'border-cyber-blue bg-cyber-blue' 
                      : 'border-gray-400'
                  }`}>
                    {selectedAnswers[question.id] === index && (
                      <div className="w-full h-full rounded-full bg-white scale-50"></div>
                    )}
                  </div>
                  <span className="text-white">{option}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="px-6 py-3 border border-dark-border rounded-lg text-gray-300 hover:border-cyber-blue transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            onClick={handleNext}
            disabled={selectedAnswers[question.id] === undefined}
            className="cyber-button disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {currentQuestion === quizData.length - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Quiz;
