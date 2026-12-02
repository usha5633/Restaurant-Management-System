import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsIcon } from './Icons';

const Footer: React.FC = () => {
  return (
    <footer className="no-print bg-slate-900 text-slate-300 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center">
                <UtensilsIcon className="w-4 h-4" />
              </div>
              <span className="text-xl font-bold font-serif text-white">The Manna Restaurant</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Where warm hospitality meets timeless Indian & Continental culinary craft. Dine in our sunlit dining room, book private celebrations, or order fresh to your table.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Explore</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/menu" className="hover:text-orange-400 transition-colors">Full Menu</Link></li>
              <li><Link to="/reservations" className="hover:text-orange-400 transition-colors">Table Reservations</Link></li>
              <li><Link to="/track" className="hover:text-orange-400 transition-colors">Track Live Order</Link></li>
              <li><Link to="/about" className="hover:text-orange-400 transition-colors">Our Story</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Hours & Portal</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Mon – Fri: 11:00 AM – 11:00 PM</li>
              <li>Sat – Sun: 10:00 AM – 11:45 PM</li>
              <li>42 Culinary Square, Indiranagar</li>
              <li className="pt-2">
                <Link
                  to="/portal-login"
                  className="inline-flex items-center gap-1.5 text-orange-400 font-semibold hover:text-orange-300 transition-colors"
                >
                  Admin / Staff Portal &rarr;
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-2">
          <p>&copy; {new Date().getFullYear()} The Manna Restaurant. All rights reserved.</p>
          <p>Crafted with fresh ingredients &bull; GSTIN: 29AABCM1234F1Z5</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
