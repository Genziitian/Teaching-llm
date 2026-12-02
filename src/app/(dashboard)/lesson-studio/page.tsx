export default function LessonStudio({searchParams}: {searchParams: {room?: string}}) {
  const code = searchParams.room || ''
  const query = /^[a-f0-9]{12}$/i.test(code) ? '?room=' + code.toUpperCase() : ''
  return <iframe title="Interactive Maths classroom" src={'/lesson-studio-ui/index.html' + query} style={{width:'100%',height:'88dvh',border:0,background:'#f4f5ef'}} allowFullScreen />
}
