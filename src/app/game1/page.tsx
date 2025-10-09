"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface GameItem {
  id: number;
  type: string;
  isDifferent: boolean;
  color: string;
}

export default function Game1() {
  const router = useRouter();
  const [gameItems, setGameItems] = useState<GameItem[]>([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [gameStarted, setGameStarted] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackType, setFeedbackType] = useState<"correct" | "incorrect">("correct");
  const [showCelebration, setShowCelebration] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30); // 30 second timer per round
  const [roundTimer, setRoundTimer] = useState<NodeJS.Timeout | null>(null);

  const itemTypes = [
    { type: "🐶", color: "#FFB6C1" },
    { type: "🐱", color: "#87CEEB" },
    { type: "🐰", color: "#98FB98" },
    { type: "🐸", color: "#DDA0DD" },
    { type: "🐼", color: "#F0E68C" },
    { type: "🦊", color: "#FFA07A" },
    { type: "🐻", color: "#CD853F" },
    { type: "🐯", color: "#FFD700" },
    { type: "🦁", color: "#FF6347" },
    { type: "🐮", color: "#8FBC8F" }
  ];

  const generateRound = () => {
    const baseType = itemTypes[Math.floor(Math.random() * itemTypes.length)];
    
    // More subtle color differences for increased difficulty
    let differentColor: string;
    switch (baseType.color) {
      case "#FFB6C1": differentColor = "#FFC0CB"; break; // Very subtle pink variation
      case "#87CEEB": differentColor = "#87CEEB"; break; // Very subtle blue variation
      case "#98FB98": differentColor = "#90EE90"; break; // Very subtle green variation
      case "#DDA0DD": differentColor = "#E6E6FA"; break; // Very subtle purple variation
      case "#F0E68C": differentColor = "#F5DEB3"; break; // Very subtle yellow variation
      case "#FFA07A": differentColor = "#FFB6C1"; break; // Very subtle orange variation
      case "#CD853F": differentColor = "#DEB887"; break; // Very subtle brown variation
      case "#FFD700": differentColor = "#FFEFD5"; break; // Very subtle gold variation
      case "#FF6347": differentColor = "#FF7F50"; break; // Very subtle red variation
      case "#8FBC8F": differentColor = "#98FB98"; break; // Very subtle green variation
      default: differentColor = "#FFB6C1";
    }
    
    const items: GameItem[] = [];
    
    // Increased grid size from 20 to 25 items for more difficulty
    for (let i = 0; i < 24; i++) {
      items.push({
        id: i,
        type: baseType.type,
        isDifferent: false,
        color: baseType.color
      });
    }
    
    // Add 1 different item (very subtle color difference)
    items.push({
      id: 24,
      type: baseType.type,
      isDifferent: true,
      color: differentColor
    });
    
    // Shuffle the array
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    
    setGameItems(items);
    setTimeLeft(30); // Reset timer for new round
  };

  // Timer effect for each round
  useEffect(() => {
    if (gameStarted && round <= 7 && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            // Time's up - move to next round
            setRound(prev => prev + 1);
            if (round < 7) {
              generateRound();
            }
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
      
      setRoundTimer(timer);
      return () => clearInterval(timer);
    }
  }, [gameStarted, round, timeLeft]);

  const startGame = () => {
    setGameStarted(true);
    generateRound();
  };

  const handleItemClick = (item: GameItem) => {
    if (roundTimer) {
      clearInterval(roundTimer);
      setRoundTimer(null);
    }
    
    if (item.isDifferent) {
      setScore(score + 1);
      setFeedbackMessage("🎉 Amazing! You found it!");
      setFeedbackType("correct");
      setShowFeedback(true);
      
      // Show celebration animation
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 1000);
      
      setTimeout(() => {
        setShowFeedback(false);
        if (round < 7) { // Increased from 5 to 7 rounds
          setRound(round + 1);
          generateRound();
        } else {
          // Game completed - store working memory score
          localStorage.setItem("workingMemory", score.toString());
          // Show completion message
          setTimeout(() => {
            router.push("/game2");
          }, 2000);
        }
      }, 1500);
    } else {
      setFeedbackMessage("💡 Keep looking! You're doing great!");
      setFeedbackType("incorrect");
      setShowFeedback(true);
      
      setTimeout(() => {
        setShowFeedback(false);
      }, 1500);
    }
  };

  if (!gameStarted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 p-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-6 text-purple-800">Find the Different One!</h1>
          <p className="text-xl text-gray-700 mb-8 max-w-2xl">
            Look carefully at all the items. One of them is slightly different from the others.
            Find it as quickly as you can! You have 30 seconds for each round.
          </p>
          <button
            onClick={startGame}
            className="px-8 py-4 bg-purple-600 text-white rounded-lg text-xl font-semibold hover:bg-purple-700 transition-colors shadow-lg"
          >
            🚀 Start Game!
          </button>
        </div>
      </div>
    );
  }

  if (round > 7) { // Increased from 5 to 7 rounds
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 p-4">
        <div className="text-center">
          <div className="text-8xl mb-6 animate-bounce">🎉</div>
          <h1 className="text-4xl font-bold mb-6 text-purple-800">Fantastic Job!</h1>
          <p className="text-2xl text-purple-600 mb-4">You're amazing at finding differences!</p>
          <p className="text-lg text-gray-600">Getting ready for the next game...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header with round info and timer */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-purple-800 mb-2">Find the Different One!</h1>
          <div className="flex justify-center items-center gap-8 mb-4">
            <div className="text-lg text-purple-700">
              Round: <span className="font-bold">{round}</span> of 7
            </div>
            <div className="text-lg text-purple-700">
              Time: <span className={`font-bold ${timeLeft <= 10 ? 'text-red-600' : ''}`}>{timeLeft}s</span>
            </div>
          </div>
        </div>

        {/* Game grid - increased size for more difficulty */}
        <div className="grid grid-cols-5 gap-2 mb-6"> {/* Changed from grid-cols-4 to grid-cols-5 for 25 items */}
          {gameItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleItemClick(item)}
              className={`w-20 h-20 text-4xl rounded-lg border-2 border-gray-300 hover:border-purple-500 transition-all duration-200 transform hover:scale-105 ${
                item.isDifferent ? 'ring-4 ring-yellow-400' : ''
              }`}
              style={{ backgroundColor: item.color }}
            >
              {item.type}
            </button>
          ))}
        </div>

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
