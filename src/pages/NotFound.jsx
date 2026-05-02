import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft } from 'react-icons/fi';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <p className="text-8xl font-black text-primary-100 dark:text-slate-700 select-none">404</p>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white -mt-4">Page Not Found</h1>
        <p className="text-gray-500 dark:text-slate-400 mt-2 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn-primary">
          <FiArrowLeft size={16} /> Go Home
        </Link>
      </motion.div>
    </div>
  );
}
