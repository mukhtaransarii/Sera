export function Logo() {
  return <img src="/sera.svg" alt="Sera logo" className="w-6 dark:brightness-150" />
}

export function LogoWithText() {
  return (
    <div className="flex items-center gap-1">
      <Logo />
      <p className="text-xl font-bold font-[ClashDisplay] text-accent">Sera</p>
    </div>
  )
}
