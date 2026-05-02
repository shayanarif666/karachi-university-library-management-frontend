import { motion } from 'framer-motion';
import { FiBook, FiUsers, FiAward, FiClock, FiBookOpen, FiStar } from 'react-icons/fi';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, delay, ease: 'easeOut' },
});

const STATS = [
  { icon: FiBook,     value: '200,000+', label: 'Books & Resources' },
  { icon: FiUsers,    value: '40,000+',  label: 'Registered Members' },
  { icon: FiAward,    value: '70+',      label: 'Years of Service' },
  { icon: FiClock,    value: '12',       label: 'Hours Open Daily' },
];

const SERVICES = [
  { title: 'Book Borrowing',       desc: 'Borrow from our vast collection of academic and general books with a simple digital request system.' },
  { title: 'Digital Resources',    desc: 'Access thousands of e-journals, databases, and online research portals from anywhere.' },
  { title: 'Reading Rooms',        desc: 'Dedicated silent study zones and group discussion rooms available for students and faculty.' },
  { title: 'Research Assistance',  desc: 'Our trained librarians guide you in finding the right materials for your research.' },
  { title: 'Reservation System',   desc: 'Reserve books currently on loan and get notified when they become available.' },
  { title: 'Fine Management',      desc: 'Transparent and automated fine calculation for overdue books with digital tracking.' },
];

export default function About() {
  return (
    <div className="bg-white dark:bg-slate-900">

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-primary-900 to-primary-950 py-24 px-4">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #c92020 0%, transparent 50%), radial-gradient(circle at 80% 20%, #7D1515 0%, transparent 40%)' }}
        />
        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div {...fadeUp(0)}>
            <span className="inline-block px-4 py-1.5 text-xs font-bold uppercase tracking-widest bg-primary-500/20 text-primary-300 rounded-full border border-primary-500/30 mb-4">
              About Us
            </span>
          </motion.div>
          <motion.h1 {...fadeUp(0.1)} className="text-4xl lg:text-5xl font-extrabold text-white leading-tight">
            Dr. Mahmud Husain Library
          </motion.h1>
          <motion.p {...fadeUp(0.2)} className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            The academic heart of the University of Karachi — empowering scholars, researchers, and students with knowledge since 1952.
          </motion.p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-14 px-4 bg-gray-50 dark:bg-slate-800/50">
        <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map(({ icon: Icon, value, label }, i) => (
            <motion.div key={label} {...fadeUp(i * 0.08)} className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-primary-900 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md shadow-primary-500/20">
                <Icon size={20} className="text-white" />
              </div>
              <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{value}</p>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* History */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div {...fadeUp(0)}>
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">Our History</span>
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-2 mb-4">Seven Decades of Academic Excellence</h2>
            <p className="text-gray-600 dark:text-slate-400 leading-relaxed mb-4">
              Established in 1952, the Dr. Mahmud Husain Library is named after the eminent historian and former Vice-Chancellor of the University of Karachi. From a modest collection of a few thousand books, it has grown into one of the largest academic libraries in Pakistan.
            </p>
            <p className="text-gray-600 dark:text-slate-400 leading-relaxed mb-4">
              Today the library houses over 200,000 volumes, subscribes to hundreds of international journals, and provides access to major global research databases — all in service of the university's 40,000+ students and faculty members.
            </p>
            <p className="text-gray-600 dark:text-slate-400 leading-relaxed">
              The UniLib digital platform is a modern extension of this legacy, bringing the library's services online so students can browse, borrow, and manage their reading from anywhere.
            </p>
          </motion.div>
          <motion.div {...fadeUp(0.15)} className="relative">
            <div className="aspect-[4/3] bg-gradient-to-br from-primary-100 to-rose-100 dark:from-primary-900/30 dark:to-primary-800/30 rounded-3xl overflow-hidden shadow-xl flex items-center justify-center">
              <div className="text-center p-8">
                <FiBookOpen size={60} className="text-primary-400 dark:text-primary-500 mx-auto mb-4" />
                <p className="text-lg font-bold text-primary-700 dark:text-primary-300">Dr. Mahmud Husain Library</p>
                <p className="text-sm text-primary-500 dark:text-primary-400 mt-1">Est. 1952 · University of Karachi</p>
              </div>
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-gradient-to-br from-primary-500 to-rose-700 rounded-2xl opacity-20 blur-xl" />
          </motion.div>
        </div>
      </section>

      {/* Services */}
      <section className="py-16 px-4 bg-gray-50 dark:bg-slate-800/30">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp(0)} className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">What We Offer</span>
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-2">Library Services</h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map(({ title, desc }, i) => (
              <motion.div
                key={title}
                {...fadeUp(i * 0.07)}
                className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 hover:shadow-md transition-shadow"
              >
                <div className="w-8 h-8 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mb-3">
                  <FiStar size={14} className="text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-1.5">{title}</h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 px-4">
        <motion.div {...fadeUp(0)} className="max-w-3xl mx-auto text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">Our Mission</span>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-2 mb-6">Knowledge for All</h2>
          <blockquote className="text-lg text-gray-600 dark:text-slate-300 italic leading-relaxed border-l-4 border-primary-500 pl-5 text-left">
            "To provide equitable access to information resources and services that support the learning, teaching, research, and community service missions of the University of Karachi."
          </blockquote>
        </motion.div>
      </section>

    </div>
  );
}
