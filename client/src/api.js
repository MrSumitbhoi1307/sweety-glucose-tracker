export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  if (res.status === 401 && token) { localStorage.clear(); location.href = '/login'; }
  if (!res.ok) throw new Error(data.error);
  return data;
}
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
export const SLOTS = ['Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner'];
