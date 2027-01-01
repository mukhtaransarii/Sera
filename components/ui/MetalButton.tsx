import LiquidMetal from '@/components/ui/LiquidMetal'

type Props = React.ComponentProps<'button'> & {
  isBusy?: boolean // the whole button becomes fast moving metal
}

// button with a liquid metal border. size and round corners come from className
export default function MetalButton({ isBusy = false, className = '', children, ...props }: Props) {
  return (
    <button {...props} className={`group/metal shrink-0 cursor-pointer transition active:scale-95 disabled:cursor-default ${className}`}>
      <LiquidMetal speed={isBusy ? 5 : 1} className="size-full rounded-[inherit] p-[3px]">
        <MetalFace isClear={isBusy}><span className="flex items-center gap-1.5 transition group-disabled/metal:opacity-40">{children}</span></MetalFace>
      </LiquidMetal>
    </button>
  )
}

// the light gray middle of the button. isClear: you can see the metal behind it
export const MetalFace = ({ isClear = false, children }: { isClear?: boolean; children: React.ReactNode }) => (
  <span className={`size-full flex items-center justify-center rounded-[inherit] text-sm font-normal transition-colors duration-500
    ${isClear ? 'bg-transparent text-white' : 'bg-neutral-200 text-neutral-800'}`}>
    {children}
  </span>
)
