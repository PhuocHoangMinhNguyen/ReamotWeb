import React from 'react'
import { Loader2 } from 'lucide-react'

const PageSpinner = () => (
  <div className="flex min-h-screen items-center justify-center bg-slate-50">
    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
  </div>
)

export default PageSpinner
