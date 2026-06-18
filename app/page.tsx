'use client'

import { useState, useEffect, useRef } from 'react'

// --- デフュージョン変換ロジック（後でClaude API呼び出しに差し替え可能）---
function defuse(thought: string, pronoun: string): string {
  return `${pronoun}は「${thought}」と考えている`
}

// ---

const PRESET_PRONOUNS = ['私', '自分', '僕', '俺']

interface SmallBubble {
  id: number
  x: number
  size: number
  duration: number
  delay: number
  swayAmount: number
}

interface ThoughtBubble {
  id: number
  text: string
  x: number
  size: number
  duration: number
  swayDuration: number
}

export default function Home() {
  const [thought, setThought] = useState('')
  const [selectedPronoun, setSelectedPronoun] = useState('私')
  const [isCustom, setIsCustom] = useState(false)
  const [customPronoun, setCustomPronoun] = useState('')
  const [smallBubbles, setSmallBubbles] = useState<SmallBubble[]>([])
  const [thoughtBubbles, setThoughtBubbles] = useState<ThoughtBubble[]>([])
  const [hydrated, setHydrated] = useState(false)
  const nextId = useRef(0)

  useEffect(() => {
    setHydrated(true)

    // localStorage から一人称を復元
    const savedPronoun = localStorage.getItem('defusion-pronoun')
    const savedCustom = localStorage.getItem('defusion-custom-pronoun') ?? ''
    if (savedPronoun) {
      if (savedPronoun === '__custom__') {
        setIsCustom(true)
        setCustomPronoun(savedCustom)
        setSelectedPronoun('__custom__')
      } else if (PRESET_PRONOUNS.includes(savedPronoun)) {
        setSelectedPronoun(savedPronoun)
      }
    }

    // 小さな背景泡を生成
    setSmallBubbles(
      Array.from({ length: 38 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: Math.random() * 7 + 2,
        duration: Math.random() * 10 + 8,
        delay: Math.random() * 16,
        swayAmount: Math.random() * 15 + 5,
      }))
    )
  }, [])

  const effectivePronoun = isCustom ? (customPronoun.trim() || '私') : selectedPronoun

  const handlePronounSelect = (p: string) => {
    if (p === '__custom__') {
      setIsCustom(true)
      setSelectedPronoun('__custom__')
      localStorage.setItem('defusion-pronoun', '__custom__')
    } else {
      setIsCustom(false)
      setSelectedPronoun(p)
      localStorage.setItem('defusion-pronoun', p)
    }
  }

  const handleCustomChange = (v: string) => {
    setCustomPronoun(v)
    localStorage.setItem('defusion-custom-pronoun', v)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!thought.trim()) return

    const text = defuse(thought.trim(), effectivePronoun)
    const size = 120 + Math.floor(Math.random() * 101) // 120〜220px
    const duration = 11 + Math.random() * 6 // 11〜17s

    const bubble: ThoughtBubble = {
      id: nextId.current++,
      text,
      x: 18 + Math.random() * 64, // 18〜82%
      size,
      duration,
      swayDuration: 2 + Math.random() * 2.5,
    }

    setThoughtBubbles(prev => [...prev, bubble])
    setThought('')

    setTimeout(() => {
      setThoughtBubbles(prev => prev.filter(b => b.id !== bubble.id))
    }, (duration + 2) * 1000)
  }

  return (
    <>
      <style>{`
        @keyframes smallRise {
          0%   { transform: translateY(0) translateX(0);                      opacity: 0;    }
          8%   { opacity: 0.72; }
          25%  { transform: translateY(-26vh) translateX(var(--sway, 8px));   }
          50%  { transform: translateY(-52vh) translateX(0);                  opacity: 0.48; }
          75%  { transform: translateY(-78vh) translateX(calc(var(--sway, 8px) * -1)); }
          90%  { opacity: 0.14; }
          100% { transform: translateY(-110vh) translateX(0);                 opacity: 0;    }
        }
        @keyframes thoughtRise {
          0%   { transform: translateY(0);     opacity: 0;   }
          6%   { opacity: 0.92; }
          82%  { opacity: 0.88; }
          94%  { opacity: 0;   }
          100% { transform: translateY(-95vh); opacity: 0;   }
        }
        @keyframes sway {
          0%   { transform: translateX(0);     }
          25%  { transform: translateX(26px);  }
          75%  { transform: translateX(-26px); }
          100% { transform: translateX(0);     }
        }
        .small-bubble {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 30%,
            rgba(255,255,255,0.72),
            rgba(180,220,255,0.18)
          );
          border: 1px solid rgba(255,255,255,0.28);
          animation: smallRise linear infinite;
        }
        .thought-rise {
          position: absolute;
          animation: thoughtRise linear forwards;
          pointer-events: none;
        }
        .thought-sway {
          width: 100%;
          height: 100%;
          animation: sway ease-in-out infinite;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .thought-bubble-inner {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: radial-gradient(circle at 34% 28%,
            rgba(255,255,255,0.30) 0%,
            rgba(150,205,255,0.16) 35%,
            rgba(80,150,235,0.10) 65%,
            rgba(30,80,185,0.06) 100%
          );
          border: 2px solid rgba(255,255,255,0.44);
          box-shadow:
            inset 3px 4px 14px rgba(255,255,255,0.12),
            0 0 22px rgba(100,180,255,0.10);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .thought-text {
          color: rgba(255,255,255,0.93);
          text-align: center;
          line-height: 1.5;
          padding: 18px;
          word-break: break-all;
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 7;
        }
        .water-shimmer {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 45%;
          background: radial-gradient(ellipse at 50% -5%,
            rgba(80,160,255,0.07) 0%,
            transparent 68%
          );
          pointer-events: none;
        }
        .pronoun-btn {
          padding: 4px 14px;
          border-radius: 9999px;
          font-size: 0.875rem;
          transition: all 0.18s;
          cursor: pointer;
        }
        .pronoun-btn-active {
          background: rgba(55,125,255,0.78);
          color: rgba(255,255,255,0.97);
          border: 1px solid rgba(110,185,255,0.5);
        }
        .pronoun-btn-inactive {
          background: rgba(0,35,95,0.42);
          color: rgba(150,205,255,0.78);
          border: 1px solid rgba(100,160,255,0.14);
        }
        .pronoun-btn-inactive:hover {
          background: rgba(20,70,150,0.5);
        }
      `}</style>

      <div
        className="relative w-full h-screen overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #000d22 0%, #001840 22%, #002060 52%, #002878 100%)',
        }}
      >
        {/* 水面の光 */}
        <div className="water-shimmer" />

        {/* 小さな背景泡 */}
        {hydrated && smallBubbles.map(b => (
          <div
            key={b.id}
            className="small-bubble"
            style={{
              left: `${b.x}%`,
              bottom: 0,
              width: b.size,
              height: b.size,
              animationDuration: `${b.duration}s`,
              animationDelay: `-${b.delay}s`,
              '--sway': `${b.swayAmount}px`,
            } as React.CSSProperties}
          />
        ))}

        {/* 思考の泡 */}
        {thoughtBubbles.map(b => (
          <div
            key={b.id}
            className="thought-rise"
            style={{
              left: `calc(${b.x}% - ${b.size / 2}px)`,
              bottom: '160px',
              width: b.size,
              height: b.size,
              animationDuration: `${b.duration}s`,
            }}
          >
            <div
              className="thought-sway"
              style={{ animationDuration: `${b.swayDuration}s` }}
            >
              <div className="thought-bubble-inner">
                <p
                  className="thought-text"
                  style={{ fontSize: b.size >= 175 ? '12px' : '10.5px' }}
                >
                  {b.text}
                </p>
              </div>
            </div>
          </div>
        ))}

        {/* 一人称セレクター（上部） */}
        <div className="absolute top-0 left-0 right-0 z-20 flex justify-center pt-4 px-4">
          <div
            className="flex flex-wrap items-center justify-center gap-1.5 px-4 py-2 rounded-2xl"
            style={{
              background: 'rgba(0,18,55,0.68)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(100,160,255,0.16)',
            }}
          >
            <span className="text-xs mr-1 whitespace-nowrap" style={{ color: 'rgba(150,200,255,0.7)' }}>
              一人称：
            </span>
            {PRESET_PRONOUNS.map(p => (
              <button
                key={p}
                onClick={() => handlePronounSelect(p)}
                className={`pronoun-btn ${!isCustom && selectedPronoun === p ? 'pronoun-btn-active' : 'pronoun-btn-inactive'}`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => handlePronounSelect('__custom__')}
              className={`pronoun-btn ${isCustom ? 'pronoun-btn-active' : 'pronoun-btn-inactive'}`}
            >
              その他
            </button>
            {isCustom && (
              <input
                type="text"
                value={customPronoun}
                onChange={e => handleCustomChange(e.target.value)}
                placeholder="入力…"
                maxLength={8}
                className="text-sm w-16 bg-transparent text-white outline-none px-1"
                style={{
                  borderBottom: '1px solid rgba(100,180,255,0.5)',
                  color: 'rgba(255,255,255,0.92)',
                }}
              />
            )}
          </div>
        </div>

        {/* センターラベル */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <p
            className="text-sm font-light tracking-widest select-none"
            style={{ color: 'rgba(255,255,255,0.10)', letterSpacing: '0.3em' }}
          >
            思考のデフュージョン
          </p>
        </div>

        {/* 入力フォーム（下部） */}
        <div className="absolute bottom-0 left-0 right-0 z-20 flex justify-center pb-8 px-4">
          <form onSubmit={handleSubmit} className="flex gap-2 w-full max-w-md">
            <div
              className="flex-1 flex items-center rounded-full px-5"
              style={{
                background: 'rgba(0,18,55,0.72)',
                backdropFilter: 'blur(14px)',
                border: '1px solid rgba(100,165,255,0.18)',
              }}
            >
              <input
                type="text"
                value={thought}
                onChange={e => setThought(e.target.value)}
                placeholder="思考を入力して泡にする"
                className="w-full bg-transparent text-sm outline-none py-3"
                style={{
                  color: 'rgba(255,255,255,0.92)',
                }}
              />
            </div>
            <button
              type="submit"
              disabled={!thought.trim()}
              className="rounded-full px-5 py-3 text-sm font-medium transition-all duration-200 active:scale-95 disabled:opacity-35"
              style={{
                background: 'rgba(38,108,235,0.78)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(100,180,255,0.28)',
                color: 'rgba(255,255,255,0.95)',
              }}
            >
              流す
            </button>
          </form>
        </div>
      </div>
    </>
  )
}
