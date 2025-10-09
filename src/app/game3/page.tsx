"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Star {
  id: number;
  x: number;
  y: number;
  appearedAt: number;
  size: number; // Added size variation for difficulty
}

interface Distraction {
  id: number;
  x: number;
  y: number;
  type: string;
}

export default function Game3() {
  const router = useRouter();
  const [status, setStatus] = useState<"waiting" | "playing" | "finished">("waiting");
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [round, setRound] = useState(0);
  const [currentStar, setCurrentStar] = useState<Star | null>(null);
  const [distractions, setDistractions] = useState<Distraction[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [countdown, setCountdown] = useState(3);
  const [showCelebration, setShowCelebration] = useState(false);

  const totalRounds = 12; // Increased from 8 to 12 rounds

  useEffect(() => {
    if (status === "waiting") {
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            setStatus("playing");
            startRound();
            return 3;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, [status]);

  const startRound = () => {
    if (round < totalRounds) {
      // More challenging timing - random delay between 0.8-2.5 seconds (reduced from 1-3 seconds)
      const delay = Math.random() * 1700 + 800;
      
      setTimeout(() => {
        // Generate star with random size for increased difficulty
        const starSize = Math.random() * 0.3 + 0.4; // Size between 0.4 and 0.7 (smaller than before)
        
        const newStar: Star = {
          id: round,
          x: Math.random() * 0.8 + 0.1, // 10% to 90% of screen width
          y: Math.random() * 0.8 + 0.1, // 10% to 90% of screen height
          appearedAt: Date.now(),
          size: starSize
        };
        
        setCurrentStar(newStar);
        
        // Add distraction elements for increased difficulty
        const numDistractions = Math.floor(Math.random() * 3) + 1; // 1-3 distractions
        const newDistractions: Distraction[] = [];
        
        for (let i = 0; i < numDistractions; i++) {
          newDistractions.push({
            id: round * 100 + i,
            x: Math.random() * 0.8 + 0.1,
            y: Math.random() * 0.8 + 0.1,
            type: ["✨", "💫", "🌟"][Math.floor(Math.random() * 3)]
          });
        }
        
        setDistractions(newDistractions);
        
        // Remove distractions after a short time
        setTimeout(() => {
          setDistractions([]);
        }, 1500);
        
      }, delay);
    }
  };

  const handleStarClick = () => {
    if (currentStar) {
      const reactionTime = Date.now() - currentStar.appearedAt;
      setReactionTimes(prev => [...prev, reactionTime]);
      
      setFeedbackMessage(`🎯 Super fast! You're a star!`);
      setShowFeedback(true);
      
      // Show celebration
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 1000);
      
      setTimeout(() => {
        setShowFeedback(false);
        setCurrentStar(null);
        setDistractions([]);
        setRound(prev => prev + 1);
        
        if (round + 1 < totalRounds) {
          startRound();
        } else {
          finishGame();
        }
      }, 1000);
    }
  };

  const handleDistractionClick = () => {
    // Clicking distractions doesn't count but provides feedback
    setFeedbackMessage("💡 Focus on the main star!");
    setShowFeedback(true);
    
    setTimeout(() => {
      setShowFeedback(false);
    }, 1000);
  };

  const finishGame = () => {
    if (reactionTimes.length > 0) {
      const avg = reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length;
      const meanDiffSquared = reactionTimes.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / reactionTimes.length;
      const sd = Math.sqrt(meanDiffSquared);

      localStorage.setItem("reactionTime", avg.toFixed(2));
      localStorage.setItem("sdReactionTime", sd.toFixed(2));
    }
    
    setStatus("finished");
    
    setTimeout(() => {
      router.push("/results");
    }, 3000);
  };

  if (status === "waiting") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100 p-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-6 text-indigo-800">Space Clicker!</h1>
          <p className="text-xl text-gray-700 mb-8 max-w-2xl">
            Stars will appear in space! Click them as quickly as you can when you see them.
            Don't get distracted by the sparkles - focus on the main star!
          </p>
          <div className="text-6xl mb-6 animate-bounce">⭐</div>
          <div className="text-3xl font-bold text-indigo-700 mb-4">
            Starting in {countdown}...
          </div>
        </div>
      </div>
    );
  }

  if (status === "finished") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100 p-4">
        <h1 className="text-4xl font-bold mb-6 text-indigo-800">🎉 You're a Star Catcher!</h1>
        <div className="text-center">
          <div className="text-8xl mb-6 animate-bounce">⭐</div>
          <p className="text-2xl mb-6 text-gray-700">
            Amazing job! You caught all the stars!
          </p>
          <div className="bg-white rounded-lg p-6 shadow-lg mb-6">
            <h2 className="text-2xl font-bold text-indigo-700 mb-4">You're Awesome!</h2>
            <p className="text-lg text-gray-700">
              You completed all {totalRounds} rounds!
            </p>
            <p className="text-lg text-gray-700">
              You're super fast at catching stars!
            </p>
          </div>
          <p className="text-lg text-gray-600">Getting your special report ready...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100 p-4 relative overflow-hidden">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-indigo-800 mb-2">Space Clicker!</h1>
        <div className="text-lg text-indigo-700">
          Round: <span className="font-bold">{round + 1}</span> of {totalRounds}
        </div>
      </div>

      {/* Game area */}
      <div className="relative w-full h-96 bg-gradient-to-b from-blue-900 to-purple-900 rounded-2xl shadow-2xl overflow-hidden">
        {/* Current star */}
        {currentStar && (
          <button
            onClick={handleStarClick}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 hover:scale-110"
            style={{
              left: `${currentStar.x * 100}%`,
              top: `${currentStar.y * 100}%`,
              fontSize: `${currentStar.size * 4}rem`
            }}
          >
            ⭐
          </button>
        )}

        {/* Distraction elements */}
        {distractions.map((distraction) => (
          <button
            key={distraction.id}
            onClick={handleDistractionClick}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 hover:scale-110 opacity-70"
            style={{
              left: `${distraction.x * 100}%`,
              top: `${distraction.y * 100}%`,
              fontSize: "2rem"
            }}
          >
            {distraction.type}
          </button>
        ))}

        {/* Instructions overlay */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center text-white">
          <p className="text-lg font-semibold">
            {currentStar ? "Click the star quickly!" : "Waiting for star..."}
          </p>
        </div>
      </div>

      {/* Feedback */}
      {showFeedback && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 p-6 rounded-lg text-white text-2xl font-bold bg-blue-500">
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
  );
}
