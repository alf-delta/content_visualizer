import DashboardStats from '@/components/dashboard/DashboardStats'

export default function DashboardPage() {
  return (
    <main className="flex-1 overflow-y-auto p-8" style={{ background: 'oklch(0.924 0.009 82)' }}>
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold tracking-tight" style={{ color: 'oklch(0.12 0.006 260)' }}>
            Dashboard
          </h1>
          <p className="text-sm" style={{ color: 'oklch(0.50 0.010 260)' }}>
            Review activity, approval rates and team stats.
          </p>
        </div>
        <DashboardStats />
      </div>
    </main>
  )
}
