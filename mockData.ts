
import { DistrictData, DailyTrend } from './types';

export const DISTRICTS: DistrictData[] = [
  { id: '1', name: 'North District', processed: 450, pending: 50, errors: 12, followUps: 85, completionRate: 90, manager: 'Sarah Chen', lastUpdated: '2023-10-27 09:30' },
  { id: '2', name: 'South District', processed: 380, pending: 120, errors: 45, followUps: 142, completionRate: 76, manager: 'James Wilson', lastUpdated: '2023-10-27 10:15' },
  { id: '3', name: 'East District', processed: 510, pending: 10, errors: 5, followUps: 32, completionRate: 98, manager: 'Maria Garcia', lastUpdated: '2023-10-27 08:45' },
  { id: '4', name: 'West District', processed: 290, pending: 210, errors: 60, followUps: 198, completionRate: 58, manager: 'Robert Taylor', lastUpdated: '2023-10-27 11:00' },
  { id: '5', name: 'Central Hub', processed: 890, pending: 110, errors: 15, followUps: 45, completionRate: 89, manager: 'Elena Petrova', lastUpdated: '2023-10-27 09:00' },
  { id: '6', name: 'Coastal Region', processed: 420, pending: 80, errors: 22, followUps: 67, completionRate: 84, manager: 'David Miller', lastUpdated: '2023-10-27 09:45' },
  { id: '7', name: 'Mountain View', processed: 310, pending: 190, errors: 38, followUps: 112, completionRate: 62, manager: 'Linda Wang', lastUpdated: '2023-10-27 10:30' },
  { id: '8', name: 'Valley Sector', processed: 550, pending: 50, errors: 8, followUps: 28, completionRate: 91, manager: 'Chris Brown', lastUpdated: '2023-10-27 08:15' },
  { id: '9', name: 'Metro Area', processed: 720, pending: 180, errors: 55, followUps: 156, completionRate: 80, manager: 'Anita Desai', lastUpdated: '2023-10-27 09:50' },
  { id: '10', name: 'Industrial Zone', processed: 600, pending: 40, errors: 14, followUps: 52, completionRate: 93, manager: 'Kevin Smyth', lastUpdated: '2023-10-27 09:20' },
  { id: '11', name: 'Riverlands', processed: 250, pending: 250, errors: 72, followUps: 210, completionRate: 50, manager: 'Sophia Loren', lastUpdated: '2023-10-27 11:15' },
  { id: '12', name: 'Plateau District', processed: 480, pending: 20, errors: 3, followUps: 18, completionRate: 96, manager: 'Marcus Aurelius', lastUpdated: '2023-10-27 08:30' },
  { id: '13', name: 'Lake Side', processed: 390, pending: 110, errors: 29, followUps: 94, completionRate: 78, manager: 'Chloe Smith', lastUpdated: '2023-10-27 10:05' },
  { id: '14', name: 'Outer Rim', processed: 150, pending: 350, errors: 85, followUps: 275, completionRate: 30, manager: 'George Lucas', lastUpdated: '2023-10-27 11:30' },
];

export const DAILY_TRENDS: DailyTrend[] = [
  { date: 'Oct 21', processed: 5200, errors: 210 },
  { date: 'Oct 22', processed: 5400, errors: 195 },
  { date: 'Oct 23', processed: 5100, errors: 240 },
  { date: 'Oct 24', processed: 5800, errors: 180 },
  { date: 'Oct 25', processed: 6100, errors: 150 },
  { date: 'Oct 26', processed: 5900, errors: 175 },
  { date: 'Oct 27', processed: 6300, errors: 160 },
];
