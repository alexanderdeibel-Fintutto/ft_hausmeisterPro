import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Award, Trophy, Star, Zap, Target } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

export default function AchievementSystem() {
  const [achievements, setAchievements] = useState([]);
  const [userProgress, setUserProgress] = useState({
    tasksCompleted: 0,
    hoursWorked: 0,
    streak: 0
  });

  const allAchievements = [
    { id: 'first_task', icon: '🎯', title: 'Erste Schritte', desc: '1. Aufgabe erledigt', requirement: 1, type: 'tasks' },
    { id: 'task_master', icon: '🏆', title: 'Task Master', desc: '10 Aufgaben erledigt', requirement: 10, type: 'tasks' },
    { id: 'century', icon: '💯', title: 'Jahrhundert', desc: '100 Aufgaben erledigt', requirement: 100, type: 'tasks' },
    { id: 'time_warrior', icon: '⏱️', title: 'Zeit-Krieger', desc: '50 Stunden gearbeitet', requirement: 50, type: 'hours' },
    { id: 'streak_7', icon: '🔥', title: '7-Tage Streak', desc: '7 Tage in Folge aktiv', requirement: 7, type: 'streak' },
    { id: 'early_bird', icon: '🌅', title: 'Frühaufsteher', desc: 'Vor 6 Uhr gearbeitet', requirement: 1, type: 'early' },
    { id: 'night_owl', icon: '🦉', title: 'Nachteule', desc: 'Nach 22 Uhr gearbeitet', requirement: 1, type: 'late' }
  ];

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const user = await base44.auth.me();
      const tasks = await base44.entities.Task.filter({ 
        completed_by: user.id,
        status: 'completed'
      });
      const timeEntries = await base44.entities.TimeEntry.filter({ user_id: user.id });

      const hoursWorked = timeEntries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0) / 60;

      const progress = {
        tasksCompleted: tasks.length,
        hoursWorked: Math.round(hoursWorked),
        streak: calculateStreak(timeEntries)
      };

      setUserProgress(progress);
      checkAchievements(progress);
    } catch (error) {
      console.error('Failed to load progress:', error);
    }
  };

  const calculateStreak = (entries) => {
    if (entries.length === 0) return 0;
    
    const dates = [...new Set(entries.map(e => e.start_time.split('T')[0]))].sort().reverse();
    let streak = 1;
    
    for (let i = 0; i < dates.length - 1; i++) {
      const current = new Date(dates[i]);
      const next = new Date(dates[i + 1]);
      const diff = (current - next) / (1000 * 60 * 60 * 24);
      
      if (diff === 1) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const checkAchievements = (progress) => {
    const unlocked = [];

    allAchievements.forEach(achievement => {
      let isUnlocked = false;

      if (achievement.type === 'tasks' && progress.tasksCompleted >= achievement.requirement) {
        isUnlocked = true;
      } else if (achievement.type === 'hours' && progress.hoursWorked >= achievement.requirement) {
        isUnlocked = true;
      } else if (achievement.type === 'streak' && progress.streak >= achievement.requirement) {
        isUnlocked = true;
      }

      if (isUnlocked) {
        unlocked.push(achievement);
        
        // Check if newly unlocked
        const wasUnlocked = localStorage.getItem(`achievement_${achievement.id}`);
        if (!wasUnlocked) {
          celebrateAchievement(achievement);
          localStorage.setItem(`achievement_${achievement.id}`, 'true');
        }
      }
    });

    setAchievements(unlocked);
  };

  const celebrateAchievement = (achievement) => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
    
    toast.success(
      <div className="flex items-center gap-3">
        <span className="text-3xl">{achievement.icon}</span>
        <div>
          <p className="font-bold">Achievement freigeschaltet!</p>
          <p className="text-sm">{achievement.title}</p>
        </div>
      </div>,
      { duration: 5000 }
    );
  };

  const getProgress = (achievement) => {
    if (achievement.type === 'tasks') {
      return Math.min((userProgress.tasksCompleted / achievement.requirement) * 100, 100);
    } else if (achievement.type === 'hours') {
      return Math.min((userProgress.hoursWorked / achievement.requirement) * 100, 100);
    } else if (achievement.type === 'streak') {
      return Math.min((userProgress.streak / achievement.requirement) * 100, 100);
    }
    return 0;
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 text-center">
          <div className="text-3xl font-bold text-indigo-600">{userProgress.tasksCompleted}</div>
          <div className="text-sm text-gray-600">Aufgaben</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-3xl font-bold text-green-600">{userProgress.hoursWorked}h</div>
          <div className="text-sm text-gray-600">Stunden</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-3xl font-bold text-orange-600">{userProgress.streak}🔥</div>
          <div className="text-sm text-gray-600">Tage Streak</div>
        </Card>
      </div>

      {/* Achievements */}
      <Card>
        <div className="p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-600" />
            🏆 Achievements
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allAchievements.map(achievement => {
              const isUnlocked = achievements.some(a => a.id === achievement.id);
              const progress = getProgress(achievement);

              return (
                <div
                  key={achievement.id}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    isUnlocked 
                      ? 'border-yellow-400 bg-yellow-50' 
                      : 'border-gray-200 bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-4xl">{achievement.icon}</span>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900">{achievement.title}</h4>
                      <p className="text-sm text-gray-600">{achievement.desc}</p>
                      
                      {!isUnlocked && (
                        <div className="mt-2">
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-indigo-600 transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <p className="text-xs text-gray-500 mt-1">{Math.round(progress)}%</p>
                        </div>
                      )}
                      
                      {isUnlocked && (
                        <span className="inline-block mt-2 px-2 py-1 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
                          ✓ FREIGESCHALTET
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}