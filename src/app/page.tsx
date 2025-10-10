import { supabase } from '@/lib/supabase'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to My E-commerce
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Built with Next.js, Supabase, and Tailwind CSS
          </p>
          
          <div className="bg-white rounded-lg shadow-lg p-8 max-w-md mx-auto">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              🚀 Project Setup Complete!
            </h2>
            <div className="space-y-3 text-left">
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>Next.js with TypeScript</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>Tailwind CSS configured</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>Supabase client installed</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span>Environment variables ready</span>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">Next Steps:</h3>
              <ol className="text-sm text-blue-700 space-y-1">
                <li>1. Set up your Supabase project</li>
                <li>2. Update .env.local with your credentials</li>
                <li>3. Start building your e-commerce features!</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}



