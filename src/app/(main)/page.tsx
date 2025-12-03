import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getUserProgress } from '@/dat/user'
import { getUserVocabulary } from '@/dat/vocabulary'
import { currentUser } from '@clerk/nextjs/server'
import { BookOpen, Brain, Flame, GraduationCap, LayoutDashboard, Plus, Search, Trophy } from 'lucide-react'
import Link from 'next/link'
import { unauthorized } from 'next/navigation'

export default async function Page() {
  const user = await currentUser()
  if (!user) {
    unauthorized()
  }
  const userVocabulary = await getUserVocabulary({ id: user.id })
  const progressData = await getUserProgress({ id: user.id })
  const todayGoal = progressData?.weeklyGoal ? Math.ceil(progressData.weeklyGoal / 7) : 5

  const today = new Date().toDateString()
  const completedToday =
    userVocabulary?.filter((word) => {
      const wordDate = new Date(word.createdAt || '').toDateString()
      return wordDate === today
    }).length || 0

  const streak = progressData?.streak || 0
  const recentWords = userVocabulary?.slice(-5).reverse() || []

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Guten Tag, {user?.firstName}!</h1>
          <p className="text-muted-foreground mt-1">Here is your daily German learning overview.</p>
        </div>
        <div className="flex items-center gap-3 bg-card p-2 rounded-lg border shadow-sm">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-md">
            <Flame className="h-5 w-5 fill-current" />
            <span className="font-bold">{streak}</span>
            <span className="text-sm font-medium">Day Streak</span>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="flex items-center gap-2 px-3 py-1.5">
            <Trophy className="h-5 w-5 text-yellow-500" />
            <span className="font-bold text-foreground">{progressData.wordsLearned}</span>
            <span className="text-sm font-medium text-muted-foreground">Learned</span>
          </div>
        </div>
      </div>

      {/* Stats Overview Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6 flex flex-col gap-1">
            <span className="text-sm font-medium text-muted-foreground">Total Words</span>
            <span className="text-2xl font-bold">{progressData.totalWords}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex flex-col gap-1">
            <span className="text-sm font-medium text-muted-foreground">Daily Goal</span>
            <div className="flex items-end justify-between gap-2">
              <span className="text-2xl font-bold">
                {completedToday}
                <span className="text-muted-foreground text-lg font-normal">/{todayGoal}</span>
              </span>
              <div className="w-12 h-12 rounded-full border-4 border-primary/20 flex items-center justify-center relative overflow-hidden shrink-0">
                <div
                  className="absolute inset-0 bg-primary transition-all duration-500 ease-out"
                  style={{
                    top: `${100 - Math.min((completedToday / Math.max(todayGoal, 1)) * 100, 100)}%`
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex flex-col gap-1">
            <span className="text-sm font-medium text-muted-foreground">Quizzes</span>
            <span className="text-2xl font-bold">{progressData.quizzesCompleted}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex flex-col gap-1">
            <span className="text-sm font-medium text-muted-foreground">Accuracy</span>
            <span className="text-2xl font-bold">{progressData.averageAccuracy}%</span>
          </CardContent>
        </Card>
      </div>

      {/* Main Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        <Link href="/quiz" className="group">
          <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer border-2 hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 group-hover:scale-110 transition-transform">
                  <Brain className="h-6 w-6" />
                </div>
                Practice Quiz
              </CardTitle>
              <CardDescription>Test your knowledge and improve retention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center text-sm text-muted-foreground group-hover:text-primary transition-colors">
                Start a new session <span className="ml-2">→</span>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/translate" className="group">
          <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer border-2 hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                  <Search className="h-6 w-6" />
                </div>
                Translate & Save
              </CardTitle>
              <CardDescription>Look up new words and add them to your list</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center text-sm text-muted-foreground group-hover:text-primary transition-colors">
                Add new words <span className="ml-2">→</span>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Words & Quick Links */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="space-y-1">
              <CardTitle>Recently Added</CardTitle>
              <CardDescription>Your latest vocabulary additions</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/vocabulary" className="text-muted-foreground hover:text-primary">
                View All
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentWords.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>No words added yet. Start translating!</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {recentWords.map((word, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors group"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`
                          w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm
                          ${
                            word.word.wordType === 'noun'
                              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                              : word.word.wordType === 'verb'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                          }
                        `}
                        >
                          {word.word.germanWord.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold group-hover:text-primary transition-colors">
                            {word.word.germanWord}
                          </p>
                          <p className="text-sm text-muted-foreground">{word.word.translation}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="capitalize">
                        {word.word.wordType}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Quick Tips
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <span className="text-primary">•</span>
                  Practice at least 5 minutes every day to maintain your streak.
                </li>
                <li className="flex gap-2">
                  <span className="text-primary">•</span>
                  Review words you struggle with more often.
                </li>
                <li className="flex gap-2">
                  <span className="text-primary">•</span>
                  Try to use new words in sentences.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Shortcuts</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/vocabulary">
                  <BookOpen className="h-4 w-4 mr-2" />
                  My Vocabulary
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/quiz/history">
                  <LayoutDashboard className="h-4 w-4 mr-2" />
                  Quiz History
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/translate">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Word
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
