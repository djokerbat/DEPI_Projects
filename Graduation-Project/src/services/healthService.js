import { healthApi } from './api';

export const FALLBACK_TOPICS = [
  'Get Your Blood Pressure Checked', 'Get Enough Sleep', 'Keep Your Heart Healthy',
  'Watch Your Weight', 'Get Your Vaccines', 'Protect Your Skin from the Sun',
  'Manage Stress', 'Get Your Vision Checked',
].map((title, index) => ({ id: `local-${index}`, title }));

export async function fetchHealthTopics(signal) {
  const { data } = await healthApi.get('/itemlist.json', { params: { Type: 'topic' }, signal });
  const items = data?.Result?.Items?.Item;
  if (!Array.isArray(items) || !items.length) throw new Error('Unexpected API response');
  return items.slice(0, 8).map((item) => ({ id: item.Id, title: item.Title }));
}
