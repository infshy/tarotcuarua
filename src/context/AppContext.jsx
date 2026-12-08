import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import { authApi } from '../services/authApi'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

// Bản cũ tạo sẵn 2 mục nhật ký giả (id và ghi chú gốc ghi ở đây) và lưu vào trình duyệt.
// Mục nào người dùng đã tự sửa ghi chú thì giữ lại.
const OLD_SAMPLE_NOTES = {
  'seed-1': 'Cảm giác nhẹ nhõm. Có lẽ mình cần cho bản thân thêm hy vọng.',
  'seed-2': '',
}

export function AppProvider({ children }) {
  const [journal, setJournal] = useLocalStorage('mt.journal', [])
  useEffect(() => { setJournal((j) => j.filter((e) => OLD_SAMPLE_NOTES[e.id] !== e.note)) }, [setJournal])
  const [daily, setDaily] = useLocalStorage('mt.daily', [])
  // Tài khoản lấy từ server (không lưu trong trình duyệt)
  const [user, setUser] = useState(null)
  // Thông tin không đổi thì giữ nguyên đối tượng cũ, để các trang theo dõi user không tải lại mãi
  const refreshUser = useCallback(() => authApi.me()
    .then((next) => setUser((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next)))
    .catch(() => setUser(null)), [])
  useEffect(() => { refreshUser() }, [refreshUser])
  const logout = useCallback(() => authApi.logout().catch(() => {}).then(refreshUser), [refreshUser])

  const addEntry = useCallback((entry) => {
    const e = { id: `e-${Date.now()}`, createdAt: new Date().toISOString(), note: '', ...entry }
    setJournal((j) => [e, ...j])
    return e
  }, [setJournal])
  const updateNote = useCallback((id, note) => setJournal((j) => j.map((e) => (e.id === id ? { ...e, note } : e))), [setJournal])
  const removeEntry = useCallback((id) => setJournal((j) => j.filter((e) => e.id !== id)), [setJournal])
  const addDaily = useCallback((rec) => setDaily((d) => [rec, ...d.filter((x) => x.date !== rec.date)]), [setDaily])

  const value = useMemo(
    () => ({ journal, addEntry, updateNote, removeEntry, daily, addDaily, user, setUser, refreshUser, logout }),
    [journal, addEntry, updateNote, removeEntry, daily, addDaily, user, refreshUser, logout],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
