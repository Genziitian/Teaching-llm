import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getSession, getAccessibleCourseIds } from '@/lib/auth'
import { sseEmitter } from '@/lib/sse'

export const dynamic = 'force-dynamic'

function isDM(courseId: string) { return courseId.startsWith('dm_') }
function chatId(courseId: string) { return courseId.slice(3) }

export async function GET(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  const session = await getSession()
  if (!session) return new Response('Unauthorized', { status: 401 })

  const { courseId } = params

  // ── Direct Message stream ────────────────────────────────────────────────
  if (isDM(courseId)) {
    const id = chatId(courseId)
    const chat = await prisma.chatSession.findUnique({
      where: { id },
      select: { studentId: true, agentId: true },
    })
    if (!chat) return new Response('Chat not found', { status: 404 })

    // Only the student or agent (manager) can stream this DM
    if (chat.studentId !== session.userId && chat.agentId !== session.userId && session.role !== 'MANAGER') {
      return new Response('Forbidden', { status: 403 })
    }

    let cleanup = () => {}

    const stream = new ReadableStream({
      start(controller) {
        let isClosed = false
        const send = (chunk: string) => {
          if (isClosed) return
          try { controller.enqueue(chunk) } catch { cleanup() }
        }
        send('event: connected\ndata: ok\n\n')

        const onMessage = (msg: any) => send(`event: message\ndata: ${JSON.stringify(msg)}\n\n`)
        const onDelete = (messageId: string) => send(`event: delete\ndata: ${JSON.stringify({ messageId })}\n\n`)
        const onClear = () => send(`event: clear\ndata: {}\n\n`)
        // A failed keepalive write means the client is gone, even if no close event arrived.
        const interval = setInterval(() => send(': keepalive\n\n'), 25000)

        sseEmitter.on(`chat:${courseId}:message`, onMessage)
        sseEmitter.on(`chat:${courseId}:delete`, onDelete)
        sseEmitter.on(`chat:${courseId}:clear`, onClear)

        cleanup = () => {
          if (isClosed) return
          isClosed = true
          clearInterval(interval)
          sseEmitter.off(`chat:${courseId}:message`, onMessage)
          sseEmitter.off(`chat:${courseId}:delete`, onDelete)
          sseEmitter.off(`chat:${courseId}:clear`, onClear)
          try { controller.close() } catch {}
        }
        // req.signal 'abort' does not reliably fire on disconnect in Next 14; cancel() below does.
        request.signal.addEventListener('abort', () => cleanup())
      },
      cancel() {
        cleanup()
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    })
  }

  // ── Community stream ─────────────────────────────────────────────────────
  const accessibleCourseIds = await getAccessibleCourseIds(session.userId, session.role)
  if (accessibleCourseIds !== null && !accessibleCourseIds.includes(courseId)) {
    return new Response('Forbidden', { status: 403 })
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { isCommunityActive: true },
  })
  if (!course) return new Response('Course not found', { status: 404 })
  if (!course.isCommunityActive && session.role !== 'MANAGER') {
    return new Response('This community is currently disabled', { status: 403 })
  }

  let cleanup = () => {}

  const stream = new ReadableStream({
    start(controller) {
      let isClosed = false
      const send = (chunk: string) => {
        if (isClosed) return
        try { controller.enqueue(chunk) } catch { cleanup() }
      }
      send('event: connected\ndata: ok\n\n')

      const onMessage = (msg: any) => {
        const safeEvent = { ...msg }
        if (session.role !== 'MANAGER' && safeEvent.sender) {
          safeEvent.sender = { ...safeEvent.sender }
          delete safeEvent.sender.securityNumber
        }
        send(`event: message\ndata: ${JSON.stringify(safeEvent)}\n\n`)
      }
      const onDelete = (messageId: string) => send(`event: delete\ndata: ${JSON.stringify({ messageId })}\n\n`)
      const onClear = () => send(`event: clear\ndata: {}\n\n`)
      const onPin = (pinData: { messageId: string | null }) => send(`event: pin\ndata: ${JSON.stringify(pinData)}\n\n`)
      const onEdit = (editData: { messageId: string; content: string; editedAt: string }) =>
        send(`event: edit\ndata: ${JSON.stringify(editData)}\n\n`)
      const onUpdate = (updatedMsg: any) => send(`event: update\ndata: ${JSON.stringify(updatedMsg)}\n\n`)
      // A failed keepalive write means the client is gone, even if no close event arrived.
      const interval = setInterval(() => send(': keepalive\n\n'), 25000)

      sseEmitter.on(`chat:${courseId}:message`, onMessage)
      sseEmitter.on(`chat:${courseId}:delete`, onDelete)
      sseEmitter.on(`chat:${courseId}:clear`, onClear)
      sseEmitter.on(`chat:${courseId}:pin`, onPin)
      sseEmitter.on(`chat:${courseId}:edit`, onEdit)
      sseEmitter.on(`chat:${courseId}:update`, onUpdate)

      cleanup = () => {
        if (isClosed) return
        isClosed = true
        clearInterval(interval)
        sseEmitter.off(`chat:${courseId}:message`, onMessage)
        sseEmitter.off(`chat:${courseId}:delete`, onDelete)
        sseEmitter.off(`chat:${courseId}:clear`, onClear)
        sseEmitter.off(`chat:${courseId}:pin`, onPin)
        sseEmitter.off(`chat:${courseId}:edit`, onEdit)
        sseEmitter.off(`chat:${courseId}:update`, onUpdate)
        try { controller.close() } catch {}
      }
      // req.signal 'abort' does not reliably fire on disconnect in Next 14; cancel() below does.
      request.signal.addEventListener('abort', () => cleanup())
    },
    cancel() {
      cleanup()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
    },
  })
}
