import { Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import Chat from '@pages/chat';
import RootModal from '@components/modal';
import Sidebar from '@components/sidebar';
import { ROUTES } from '@constants/routes';
import Collections from '@pages/Collections';
import CollectionDetail from '@pages/collectionDetails';
import Moodboard from '@pages/Moodboard';
import LoginPage from '@pages/Login';
import ProtectedRoute from '@components/ProtectedRoute';
import { AuthProvider } from '@context/AuthContext';

const queryClient = new QueryClient();

// Expose queryClient globally so AuthContext can invalidate/clear caches on login/logout
(window as any).__fashionGPTQueryClient = { queryClient };

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Routes>
          {/* Public route */}
          <Route
            path={ROUTES.LOGIN}
            element={<LoginPage />}
          />

          {/* Protected layout */}
          <Route
            path='*'
            element={
              <ProtectedRoute>
                <div className='flex h-dvh w-dvw flex-row'>
                  <Sidebar />
                  <Routes>
                    <Route
                      path={ROUTES.CHAT}
                      element={<Chat />}
                    />
                    <Route
                      path={ROUTES.CHAT_CONVERSATION}
                      element={<Chat />}
                    />
                    <Route
                      path={ROUTES.COLLECTIONS}
                      element={<Collections />}
                    />
                    <Route
                      path={ROUTES.COLLECTION_DETAILS}
                      element={<CollectionDetail />}
                    />
                    <Route
                      path={ROUTES.MOODBOARD}
                      element={<Moodboard />}
                    />
                    <Route
                      path='*'
                      element={
                        <Navigate
                          to={ROUTES.CHAT}
                          replace
                        />
                      }
                    />
                  </Routes>
                  <RootModal />
                </div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;

