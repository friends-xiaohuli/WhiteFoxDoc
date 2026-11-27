const calendarDate = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long', timeZone: 'UTC' })

export function formatForumDate(date: string) {
  const value = new Date(date)
  return Number.isNaN(value.valueOf()) ? date : calendarDate.format(value)
}
