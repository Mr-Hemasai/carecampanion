import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

export default function EmailVerifiedPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-white p-4">
      <div className="bg-white shadow-xl rounded-2xl p-10 flex flex-col items-center">
        <CheckCircle className="h-20 w-20 text-green-500 mb-4" />
        <h1 className="text-3xl font-bold text-green-700 mb-2">Email Verified!</h1>
        <p className="text-lg text-gray-700 mb-6">Your email address has been successfully confirmed.</p>
        <Link to="/login" className="inline-block px-6 py-3 bg-green-600 text-white rounded-lg text-lg font-semibold shadow hover:bg-green-700 transition">Go to Login Page</Link>
      </div>
    </div>
  );
}
