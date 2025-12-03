import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getUserProgress } from '@/dat/user'
import { getUserVocabulary } from '@/dat/vocabulary'
import { currentUser } from '@clerk/nextjs/server'
import { BookOpen, Brain, Play, Search, Target } from 'lucide-react'
import Link from 'next/link'
import { unauthorized } from 'next/navigation'

const quickActions = [
  {
    title: 'Translate Words',
    description: 'Look up new German vocabulary',
    icon: Search,
    action: '/translate',
    color: 'bg-blue-500'
  },
  {
    title: 'Take Quiz',
    description: 'Test your knowledge',
    icon: Brain,
    action: '/quiz',
    color: 'bg-green-500'
  },
  {
    title: 'Review Vocabulary',
    description: 'Browse saved words',
    icon: BookOpen,
    action: '/vocabulary',
    color: 'bg-purple-500'
  }
]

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
  const recentWords = userVocabulary?.slice(-3).reverse() || []

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-3xl font-bold">Guten Tag, {user?.firstName}!</h1>
          </div>
          <p className="text-muted-foreground">Ready to continue your German learning journey?</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <Target className="h-3 w-3" />
            {completedToday}/{todayGoal} today
          </Badge>
          <Badge variant="default" className="flex items-center gap-1">
            🔥 {streak} day streak
          </Badge>
        </div>
      </div>

      {/* Daily Progress */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Today&apos;s Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${Math.min((completedToday / Math.max(todayGoal, 1)) * 100, 100)}%` }}
                />
              </div>
            </div>
            <span className="text-sm font-medium">
              {completedToday}/{Math.max(todayGoal, 1)}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {completedToday < todayGoal
              ? `${Math.max(todayGoal - completedToday, 0)} more words to reach your daily goal`
              : '🎉 Daily goal completed! Great job!'}
          </p>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickActions.map((action) => (
          <Link key={action.title} href={action.action}>
            <Card
              className="hover-elevate cursor-pointer transition-all"
              data-testid={`card-action-${action.title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className={`h-12 w-12 rounded-lg ${action.color} flex items-center justify-center`}>
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{action.title}</h3>
                    <p className="text-sm text-muted-foreground">{action.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Recently Added Words
            </CardTitle>
            <CardDescription>Words you&apos;ve learned recently</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentWords.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No words added yet. Start by translating some German words!
                </p>
              ) : (
                recentWords.map((word, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="font-medium">{word.word.germanWord}</p>
                      <p className="text-sm text-muted-foreground">{word.word.translation}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {word.word.wordType}
                    </Badge>
                  </div>
                ))
              )}
            </div>
            <Button variant="outline" className="w-full mt-4" asChild data-testid="button-view-all-vocabulary">
              <a href="/vocabulary">View All Vocabulary</a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="h-5 w-5" />
              Continue Learning
            </CardTitle>
            <CardDescription>Pick up where you left off</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild className="w-full justify-start" data-testid="button-practice-quiz">
              <Link href="/quiz">
                <Brain className="h-4 w-4 mr-2" />
                Practice Quiz
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start" data-testid="button-add-words">
              <Link href="/translate">
                <Search className="h-4 w-4 mr-2" />
                Add New Words
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
