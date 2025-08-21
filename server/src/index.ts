import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { nanoid } from 'nanoid';

const app = express();
app.use(cors());
app.use(express.json());
app.use(cookieParser());

interface Activity {
  id: string;
  petName: string;
  type: 'walk' | 'meal' | 'medication';
  amount: number;
  date: string;
}

const activities: Activity[] = [];
const chats: { role: 'user' | 'assistant'; content: string }[] = [];

app.post('/api/activities', (req, res) => {
  const { petName, type, amount, date } = req.body;
  if (!petName || !type || !amount || !date) {
    return res.status(400).json({ error: 'All fields required' });
  }
  const activity: Activity = { id: nanoid(), petName, type, amount, date };
  activities.push(activity);
  res.json(activity);
});

app.get('/api/activities', (req, res) => {
  const { date } = req.query;
  const list = date ? activities.filter(a => a.date.startsWith(String(date))) : activities;
  res.json(list);
});

app.get('/api/summary/today', (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const todays = activities.filter(a => a.date.startsWith(today));
  const walkTime = todays.filter(a => a.type === 'walk').reduce((s, a) => s + a.amount, 0);
  const meals = todays.filter(a => a.type === 'meal').length;
  const meds = todays.filter(a => a.type === 'medication').length;
  res.json({ walkTime, meals, meds });
});

app.post('/api/chat', (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message required' });
  chats.push({ role: 'user', content: message });

  let reply = "I'm here to track your pet's activities!";
  if (/walk/i.test(message)) reply = "Don't forget to log Rex's walk!";
  if (/meal/i.test(message)) reply = "Meals are important for Rex's energy.";
  if (/med/i.test(message)) reply = "Okay, I've noted the medication reminder.";

  chats.push({ role: 'assistant', content: reply });
  res.json({ reply, history: chats.slice(-10) });
});

const PORT = 4000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));