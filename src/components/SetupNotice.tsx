export function SetupNotice() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-slate-950 px-5 py-10">
      <div className="w-full max-w-lg space-y-4 rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10">
        <h1 className="text-lg font-semibold text-white">初期設定が必要です</h1>
        <p className="text-sm text-slate-300">
          Supabase の接続情報が設定されていません。プロジェクト直下に <code className="rounded bg-slate-800 px-1.5 py-0.5">.env</code>{' '}
          を作成し、以下の値を設定してください。
        </p>
        <pre className="overflow-x-auto rounded-xl bg-slate-950/80 p-4 text-xs text-emerald-300 ring-1 ring-white/5">{`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...`}</pre>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-300">
          <li>Supabase でプロジェクトを作成</li>
          <li><code className="rounded bg-slate-800 px-1.5 py-0.5">supabase/schema.sql</code> を SQL Editor で実行</li>
          <li>Project Settings → API から URL と anon key をコピー</li>
          <li><code className="rounded bg-slate-800 px-1.5 py-0.5">.env</code> に貼り付けて再起動</li>
        </ol>
        <p className="text-xs text-slate-500">※ 設定後、開発サーバーを再起動すると反映されます。</p>
      </div>
    </div>
  )
}
