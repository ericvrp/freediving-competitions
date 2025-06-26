"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

/**
 * AttractiveLandingPage component for unauthenticated users with the ui -improvements feature flag enabled.
 * Displays a visually appealing landing page with images, headline, text, and a sign-in/register button.
 */
const AttractiveLandingPage: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="relative flex flex-col min-h-screen items-center justify-center overflow-hidden bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100"
    >
      {/* Background Image Section (Covers entire area) */}
      <div className="absolute inset-0 z-0">
        {/* Portrait Image (Shown specifically on portrait orientation) */}
        <div className="absolute inset-0 portrait:block landscape:hidden">
          <Image
            src="/landing/portrait/signin.png"
            alt="Sign-In background image"
            fill
            sizes="100vw"
            className="object-cover rounded-lg"
          />
        </div>
        {/* Landscape Image (Default for larger screens or when orientation isn't portrait) */}
        <div className="absolute inset-0 portrait:hidden landscape:block">
          <Image
            src="/landing/landscape/signin.png"
            alt="Sign-In background image"
            fill
            sizes="100vw"
            className="object-cover rounded-lg"
          />
        </div>
        {/* Optional: Add a semi-transparent overlay if needed for text contrast */}
        {/* <div className="absolute inset-0 bg-black/30"></div> */}
      </div>

      {/* Centered Content Section */}
      <div className="relative z-10 w-full max-w-md p-6 md:p-10 text-white bg-black bg-opacity-50 backdrop-blur-sm rounded-lg">
        {/* Headline, text, and button overlay */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-2xl md:text-3xl font-bold text-center mb-2"
        >
          Welcome
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-center max-w-2xl mx-auto"
        >
          Track your progress, connect with organizers, and stay updated on the
          latest events. Whether you&#39;re an athlete or an organizer, we have
          the tools to help you succeed.
        </motion.p>
        {/* Sign In / Register Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-4 text-center"
        >
          <Link href="/auth/login" passHref>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 text-lg font-semibold text-white bg-blue-600 rounded-full shadow-lg hover:bg-blue-700 transition duration-300"
            >
              Sign In / Register
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default AttractiveLandingPage;
