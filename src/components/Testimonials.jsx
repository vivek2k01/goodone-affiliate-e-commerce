import { IoStar, IoCheckmarkCircle } from "react-icons/io5";
import { motion } from "framer-motion";

const Testimonials = () => {
  const reviews = [
    {
      id: 1,
      name: "Vivek Yadav",
      role: "Verified Buyer",
      text: "Product quality top-notch hai! Delivery time par hui aur packaging secure thi. Highly recommended!",
      rating: 5,
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
    },
    {
      id: 2,
      name: "Rahul Sharma",
      role: "Fashion Enthusiast",
      text: "Amazon fetch feature sahi kaam karta hai. Price updated rehte hain. Gazab experience!",
      rating: 4.5,
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka"
    },
    {
      id: 3,
      name: "Anjali Gupta",
      role: "Regular Customer",
      text: "Customer support fast hai. Issue 24 ghante ke andar solve ho gaya. Love it!",
      rating: 5,
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sasha"
    }
  ];

  return (
    <section className="py-10 bg-white overflow-hidden"> {/* py-20 se py-10 kiya */}
      <div className="max-w-7xl mx-auto px-4">
        {/* Header - Compact */}
        <div className="text-center mb-10"> {/* mb-16 se mb-10 kiya */}
          <motion.span 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500 bg-orange-50 px-2 py-0.5 rounded"
          >
            Wall of Love
          </motion.span>
          <h2 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter mt-2">
           <span className="text-slate-900"> Our</span> <span className="text-orange-500">Droppers</span>
          </h2>
        </div>

        {/* Grid - Tight Gap */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6"> {/* gap-8 se gap-4 kiya */}
          {reviews.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 hover:border-orange-200 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Stars - Reduced size */}
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <IoStar 
                      key={i} 
                      className={i < Math.floor(review.rating) ? "text-orange-400" : "text-gray-200"} 
                      size={14} 
                    />
                  ))}
                </div>

                <p className="text-gray-700 text-sm font-medium italic leading-snug mb-6">
                  "{review.text}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-gray-200/50">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-orange-100">
                  <img src={review.image} alt={review.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-black uppercase text-[11px] italic flex items-center gap-1">
                    {review.name}
                    <IoCheckmarkCircle className="text-blue-500" size={12} />
                  </h4>
                  <p className="text-[9px] font-bold text-gray-400 uppercase">
                    {review.role}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;