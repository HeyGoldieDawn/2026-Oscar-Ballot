import type { BallotRow, WinnerRow, MemberScore } from '../types'
import { CATEGORY_BY_NAME } from '../data/nominees'

export function computeScores(ballots: BallotRow[], winners: WinnerRow[]): MemberScore[] {
  const winnerMap: Record<string, string> = {}
  for (const w of winners) {
    winnerMap[w.category] = w.winner
  }

  // Group ballots by member
  const memberMap: Record<string, BallotRow[]> = {}
  for (const b of ballots) {
    if (!memberMap[b.member_name]) memberMap[b.member_name] = []
    memberMap[b.member_name].push(b)
  }

  return Object.entries(memberMap).map(([memberName, picks]) => {
    let predictionScore = 0
    let tasteScore = 0
    let predictionCorrect = 0
    let tasteCorrect = 0

    for (const pick of picks) {
      const winner = winnerMap[pick.category]
      if (!winner) continue

      const category = CATEGORY_BY_NAME[pick.category]
      const pts = category?.points ?? 1

      // Prediction score
      if (pick.academy_pick && pick.academy_pick === winner) {
        predictionScore += pts
        predictionCorrect++
      }

      // Taste score: points if my pick was correct
      // Bonus +1 if my pick differs from academy pick AND was correct
      if (pick.my_pick && pick.my_pick === winner) {
        tasteScore += pts
        tasteCorrect++
        if (pick.my_pick !== pick.academy_pick) {
          tasteScore += 1 // bonus for contrarian correct pick
        }
      }
    }

    return { memberName, predictionScore, tasteScore, predictionCorrect, tasteCorrect }
  }).sort((a, b) => b.predictionScore - a.predictionScore)
}

export function getMaxPossibleScore(winners: WinnerRow[]): number {
  return winners.reduce((sum, w) => {
    const cat = CATEGORY_BY_NAME[w.category]
    return sum + (cat?.points ?? 1)
  }, 0)
}
