import { ResumeProvider } from '@/context/ResumeContext';
import { Layout } from '@/components/Layout';

function App() {
  return (
    <ResumeProvider>
      <Layout />
    </ResumeProvider>
  );
}

export default App;

