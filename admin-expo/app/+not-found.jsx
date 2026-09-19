import { Redirect } from 'expo-router';

// Équivalent de <Route path="*" element={<Navigate to="/" replace />} />
export default function NotFound() {
  return <Redirect href="/" />;
}
