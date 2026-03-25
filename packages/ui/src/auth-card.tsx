import * as React from "react"
import { cn } from "./lib/utils"

interface AuthCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: string
}

const AuthCard = React.forwardRef<HTMLDivElement, AuthCardProps>(
  ({ className, title, description, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "mx-auto w-full max-w-md space-y-6 rounded-lg border bg-background p-8 shadow-lg",
        className
      )}
      {...props}
    >
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold">{title}</h1>
        {description && (
          <p className="text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </div>
  )
)
AuthCard.displayName = "AuthCard"

export { AuthCard }
