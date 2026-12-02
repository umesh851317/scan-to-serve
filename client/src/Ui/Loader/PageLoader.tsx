import { LoaderIcon } from 'lucide-react'

const PageLoader = () => {
       return (
              <main className="flex min-h-screen items-center justify-center bg-gray-50">
                     <LoaderIcon
                            size={32}
                            className="animate-spin text-blue-600"
                            aria-label="Loading page"
                     />
              </main>
       )
}

export default PageLoader
