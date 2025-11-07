import AppRouter from './components/AppRouter';
import { Toaster } from '@/components/ui/sonner';

function App() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Main Content */}
      <main className="flex-1">
        <AppRouter />
      </main>
      <Toaster />
    </div>
  );
}

export default App;
