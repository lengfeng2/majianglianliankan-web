export interface HighScore {
  level: number;
  score: number;
  date: string;
}

export class GameStorage {
  private static readonly HIGH_SCORE_KEY = 'mahjong_high_scores';
  private static readonly MAX_SCORES = 10;

  static getHighScores(): HighScore[] {
    if (typeof window === 'undefined') {
      return [];
    }

    try {
      const data = localStorage.getItem(this.HIGH_SCORE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.error('Failed to read high scores:', e);
    }
    
    return [];
  }

  static saveHighScore(level: number, score: number): void {
    if (typeof window === 'undefined') {
      return;
    }

    const scores = this.getHighScores();
    
    const newScore: HighScore = {
      level,
      score,
      date: new Date().toISOString()
    };

    scores.push(newScore);
    
    scores.sort((a, b) => b.score - a.score);
    
    const topScores = scores.slice(0, this.MAX_SCORES);
    
    try {
      localStorage.setItem(this.HIGH_SCORE_KEY, JSON.stringify(topScores));
    } catch (e) {
      console.error('Failed to save high scores:', e);
    }
  }

  static getHighestScore(): number {
    const scores = this.getHighScores();
    if (scores.length === 0) {
      return 0;
    }
    return scores[0].score;
  }

  static getHighestScoreForLevel(level: number): number {
    const scores = this.getHighScores().filter(s => s.level === level);
    if (scores.length === 0) {
      return 0;
    }
    return scores[0].score;
  }
}
