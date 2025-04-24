"use client";

import { motion } from "framer-motion";

const RELATED = [
  {
    category: "🇳🇱 Netherlands",
    links: [
      {
        path: "https://freedivingutrecht.nl",
        title: "🏊‍♂️ Freediving Utrecht",
      },
      { path: "https://dfa.nu", title: "🇳🇱 Dutch Freediving Association" },
      {
        path: "https://freedivingrecords.be-water.nl",
        title: "🏅 National Freediving Records (NL)",
      },
    ],
  },
  {
    category: "🌍 International",
    links: [
      { path: "https://freedivingranking.com", title: "🌐 Freediving Ranking" },
    ],
  },
  {
    category: "🏛️ Federations",
    links: [
      {
        path: "https://www.aidainternational.org",
        title: "🏛️ AIDA International",
      },
      { path: "https://www.cmas.org/freediving", title: "🏛️ CMAS Freediving" },
    ],
  },
];

const containerVariants = {
  hidden: { opacity: 0, y: 100 }, // Increased initial y for more dramatic slide
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      staggerChildren: 0.2, // Increased stagger for more spread
      duration: 0.8, // Increased duration
      ease: "easeOut", // Added easing
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 50 }, // Increased initial y for more dramatic slide
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }, // Added duration and easing
};

export default function RelatedSitesPage() {
  return (
    <motion.ul
      className="space-y-12"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {RELATED.map((related) => (
        <motion.div key={related.category} variants={itemVariants}>
          <div className="font-bold text-xl">{related.category}</div>
          <motion.div
            className="space-y-4 px-8 pt-4"
            variants={containerVariants}
          >
            {related.links.map((link) => (
              <motion.li
                key={link.path}
                className="hover:underline"
                variants={itemVariants}
                whileHover={{ scale: 1.05 }} // Added hover effect
                whileTap={{ scale: 0.95 }} // Added tap effect
              >
                <a href={link.path} target="_blank" rel="noopener noreferrer">
                  {link.title}
                </a>
              </motion.li>
            ))}
          </motion.div>
        </motion.div>
      ))}
    </motion.ul>
  );
}
