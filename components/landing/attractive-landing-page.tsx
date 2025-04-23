"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

/**
 * AttractiveLandingPage component for unauthenticated users with the ui-improvements feature flag enabled.
 * Displays a visually appealing landing page with images, headline, text, and a sign-in/register button.
 */
const AttractiveLandingPage: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col min-h-screen --p-4 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100"
    >
      {/* Images based on orientation */}
      <div className="relative w-full --mb-8">
        <div className="portrait:block landscape:hidden">
          <Image
            src="/placeholders/portrait.png"
            alt="Portrait placeholder image"
            width={400}
            height={600}
            layout="responsive"
            objectFit="cover"
            className="rounded-lg shadow-lg"
          />
        </div>
        <div className="portrait:hidden landscape:block">
          <Image
            // src="/landing/landscape/training.png"
            src="/placeholders/landscape.png"
            alt="Landscape placeholder image"
            width={800}
            height={400}
            layout="responsive"
            objectFit="cover"
            className="rounded-lg shadow-lg"
          />
        </div>
        {/* Headline, text, and button overlay */}
        <div className="absolute top-0 left-0 right-0 p-6 text-white bg-black bg-opacity-50">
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
            className="--text-sm text-center max-w-2xl mx-auto"
          >
            Track your progress, connect with organizers, and stay updated on
            the latest events. Whether you&#39;re an athlete or an organizer, we
            have the tools to help you succeed.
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
      </div>
    </motion.div>
  );
};

export default AttractiveLandingPage;
