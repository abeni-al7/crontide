import { expect, it } from 'vitest'
import { describe as words } from '../src/describe.ts'
import { parseCron } from '../src/cron.ts'

it.each([
  ['30 2 * * *', 'at 02:30 every day'],
  ['*/10 * * * *', 'every 10 minutes'],
  ['* * * * *', 'every minute'],
  ['@hourly', 'every hour'],
  ['15 * * * 1-5', 'every hour at :15, Monday to Friday'],
  ['0 9 * * 1-5', 'at 09:00, Monday to Friday'],
  ['0 0 1-7 * 1', 'at 00:00 on days 1 to 7 of the month, and on every Monday'],
  ['0 */6 * * *', 'at 00:00, 06:00, 12:00 and 18:00 every day'],
  ['0 */2 * * *', 'every 2 hours at :00 every day'],
  ['*/15 9-17 * * 1-5', 'every 15 minutes in the hours 09 to 17, Monday to Friday'],
  ['0 0 30 2 *', 'at 00:00 on day 30 of the month in February'],
])('%s reads as "%s"', (expr, text) => expect(words(parseCron(expr))).toBe(text))
