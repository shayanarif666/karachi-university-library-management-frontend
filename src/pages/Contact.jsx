import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMail, FiPhone, FiMapPin, FiClock, FiSend, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, delay, ease: 'easeOut' },
});

const INFO = [
  {
    icon: FiMapPin,
    title: 'Location',
    lines: ['Dr. Mahmud Husain Library', 'University Road, Karachi 75270', 'Pakistan'],
  },
  {
    icon: FiPhone,
    title: 'Phone',
    lines: ['+92 21 99261300', '+92 21 99261301 (Ext. 2410)'],
  },
  {
    icon: FiMail,
    title: 'Email',
    lines: ['library@uok.edu.pk', 'circulation@uok.edu.pk'],
  },
  {
    icon: FiClock,
    title: 'Hours',
    lines: ['Monday – Friday: 8:00 AM – 9:00 PM', 'Saturday – Sunday: 9:00 AM – 6:00 PM', 'Public Holidays: Closed'],
  },
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in all required fields.');
      return;
    }
    setSending(true);
    // Simulate sending (no backend endpoint for contact form)
    await new Promise((r) => setTimeout(r, 1200));
    setSending(false);
    setSent(true);
    toast.success('Message sent! We\'ll get back to you soon.');
  };

  return (
    <div className="bg-white dark:bg-slate-900">

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-primary-900 to-primary-950 py-20 px-4">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 60%, #c92020 0%, transparent 50%), radial-gradient(circle at 80% 30%, #7D1515 0%, transparent 40%)' }}
        />
        <div className="relative max-w-3xl mx-auto text-center">
          <motion.div {...fadeUp(0)}>
            <span className="inline-block px-4 py-1.5 text-xs font-bold uppercase tracking-widest bg-primary-500/20 text-primary-300 rounded-full border border-primary-500/30 mb-4">
              Contact Us
            </span>
          </motion.div>
          <motion.h1 {...fadeUp(0.1)} className="text-4xl lg:text-5xl font-extrabold text-white">
            Get in Touch
          </motion.h1>
          <motion.p {...fadeUp(0.2)} className="mt-4 text-slate-300 max-w-xl mx-auto">
            Have a question about borrowing, fines, or library services? We're here to help.
          </motion.p>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-12">

          {/* Info cards */}
          <div className="lg:col-span-2 space-y-5">
            {INFO.map(({ icon: Icon, title, lines }, i) => (
              <motion.div
                key={title}
                {...fadeUp(i * 0.08)}
                className="flex items-start gap-4 bg-gray-50 dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-900 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md shadow-primary-500/20">
                  <Icon size={17} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white mb-1">{title}</p>
                  {lines.map((l, j) => (
                    <p key={j} className="text-xs text-gray-500 dark:text-slate-400 leading-relaxed">{l}</p>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Contact form */}
          <motion.div {...fadeUp(0.1)} className="lg:col-span-3">
            <div className="bg-white dark:bg-slate-800 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm p-8">
              {sent ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-4">
                    <FiCheckCircle size={28} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Message Sent!</h3>
                  <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm">
                    Thank you for reaching out. A librarian will respond to your query within 1–2 business days.
                  </p>
                  <button
                    onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                    className="mt-6 text-sm text-primary-600 dark:text-primary-400 font-medium hover:underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Send us a message</h2>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label">Name <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          placeholder="Your full name"
                          className="input"
                          required
                        />
                      </div>
                      <div>
                        <label className="label">Email <span className="text-red-500">*</span></label>
                        <input
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          placeholder="you@example.com"
                          className="input"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="label">Subject</label>
                      <input
                        type="text"
                        name="subject"
                        value={form.subject}
                        onChange={handleChange}
                        placeholder="e.g. Book borrowing query"
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="label">Message <span className="text-red-500">*</span></label>
                      <textarea
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        rows={5}
                        placeholder="Describe your query in detail..."
                        className="input resize-none"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={sending}
                      className="btn-primary w-full py-2.5"
                    >
                      {sending ? (
                        <span className="flex items-center gap-2 justify-center">
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          Sending...
                        </span>
                      ) : (
                        <><FiSend size={15} /> Send Message</>
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
