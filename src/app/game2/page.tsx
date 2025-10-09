"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Game2() {
  const router = useRouter();
  const [score, setScore] = useState(0);
  const [omissions, setOmissions] = useState(0);
  const [color, setColor] = useState("red");
  const [round, setRound] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackType, setFeedbackType] = useState<"correct" | "incorrect">("correct");
  const [timeLeft, setTimeLeft] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    if (gameStarted && round < 10) { // Increased from 7 to 10 rounds
      // More challenging timing - reduced green duration and added variable delays
      const isGreen = Math.random() > 0.55; // 45% chance of green (reduced from 40%)
      const duration = isGreen ? 1800 : 1500; // Green reduced from 2500ms to 1800ms, red from 2000ms to 1500ms
      
      setColor(isGreen ? "green" : "red");
      setTimeLeft(duration / 1000);
      
      const timer = setTimeout(() => {
        if (isGreen) {
          // If green was shown but not clicked, it's an omission
          setOmissions(omissions + 1);
          setFeedbackMessage("⏰ Oh no! The green light went away!");
          setFeedbackType("incorrect");
          setShowFeedback(true);
          
          setTimeout(() => {
            setShowFeedback(false);
            setRound(round + 1);
          }, 1500);
        } else {
          setRound(round + 1);
        }
      }, duration);
      
      return () => clearTimeout(timer);
    } else if (round >= 10) { // Increased from 7 to 10 rounds
      // Game completed
      localStorage.setItem("responseInhibition", score.toString());
      localStorage.setItem("omissionErrors", omissions.toString());
      setTimeout(() => {
        router.push("/game3");
      }, 2000);
    }
  }, [round, gameStarted]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 0.1), 100);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const startGame = () => {
    setGameStarted(true);
    setRound(1);
  };

  const handleClick = () => {
    if (color === "green") {
      setScore(score + 1);
      setFeedbackMessage("🎉 Perfect timing! You're awesome!");
      setFeedbackType("correct");
      setShowFeedback(true);
      
      // Show celebration
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 1000);
      
      setTimeout(() => {
        setShowFeedback(false);
        setRound(round + 1);
      }, 1500);
    } else {
      setFeedbackMessage("💡 Remember! Only click on GREEN!");
      setFeedbackType("incorrect");
      setShowFeedback(true);
      
      setTimeout(() => {
        setShowFeedback(false);
        setRound(round + 1);
      }, 1500);
    }
  };

  if (round > 10) { // Increased from 7 to 10 rounds
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-green-100 to-blue-100 p-4">
        <div className="text-center">
          <div className="text-8xl mb-6 animate-bounce">🚦</div>
          <h1 className="text-4xl font-bold mb-6 text-green-800">Excellent Traffic Control!</h1>
          <p className="text-2xl text-green-600 mb-4">You're a traffic light master!</p>
          <p className="text-lg text-gray-600">Getting ready for the next adventure...</p>
        </div>
      </div>
    );
  }

  if (!gameStarted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-green-100 to-blue-100 p-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-6 text-green-800">Traffic Light Challenge!</h1>
          <p className="text-xl text-gray-700 mb-8 max-w-2xl">
            Watch the traffic light carefully! Click ONLY when you see GREEN.
            Red means STOP - don't click! Be quick and accurate!
          </p>
          <button
            onClick={startGame}
            className="px-8 py-4 bg-green-600 text-white rounded-lg text-xl font-semibold hover:bg-green-700 transition-colors shadow-lg"
          >
            🚦 Start Game!
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 to-blue-100 p-4">
      <div className="max-w-4xl mx-auto text-center">
        {/* Header with round info */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-green-800 mb-2">Traffic Light Challenge!</h1>
          <div className="text-lg text-green-700 mb-4">
            Round: <span className="font-bold">{round}</span> of 10
          </div>
        </div>

        {/* Traffic light display */}
        <div className="mb-8">
          <div className="bg-gray-800 rounded-full p-8 inline-block shadow-2xl">
            <div className={`w-32 h-32 rounded-full mb-4 transition-all duration-300 ${
              color === "red" ? "bg-red-500 shadow-lg shadow-red-300" : "bg-gray-400"
            }`}></div>
            <div className={`w-32 h-32 rounded-full transition-all duration-300 ${
              color === "green" ? "bg-green-500 shadow-lg shadow-green-300" : "bg-gray-400"
            }`}></div>
          </div>
        </div>

        {/* Timer display */}
        <div className="mb-8">
          <div className="text-2xl font-bold text-gray-700">
            Time Left: <span className={`${timeLeft <= 1 ? 'text-red-600' : 'text-green-600'}`}>
              {timeLeft.toFixed(1)}s
            </span>
          </div>
        </div>

        {/* Instructions */}
        <div className="mb-8">
          <p className="text-xl text-gray-700 mb-4">
            {color === "green" ? "🟢 GREEN LIGHT - Click now!" : "🔴 RED LIGHT - Don't click!"}
          </p>
          <p className="text-lg text-gray-600">
            Remember: Only click when you see GREEN!
          </p>
        </div>

        {/* Click area */}
        <button
          onClick={handleClick}
          className={`px-12 py-6 text-2xl font-bold rounded-full transition-all duration-200 transform hover:scale-105 ${
            color === "green" 
              ? "bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-300" 
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
          disabled={color !== "green"}
        >
          {color === "green" ? "🚗 CLICK HERE!" : "⏸️ WAIT..."}
        </button>

        {/* Feedback */}
        {showFeedback && (
          <div className={`fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 p-6 rounded-lg text-white text-2xl font-bold ${
            feedbackType === "correct" ? "bg-green-500" : "bg-blue-500"
          }`}>
            {feedbackMessage}
          </div>
        )}

        {/* Celebration animation */}
        {showCelebration && (
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 text-8xl animate-bounce">
            🎊
          </div>
        )}
      </div>
    </div>
  );
}
