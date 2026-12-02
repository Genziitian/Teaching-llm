const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')
const jwt = require('jsonwebtoken')

function load(file, mocks) {
  const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  })
  const exports = {}
  vm.runInNewContext(compiled.outputText, {
    exports, process: { env: { JWT_SECRET: 'fixture-only' } },
    require(name) {
      if (!(name in mocks)) throw new Error('Unexpected dependency ' + name)
      return mocks[name]
    },
  }, { filename: file })
  return exports
}

const response = { NextResponse: { json: (body, options) => ({ body, status: options?.status ?? 200 }) } }
const savedToken = jwt.sign({ userId: 'teacher', role: 'INSTRUCTOR', tokenVersion: 3 }, 'fixture-only')
const auth = load('src/lib/auth.ts', {
  jsonwebtoken: jwt,
  'next/headers': { cookies: async () => ({ get: () => ({ value: savedToken }) }) },
  '@/lib/db': { prisma: { user: { findUnique: async () => ({ role: 'ADMIN', tokenVersion: 3, isTerminated: false }) } } },
  '@/lib/course-state': {}, '@/lib/maintenance-access': {}, '@/lib/maintenance': {},
})

test('a migrated teacher keeps their session and gets the current database role', async () => {
  assert.equal((await auth.getSession()).role, 'ADMIN')
  assert.equal(auth.isAccountRole('INSTRUCTOR'), false)
  assert.equal(auth.isAccountRole('ADMIN'), true)
  assert.equal(auth.canManageContent('ADMIN'), false)
  assert.equal(auth.canManageEvents('ADMIN'), false)
})

test('teacher picker selects active Admins and returns the existing ID and name shape', async () => {
  let query
  const route = load('src/app/api/instructors/route.ts', {
    'next/server': response, '@/lib/auth': auth,
    '@/lib/db': { prisma: { user: { findMany: async args => { query = args; return [{ id: 'teacher', name: 'Teacher' }] } } } },
  })
  const result = await route.GET()
  assert.equal(result.body[0].id, 'teacher')
  assert.deepEqual({ ...query.where }, { role: 'ADMIN', isTerminated: false })
  assert.deepEqual({ ...query.select }, { id: true, name: true })
})

for (const file of ['src/app/api/live-sessions/route.ts', 'src/app/api/events/import/route.ts']) {
  test('Admin cannot schedule through ' + file, async () => {
    const route = load(file, {
      'next/server': response, '@/lib/auth': auth, '@/lib/db': {}, '@/lib/activity-log': {}, '@/lib/daily-session-sync': {},
    })
    assert.equal((await route.POST({})).status, 403)
  })
}

test('managers cannot create or reassign the retired account role', async () => {
  const mocks = {
    'next/server': response, '@prisma/client': {}, '@/lib/db': {},
    '@/lib/auth': { ...auth, getSession: async () => ({ role: 'MANAGER' }) },
    '@/lib/name-validation': { nameHasDigit: () => false }, '@/lib/activity-log': {},
    '@/lib/course-state': {}, '@/lib/google-group-sync': {}, '@/lib/welcome-notifications': {},
    '@/lib/notification-group-pool': {},
  }
  const request = { json: async () => ({ role: 'INSTRUCTOR' }) }
  const create = load('src/app/api/users/route.ts', mocks)
  const update = load('src/app/api/users/[id]/route.ts', mocks)
  assert.equal((await create.POST(request)).status, 400)
  assert.equal((await update.PUT(request, { params: { id: 'teacher' } })).status, 400)
})
