import { NextResponse } from 'next/server'
import { getCookieConfig, getSession } from '@/lib/auth'
import { logActivity, ACTION, MODULE } from '@/lib/activity-log'
import { DASHBOARD_PREVIEW_COOKIE } from '@/lib/dashboard-preview'

export async function POST() {
  const session = await getSession()
  const { name } = getCookieConfig()
  const response = NextResponse.json({ success: true })
  response.cookies.delete(name)
  response.cookies.delete(DASHBOARD_PREVIEW_COOKIE)

  if (session) {
    logActivity({
      userId: session.userId,
      userName: session.name,
      userRole: session.role,
      actionType: ACTION.USER_LOGOUT,
      actionDescription: `${session.name} logged out`,
      moduleName: MODULE.AUTH,
    })
  }

  return response
}
