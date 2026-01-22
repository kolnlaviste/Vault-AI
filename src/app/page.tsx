import { redirect } from 'next/navigation';

export default function RootPage() {
  // Since this is a finance app, we want them to log in immediately
  redirect('/login');
}