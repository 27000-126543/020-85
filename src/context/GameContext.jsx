import { useReducer } from 'react'
import { GameContext } from './useGame'

const initialState = {
  currentPage: 'practice',
  currentLevel: null,
  score: {
    total: 0,
    correct: 0,
    levelScores: {
      inbound: { total: 0, correct: 0 },
      preoperative: { total: 0, correct: 0 },
      trace: { total: 0, correct: 0 },
    },
  },
  wrongQuestions: [],
  currentInboundIndex: 0,
  currentPreopIndex: 0,
  currentRiskIndex: 0,
}

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_PAGE':
      return { ...state, currentPage: action.payload }

    case 'SET_LEVEL':
      return { ...state, currentLevel: action.payload }

    case 'RESET_LEVEL':
      return {
        ...state,
        currentLevel: null,
        currentInboundIndex: 0,
        currentPreopIndex: 0,
        currentRiskIndex: 0,
      }

    case 'ADD_SCORE': {
      const { level, isCorrect } = action.payload
      const newLevelScores = { ...state.score.levelScores }
      newLevelScores[level] = {
        total: newLevelScores[level].total + 1,
        correct: newLevelScores[level].correct + (isCorrect ? 1 : 0),
      }
      return {
        ...state,
        score: {
          total: state.score.total + 1,
          correct: state.score.correct + (isCorrect ? 1 : 0),
          levelScores: newLevelScores,
        },
      }
    }

    case 'ADD_WRONG_QUESTION': {
      const exists = state.wrongQuestions.some(
        (q) => q.id === action.payload.id && q.level === action.payload.level
      )
      if (exists) {
        return {
          ...state,
          wrongQuestions: state.wrongQuestions.map((q) =>
            q.id === action.payload.id && q.level === action.payload.level
              ? { ...q, errorCount: q.errorCount + 1, lastError: action.payload.lastError, timestamp: Date.now() }
              : q
          ),
        }
      }
      return {
        ...state,
        wrongQuestions: [...state.wrongQuestions, { ...action.payload, errorCount: 1, timestamp: Date.now() }],
      }
    }

    case 'REMOVE_WRONG_QUESTION':
      return {
        ...state,
        wrongQuestions: state.wrongQuestions.filter(
          (q) => !(q.id === action.payload.id && q.level === action.payload.level)
        ),
      }

    case 'CLEAR_WRONG_QUESTIONS':
      return { ...state, wrongQuestions: [] }

    case 'NEXT_INBOUND':
      return { ...state, currentInboundIndex: state.currentInboundIndex + 1 }

    case 'NEXT_PREOP':
      return { ...state, currentPreopIndex: state.currentPreopIndex + 1 }

    case 'NEXT_RISK':
      return { ...state, currentRiskIndex: state.currentRiskIndex + 1 }

    case 'RESET_ALL':
      return { ...initialState }

    default:
      return state
  }
}

export default function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState)

  return <GameContext.Provider value={{ state, dispatch }}>{children}</GameContext.Provider>
}
