import { BigNumber, Panel } from '../../components/trainer/Layout'
import { useCaseRecords } from '../../lib/cmllProgress'

export const seconds = (ms: number) => (ms / 1000).toFixed(1)
const average = (times: readonly number[]) => times.reduce((a, b) => a + b, 0) / times.length

/** How well one exercise of the corner trainer goes, and which cases are still hard. */
export function RecordPanel({ drill, nameOf }: { drill: string; nameOf: (key: string) => string | undefined }) {
  const [all, setRecords] = useCaseRecords()
  const records = Object.entries(all).filter(([id]) => id.startsWith(`${drill}:`))
  const seen = records.reduce((n, [, r]) => n + r.seen, 0)
  const right = records.reduce((n, [, r]) => n + r.right, 0)
  const times = records.flatMap(([, r]) => r.times)
  return (
    <Panel title="Your record for this exercise">
      {seen === 0 ? (
        <p className="text-[0.88rem] text-ink-3">You have not answered any yet.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
            <BigNumber value={`${Math.round((100 * right) / seen)}%`} unit={`correct out of ${seen}`} />
            {times.length > 0 && <BigNumber value={seconds(average(times))} unit="seconds on average" />}
          </div>
          <details className="mt-3 text-[0.84rem]">
            <summary className="cursor-pointer text-ink-3">Show all cases</summary>
            <table className="mt-2 w-full text-left">
              <thead>
                <tr className="text-ink-3">
                  <th className="py-1 font-medium">Case</th>
                  <th className="py-1 text-right font-medium">Correct</th>
                  <th className="py-1 text-right font-medium">Seconds</th>
                </tr>
              </thead>
              <tbody>
                {records
                  .toSorted(([, a], [, b]) => a.right / a.seen - b.right / b.seen)
                  .map(([id, r]) => (
                    <tr key={id} className="border-t border-line">
                      <td className="py-1">{nameOf(id.slice(drill.length + 1))}</td>
                      <td className="py-1 text-right font-mono">
                        {r.right}/{r.seen}
                      </td>
                      <td className="py-1 text-right font-mono">{r.times.length ? seconds(average(r.times)) : ''}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </details>
          <button
            type="button"
            className="mt-3 text-[0.82rem] text-ink-3 underline"
            onClick={() =>
              setRecords((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => !id.startsWith(`${drill}:`))))
            }
          >
            Clear this record
          </button>
        </>
      )}
    </Panel>
  )
}
