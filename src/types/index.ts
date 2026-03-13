export interface Category {
  id: string
  name: string
  nominees: string[]
  points: number
}

export interface Pick {
  myPick: string | null
  academyPick: string | null
}

export interface BallotRow {
  id?: string
  member_name: string
  category: string
  my_pick: string | null
  academy_pick: string | null
  updated_at?: string
}

export interface WinnerRow {
  category: string
  winner: string
  entered_at?: string
}

export type BallotMap = Record<string, Pick> // category -> picks

export interface MemberBallot {
  memberName: string
  picks: BallotMap
  isLocked: boolean
}

export interface MemberScore {
  memberName: string
  predictionScore: number
  tasteScore: number
  predictionCorrect: number
  tasteCorrect: number
}
