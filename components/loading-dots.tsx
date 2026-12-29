import s from "./LoadingDots.module.css"

const dot = "size-2 rounded-full bg-zinc-200"

const LoadingDots = () => {
  return (
    <span
      className={`${s.root} inline-flex items-center text-center leading-7`}
    >
      <span className={dot} />
      <span className={dot} />
      <span className={dot} />
    </span>
  )
}

export default LoadingDots
