// Chạy backend Spring Boot, được "npm run dev" gọi cùng lúc với Vite.
import { spawn } from 'node:child_process'

const mvnw = process.platform === 'win32' ? '.\\mvnw.cmd' : 'sh ./mvnw'
const backend = spawn(`${mvnw} -q spring-boot:run`, {
  cwd: new URL('../backend/', import.meta.url),
  stdio: 'inherit',
  shell: true,
})
backend.on('exit', (code) => process.exit(code ?? 1))
