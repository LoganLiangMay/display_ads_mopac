// AuthLayout - Layout for login/signup pages

export const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50">
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  )
}

