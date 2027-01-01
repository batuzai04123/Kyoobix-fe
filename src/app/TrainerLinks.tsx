import { Link } from 'react-router-dom'
import { TRAINERS } from './curriculum'
import { StepBadge } from './StepBadge'

/** Big links to the trainers. */
export function TrainerLinks() {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {TRAINERS.map(({ path, name, section }) => (
        <li key={path} className="last:col-span-2">
          <Link to={path} className="flex min-h-14 items-center gap-2.5 rounded-xl border-[1.5px] border-line bg-white px-3 py-2 leading-tight font-semibold">
            <StepBadge section={section} className="size-7 rounded-[6px] text-[0.9rem]" />
            {name}
          </Link>
        </li>
      ))}
    </ul>
  )
}
