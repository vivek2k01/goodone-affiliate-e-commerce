import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Youtube, Send, Zap } from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950/95 backdrop-blur-md border-t border-white/10 pt-16 pb-8 px-6 lg:px-20 text-white">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Identity */}
          <div className="space-y-6">
            <h2 className="text-2xl md:text-3xl font-black italic tracking-tighter uppercase leading-none select-none">
              <span className="text-slate-100">GOOD</span>
              <span className="text-orange-500 not-italic ml-1 relative">
                ONE
                <span className="absolute -right-2 top-0 w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_10px_#f97316]" />
              </span>
            </h2>
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.1em] leading-relaxed">
              Elevating your style with <br /> premium curated drops.
            </p>
            <div className="flex gap-3">
              {[
                { Icon: Facebook, link: "#" },
                { Icon: Instagram, link: "https://instagram.com/yourbrand" },
                { Icon: Twitter, link: "#" },
                { Icon: Youtube, link: "#" },
              ].map(({ Icon, link }, i) => (
                <motion.a
                  key={i}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -3, color: "#f97316" }}
                  className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center transition-all border border-white/5 text-slate-400"
                >
                  <Icon size={18} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] mb-8 text-slate-500">
              Navigation
            </h4>
            <ul className="space-y-4">
              {[
                { name: "Home", path: "/" },
                { name: "New Drops", path: "/newdrops" },
                { name: "Menswear", path: "/mens" },
                { name: "Womenswear", path: "/womens" },
                { name: "Tech", path: "/tech" },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="text-[11px] text-slate-300 hover:text-orange-500 transition-colors font-bold uppercase tracking-[0.2em]"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care - ADDED PATHS HERE */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] mb-8 text-slate-500">
              Customer Care
            </h4>
            <ul className="space-y-4">
              <li>
                <Link
                  to="/privacy-policy"
                  className="text-[11px] text-slate-300 hover:text-orange-500 transition-colors font-bold uppercase tracking-[0.2em]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/returns"
                  className="text-[11px] text-slate-300 hover:text-orange-500 transition-colors font-bold uppercase tracking-[0.2em]"
                >
                  Returns
                </Link>
              </li>
              <li>
                <Link
                  to="/contact-us"
                  className="text-[11px] text-slate-300 hover:text-orange-500 transition-colors font-bold uppercase tracking-[0.2em]"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-500">
              Newsletter
            </h4>
            <div className="relative group">
              <input
                type="email"
                placeholder="YOUR EMAIL"
                className="w-full bg-slate-900 border border-white/5 rounded-xl py-4 px-5 text-[10px] font-bold tracking-[0.2em] focus:outline-none focus:border-orange-500/30 transition-all text-white placeholder:text-slate-600"
              />
              <button className="absolute right-2 top-2 bg-orange-500 text-white p-2 rounded-lg hover:bg-white hover:text-orange-500 transition-colors">
                <Send size={18} strokeWidth={2.5} />
              </button>
            </div>
            <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">
              Get some offers on your first drop.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-slate-700">
            © {currentYear} GOOD ONE. BUILT FOR THE BOLD.
          </p>
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.4em] text-slate-700">
            Design powered by{" "}
            <Zap size={10} fill="#f97316" className="text-orange-500" />{" "}
            <span className="text-slate-500">Good One Team</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
