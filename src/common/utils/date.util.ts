import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)

export function toBitrix(date: string): string {

    // return date

  return dayjs(date).utc().subtract(2, 'hour').format("YYYY-MM-DDTHH:mm:ss")
}
