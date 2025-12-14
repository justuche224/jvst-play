export type Position =
  | 'L1' | 'L2' | 'L3'
  | 'R1' | 'R2' | 'R3'
  | 'CT' | 'CL' | 'CC' | 'CR' | 'CB'

export type Player = 'blue' | 'red'

export type GameStatus = 'playing' | 'blue_wins' | 'red_wins'

export interface GameState {
  currentPlayer: Player
  bluePieces: Position[]
  redPieces: Position[]
  selectedPiece: Position | null
  status: GameStatus
}

export const BLUE_HOME: Position[] = ['L1', 'L2', 'L3']
export const RED_HOME: Position[] = ['R1', 'R2', 'R3']

export const BOARD_GRAPH: Record<Position, Position[]> = {
  L1: ['L2'],
  L2: ['L1', 'L3', 'CL'],
  L3: ['L2'],
  R1: ['R2'],
  R2: ['R1', 'R3', 'CR'],
  R3: ['R2'],
  CT: ['CC', 'CL', 'CR'],
  CL: ['CC', 'CT', 'CB', 'L2'],
  CC: ['CT', 'CL', 'CR', 'CB'],
  CR: ['CC', 'CT', 'CB', 'R2'],
  CB: ['CC', 'CL', 'CR'],
}

export const POSITION_COORDS: Record<Position, { x: number; y: number }> = {
  L1: { x: 80, y: 60 },
  L2: { x: 80, y: 150 },
  L3: { x: 80, y: 240 },
  R1: { x: 420, y: 60 },
  R2: { x: 420, y: 150 },
  R3: { x: 420, y: 240 },
  CT: { x: 250, y: 60 },
  CL: { x: 160, y: 150 },
  CC: { x: 250, y: 150 },
  CR: { x: 340, y: 150 },
  CB: { x: 250, y: 240 },
}

export function createInitialState(): GameState {
  return {
    currentPlayer: 'blue',
    bluePieces: ['L1', 'L2', 'L3'],
    redPieces: ['R1', 'R2', 'R3'],
    selectedPiece: null,
    status: 'playing',
  }
}

export function getAllPiecePositions(state: GameState): Position[] {
  return [...state.bluePieces, ...state.redPieces]
}

export function isPositionOccupied(position: Position, state: GameState): boolean {
  return getAllPiecePositions(state).includes(position)
}

export function getValidMoves(position: Position, state: GameState): Position[] {
  const neighbors = BOARD_GRAPH[position]
  return neighbors.filter(neighbor => !isPositionOccupied(neighbor, state))
}

export function getPieceOwner(position: Position, state: GameState): Player | null {
  if (state.bluePieces.includes(position)) return 'blue'
  if (state.redPieces.includes(position)) return 'red'
  return null
}

export function checkWinCondition(state: GameState): GameStatus {
  const blueInRedHome = state.bluePieces.every(pos => RED_HOME.includes(pos))
  const redInBlueHome = state.redPieces.every(pos => BLUE_HOME.includes(pos))
  
  if (blueInRedHome) return 'blue_wins'
  if (redInBlueHome) return 'red_wins'
  return 'playing'
}

export function canPlayerMove(player: Player, state: GameState): boolean {
  const pieces = player === 'blue' ? state.bluePieces : state.redPieces
  return pieces.some(pos => getValidMoves(pos, state).length > 0)
}

export function makeMove(from: Position, to: Position, state: GameState): GameState {
  const owner = getPieceOwner(from, state)
  if (!owner || owner !== state.currentPlayer) return state
  
  const validMoves = getValidMoves(from, state)
  if (!validMoves.includes(to)) return state
  
  const newBluePieces = owner === 'blue'
    ? state.bluePieces.map(p => p === from ? to : p)
    : state.bluePieces
    
  const newRedPieces = owner === 'red'
    ? state.redPieces.map(p => p === from ? to : p)
    : state.redPieces
  
  const nextPlayer = state.currentPlayer === 'blue' ? 'red' : 'blue'
  
  const newState: GameState = {
    currentPlayer: nextPlayer,
    bluePieces: newBluePieces,
    redPieces: newRedPieces,
    selectedPiece: null,
    status: 'playing',
  }
  
  newState.status = checkWinCondition(newState)
  
  return newState
}

