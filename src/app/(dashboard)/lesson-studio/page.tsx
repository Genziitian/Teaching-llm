import LessonStudioFrame from './LessonStudioFrame'

export default function LessonStudio({searchParams}: {searchParams: {room?: string}}) {
  const code = searchParams.room || ''
  const query = /^[a-f0-9]{12}$/i.test(code) ? '?room=' + code.toUpperCase() : ''
  return <LessonStudioFrame src={'/lesson-studio-ui/index.html' + query} />
}
