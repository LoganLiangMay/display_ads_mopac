import AppRouter from './components/AppRouter';
import { Toaster } from '@/components/ui/sonner';

function App() {
  return (
    <div className="flex h-full w-full min-w-0 max-w-full min-h-0 max-h-full overflow-hidden bg-gray-50">
      {/* Main Content */}
      <main className="flex-1 min-w-0 min-h-0 max-w-full max-h-full overflow-hidden">
        <AppRouter />
      </main>
      <Toaster />
    </div>
  );
}

export default App;
