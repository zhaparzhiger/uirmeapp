export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
        <span className="text-primary-foreground font-bold text-lg">U</span>
      </div>
      <span className="text-xl font-bold text-foreground">Uirme</span>
    </div>
  )
}
