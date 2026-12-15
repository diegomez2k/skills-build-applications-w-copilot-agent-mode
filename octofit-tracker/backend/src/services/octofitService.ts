import { Types } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

function isObjectIdString(value: unknown): value is string {
  return typeof value === 'string' && /^[\da-f]{24}$/i.test(value);
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) {
    throw Object.assign(new Error('Activity details are required'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input;
  if (!isObjectIdString(userId) || !isObjectIdString(teamId)) {
    throw Object.assign(new Error('Valid userId and teamId are required'), { status: 400 });
  }
  if (typeof type !== 'string' || type.trim() === '' || typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw Object.assign(new Error('A type and positive minutes value are required'), { status: 400 });
  }

  const userObjectId = new Types.ObjectId(userId);
  const teamObjectId = new Types.ObjectId(teamId);
  const [user, team] = await Promise.all([
    User.exists({ _id: userObjectId }),
    Team.exists({ _id: teamObjectId }),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('User or team not found'), { status: 404 });
  }

  return Activity.create({
    user: userObjectId,
    team: teamObjectId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: { name?: string; mascot?: string; members?: Types.ObjectId[] } | null) {
  if (!input || typeof input.name !== 'string' || input.name.trim() === '') {
    throw Object.assign(new Error('Team name is required'), { status: 400 });
  }
  return Team.create(input);
}

export async function getLeaderboard() {
  const [teams, pointTotals] = await Promise.all([
    Team.find().select('_id name').lean(),
    Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const pointsByTeam = new Map<string, number>();
  for (const { _id, totalPoints } of pointTotals) {
    pointsByTeam.set(_id.toString(), totalPoints);
  }

  return teams
    .map(({ _id, name }) => ({
      teamName: name,
      totalPoints: pointsByTeam.get(_id.toString()) ?? 0,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const [workouts, latestActivity] = await Promise.all([
    Workout.find().lean(),
    Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean(),
  ]);
  const goal = user.fitnessGoal.toLowerCase();
  const activityType = latestActivity?.type.toLowerCase();
  const suggestion =
    workouts.find((workout) => workout.focus.toLowerCase() === goal) ??
    workouts.find((workout) => activityType && workout.focus.toLowerCase() === activityType) ??
    workouts[0];

  if (!suggestion) {
    return [];
  }

  const reason = latestActivity
    ? `Based on your ${latestActivity.type} activity, this supports your ${user.fitnessGoal} goal.`
    : `Based on your ${user.fitnessGoal} fitness pattern and activity goal.`;
  return [{ ...suggestion, reason }];
}

export { User };
