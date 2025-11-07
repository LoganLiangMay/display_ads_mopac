import AppRouter from './components/AppRouter';

function App() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Main Content */}
      <main className="flex-1">
        <AppRouter />
      </main>
    </div>
  );
}

export default App;
