import { login, signup } from './actions'

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; error?: string }>
}) {
  const params = await searchParams
  const error = params.error
  const message = params.message

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <div className="w-full max-w-md space-y-8 rounded-xl border border-line bg-card p-8 shadow-sm">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-ink">Kitchen Compliance</h1>
          <p className="mt-2 text-sm text-muted">Sign in to your account</p>
        </div>

        <form className="mt-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-ink">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="mt-1 block w-full rounded-lg border border-line bg-canvas px-3 py-2 text-ink shadow-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-ink">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="mt-1 block w-full rounded-lg border border-line bg-canvas px-3 py-2 text-ink shadow-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent sm:text-sm"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-md bg-red-50 p-3">
              <p className="text-sm text-red-700">{decodeURIComponent(error)}</p>
            </div>
          )}

          {message && (
            <div className="rounded-md bg-blue-50 p-3">
              <p className="text-sm text-blue-700">{decodeURIComponent(message)}</p>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              formAction={login}
              className="flex w-full justify-center rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Log in
            </button>
            <button
              formAction={signup}
              className="flex w-full justify-center rounded-lg border border-line bg-card px-4 py-2 text-sm font-semibold text-ink shadow-sm hover:bg-canvas"
            >
              Sign up
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
