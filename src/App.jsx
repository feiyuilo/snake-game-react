import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 }
];
const INITIAL_DIRECTION = { x: 1, y: 0 };
const TICK_MS = 140;

function randomFoodPosition(snake) {
  const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
  const freeCells = [];

  for (let x = 0; x < GRID_SIZE; x += 1) {
    for (let y = 0; y < GRID_SIZE; y += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return { x: -1, y: -1 };
  }

  const index = Math.floor(Math.random() * freeCells.length);
  return freeCells[index];
}

export default function App() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState(() => randomFoodPosition(INITIAL_SNAKE));
  const [score, setScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const nextDirectionRef = useRef(INITIAL_DIRECTION);

  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    nextDirectionRef.current = INITIAL_DIRECTION;
    setFood(randomFoodPosition(INITIAL_SNAKE));
    setScore(0);
    setIsGameOver(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const keyMap = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 }
      };

      const candidate = keyMap[event.key];
      if (!candidate || isGameOver) {
        return;
      }

      const isOpposite =
        candidate.x + nextDirectionRef.current.x === 0 &&
        candidate.y + nextDirectionRef.current.y === 0;

      if (isOpposite) {
        return;
      }

      nextDirectionRef.current = candidate;
      setDirection(candidate);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isGameOver]);

  useEffect(() => {
    if (isGameOver) {
      return undefined;
    }

    const timer = setInterval(() => {
      setSnake((prevSnake) => {
        const currentDirection = nextDirectionRef.current;
        const head = prevSnake[0];
        const nextHead = {
          x: head.x + currentDirection.x,
          y: head.y + currentDirection.y
        };

        const hitsWall =
          nextHead.x < 0 ||
          nextHead.y < 0 ||
          nextHead.x >= GRID_SIZE ||
          nextHead.y >= GRID_SIZE;

        const hitsSelf = prevSnake.some(
          (segment) => segment.x === nextHead.x && segment.y === nextHead.y
        );

        if (hitsWall || hitsSelf) {
          setIsGameOver(true);
          return prevSnake;
        }

        const nextSnake = [nextHead, ...prevSnake];
        const ateFood = nextHead.x === food.x && nextHead.y === food.y;

        if (ateFood) {
          setScore((prev) => prev + 1);
          setFood(randomFoodPosition(nextSnake));
          return nextSnake;
        }

        nextSnake.pop();
        return nextSnake;
      });
    }, TICK_MS);

    return () => clearInterval(timer);
  }, [food, isGameOver]);

  const cells = useMemo(() => {
    const snakeSet = new Set(snake.map((s) => `${s.x},${s.y}`));
    const foodKey = `${food.x},${food.y}`;
    const all = [];

    for (let y = 0; y < GRID_SIZE; y += 1) {
      for (let x = 0; x < GRID_SIZE; x += 1) {
        const key = `${x},${y}`;
        let cellType = "empty";

        if (snakeSet.has(key)) {
          cellType = key === `${snake[0].x},${snake[0].y}` ? "head" : "snake";
        } else if (key === foodKey) {
          cellType = "food";
        }

        all.push({ key, type: cellType });
      }
    }

    return all;
  }, [food, snake]);

  return (
    <main className="app">
      <h1>贪吃蛇</h1>
      <p className="score">分数：{score}</p>
      <p className="hint">使用方向键控制移动</p>

      <section className="board" aria-label="snake board">
        {cells.map((cell) => (
          <div
            key={cell.key}
            className={`cell cell-${cell.type}`}
            role="presentation"
          />
        ))}
      </section>

      {isGameOver && (
        <div className="overlay">
          <p>游戏结束</p>
          <button type="button" onClick={resetGame}>
            重新开始
          </button>
        </div>
      )}

      {!isGameOver && (
        <button type="button" className="restart" onClick={resetGame}>
          重新开始
        </button>
      )}
    </main>
  );
}
