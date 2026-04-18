import React, { useState, useEffect, useCallback, useRef } from "react";
import { GRID_SIZE, INITIAL_SNAKE, INITIAL_DIRECTION, GAME_SPEED } from "../constants";

type Point = { x: number; y: number };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const hasChangedDirection = useRef(false);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      isOccupied = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
    }
    return newFood!;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setFood(generateFood(INITIAL_SNAKE));
    hasChangedDirection.current = false;
  };

  useEffect(() => {
    setFood(generateFood(INITIAL_SNAKE));
  }, [generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === " ") {
        if (gameOver) resetGame();
        else setIsPaused((p) => !p);
        return;
      }

      if (gameOver || isPaused || hasChangedDirection.current) return;

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          if (direction.y !== 1) {
            setDirection({ x: 0, y: -1 });
            hasChangedDirection.current = true;
          }
          break;
        case "ArrowDown":
        case "s":
        case "S":
          if (direction.y !== -1) {
            setDirection({ x: 0, y: 1 });
            hasChangedDirection.current = true;
          }
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          if (direction.x !== 1) {
            setDirection({ x: -1, y: 0 });
            hasChangedDirection.current = true;
          }
          break;
        case "ArrowRight":
        case "d":
        case "D":
          if (direction.x !== -1) {
            setDirection({ x: 1, y: 0 });
            hasChangedDirection.current = true;
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [direction, gameOver, isPaused]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const gameLoop = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + direction.x,
          y: head.y + direction.y,
        };

        // Wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          handleGameOver();
          return prevSnake;
        }

        // Self collision
        if (
          prevSnake.some(
            (segment) => segment.x === newHead.x && segment.y === newHead.y
          )
        ) {
          handleGameOver();
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail
        }

        hasChangedDirection.current = false;
        return newSnake;
      });
    }, GAME_SPEED);

    return () => clearInterval(gameLoop);
  }, [direction, food, gameOver, isPaused, generateFood]);

  const handleGameOver = () => {
    setGameOver(true);
    if (score > highScore) {
      setHighScore(score);
    }
  };

  const handleControlClick = (newDir: Point, forbiddenDir: Point) => {
    if (gameOver || isPaused || hasChangedDirection.current) return;
    if (direction.x === forbiddenDir.x && direction.y === forbiddenDir.y) return;
    
    setDirection(newDir);
    hasChangedDirection.current = true;
  };

  return (
    <div className="flex flex-col items-center font-sans w-full max-w-lg">
      <div className="w-full flex justify-between items-end mb-6 px-4 py-3 bg-black border-[6px] border-[#0ff] text-[#0ff] jarring-border">
        <div className="flex flex-col">
          <span className="text-[#f0f] text-xl font-bold tracking-widest uppercase">DATA_RECOVERED</span>
          <span className="text-white text-5xl font-mono leading-none">{score}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[#f0f] text-xl font-bold tracking-widest uppercase">MAX_CAPACITY</span>
          <span className="text-white text-5xl font-mono leading-none">{highScore}</span>
        </div>
      </div>

      <div 
        className="relative bg-black p-1 jarring-border w-full max-w-[450px]"
        style={{ height: 'min(90vw, 450px)' }}
      >
        <div className="scanlines"></div>
        <div 
          className="absolute inset-[6px] grid bg-black"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isBody = snake.some((s, idx) => idx !== 0 && s.x === x && s.y === y);
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={i}
                className={`w-full h-full border-[0.5px] border-[#0ff]/10 ${
                  isHead
                    ? "bg-[#fff] border-[2px] border-[#f0f] z-10"
                    : isBody
                    ? "bg-[#0ff] opacity-80"
                    : isFood
                    ? "bg-[#f0f] animate-pulse z-10 scale-90 border-[2px] border-[#fff]"
                    : "bg-transparent"
                }`}
              />
            );
          })}
        </div>

        {/* Overlays */}
        {(gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
            {gameOver ? (
              <div className="border-4 border-[#f0f] bg-black p-6 flex flex-col items-center text-center max-w-[90%]">
                <h2 className="text-4xl md:text-5xl font-mono text-[#f0f] mb-2 uppercase glitch-text" data-text="FATAL_ERR">FATAL_ERR</h2>
                <p className="text-white text-2xl mb-6 uppercase">CORRUPTION_HIT</p>
                <p className="text-[#0ff] text-2xl mb-8 font-mono">FRAGMENTS: {score}</p>
                <button
                  onClick={resetGame}
                  className="px-6 py-4 bg-[#f0f] text-black font-bold text-2xl uppercase hover:bg-white transition-none border-4 border-transparent hover:border-[#0ff]"
                >
                  [ REBOOT_SYS ]
                </button>
              </div>
            ) : (
              <div className="border-4 border-[#0ff] bg-black p-6 flex flex-col items-center text-center">
                <h2 className="text-4xl md:text-5xl font-mono text-[#0ff] mb-6 uppercase">SYS_SUSPEND</h2>
                <button
                  onClick={() => setIsPaused(false)}
                  className="px-6 py-4 bg-[#0ff] text-black font-bold text-2xl uppercase hover:bg-white transition-none border-4 border-transparent hover:border-[#f0f]"
                >
                  [ RESUME ]
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2 w-full max-w-[250px] sm:hidden">
        <div />
        <button 
          onClick={() => handleControlClick({ x: 0, y: -1 }, { x: 0, y: 1 })}
          className="w-full aspect-square bg-black border-4 border-[#0ff] text-[#0ff] active:bg-[#0ff] active:text-black text-3xl flex items-center justify-center font-mono"
        >
          ^
        </button>
        <div />
        <button 
          onClick={() => handleControlClick({ x: -1, y: 0 }, { x: 1, y: 0 })}
          className="w-full aspect-square bg-black border-4 border-[#0ff] text-[#0ff] active:bg-[#0ff] active:text-black text-3xl flex items-center justify-center font-mono"
        >
          &lt;
        </button>
        <button 
          onClick={() => handleControlClick({ x: 0, y: 1 }, { x: 0, y: -1 })}
          className="w-full aspect-square bg-black border-4 border-[#0ff] text-[#0ff] active:bg-[#0ff] active:text-black text-3xl flex items-center justify-center font-mono"
        >
          v
        </button>
        <button 
          onClick={() => handleControlClick({ x: 1, y: 0 }, { x: -1, y: 0 })}
          className="w-full aspect-square bg-black border-4 border-[#0ff] text-[#0ff] active:bg-[#0ff] active:text-black text-3xl flex items-center justify-center font-mono"
        >
          &gt;
        </button>
      </div>

      <div className="mt-6 border-2 border-[#f0f] bg-[#f0f]/10 p-3 max-w-lg hidden sm:block w-full">
        <p className="text-[#f0f] text-xl font-bold uppercase text-center font-sans tracking-widest">
          INPUT: [W,A,S,D] OR [ARROWS] :: INTERRUPT: [SPACE]
        </p>
      </div>
    </div>
  );
}
