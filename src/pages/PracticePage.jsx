import { useGame } from '../context/useGame'
import LevelSelect from '../components/LevelSelect'
import InboundLevel from '../components/InboundLevel'
import PreoperativeLevel from '../components/PreoperativeLevel'
import TraceLevel from '../components/TraceLevel'

export default function PracticePage() {
  const { state } = useGame()
  const { currentLevel } = state

  if (currentLevel === 'inbound') return <InboundLevel />
  if (currentLevel === 'preoperative') return <PreoperativeLevel />
  if (currentLevel === 'trace') return <TraceLevel />
  return <LevelSelect />
}
