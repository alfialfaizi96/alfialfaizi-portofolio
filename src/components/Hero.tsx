import { motion } from 'framer-motion'

export default function Hero() {
  return (
    <section
      className="
        relative
        z-10
        min-h-screen
        overflow-hidden
      "
    >

      {/* =====================================================
          HERO CONTENT
         ===================================================== */}

      <div
        className="
          relative
          z-20
          mx-auto
          flex
          min-h-screen
          w-full
          max-w-[1400px]
          items-center
          px-8
          pb-32
          pt-28
          lg:px-16
        "
      >

        {/* =================================================
            LEFT CONTENT
           ================================================= */}

        <div
          className="
            relative
            z-30
            w-full
            max-w-[620px]
          "
        >

          {/* Availability */}

          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
              delay: 0.15,
            }}
            className="
              mb-7
              inline-flex
              items-center
              gap-3
              rounded-full
              border
              border-white/25
              bg-white/[0.04]
              px-5
              py-2
              text-xs
              font-medium
              uppercase
              tracking-[0.22em]
              text-white/80
              backdrop-blur-md
            "
          >
            <span
              className="
                h-1.5
                w-1.5
                rounded-full
                bg-[#62c8ff]
                shadow-[0_0_12px_rgba(98,200,255,0.8)]
              "
            />

            Available for opportunities
          </motion.div>


          {/* =================================================
              NAME / TITLE
             ================================================= */}

          <motion.h1
            initial={{
              opacity: 0,
              y: 35,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 1,
              delay: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              font-display
              text-[clamp(4rem,7vw,7rem)]
              font-medium
              leading-[0.88]
              tracking-[-0.045em]
              text-white
            "
          >
            Alfi Al Faizi
            <br />
            Engineering &
            <br />
            Design
          </motion.h1>


          {/* =================================================
              DESCRIPTION
             ================================================= */}

          <motion.p
            initial={{
              opacity: 0,
              y: 25,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
              delay: 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              mt-9
              max-w-[570px]
              text-lg
              leading-[1.7]
              text-white/85
              md:text-xl
            "
          >
            Engineering Physics student at Universitas Gadjah
            <br className="hidden md:block" />
            Mada, blending control systems and AI with a
            <br className="hidden md:block" />
            photographer’s eye for light and composition.
          </motion.p>


          {/* =================================================
              BUTTONS
             ================================================= */}

          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
              delay: 0.75,
            }}
            className="
              mt-9
              flex
              flex-wrap
              gap-4
            "
          >

            <a
              href="#projects"
              className="
                inline-flex
                items-center
                justify-center
                rounded-full
                bg-white
                px-8
                py-3.5
                text-sm
                font-semibold
                text-[#075486]
                transition-all
                duration-300
                hover:-translate-y-1
                hover:bg-white/90
                hover:shadow-[0_10px_35px_rgba(255,255,255,0.2)]
              "
            >
              View Work
            </a>


            <a
              href="#contact"
              className="
                inline-flex
                items-center
                justify-center
                rounded-full
                border
                border-white/35
                bg-white/[0.03]
                px-8
                py-3.5
                text-sm
                font-semibold
                text-white
                backdrop-blur-sm
                transition-all
                duration-300
                hover:-translate-y-1
                hover:border-white/60
                hover:bg-white/10
              "
            >
              Get in touch
            </a>

          </motion.div>

        </div>


        {/* =================================================
            PORTRAIT
           ================================================= */}

        <motion.div
          initial={{
            opacity: 0,
            x: 80,
            scale: 0.96,
          }}
          animate={{
            opacity: 1,
            x: 0,
            scale: 1,
          }}
          transition={{
            duration: 1.1,
            delay: 0.35,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="
            pointer-events-none
            absolute
            bottom-[15%]
            right-[4%]
            z-20
            hidden
            w-[42%]
            max-w-[620px]
            lg:block
          "
        >

          {/* Soft atmospheric glow */}

          <div
            className="
              absolute
              left-1/2
              top-1/2
              h-[75%]
              w-[75%]
              -translate-x-1/2
              -translate-y-1/2
              rounded-full
              bg-[#79d8ff]/10
              blur-[100px]
            "
          />

          <img
            src="/images/hero-portrait.png"
            alt="Alfi Al Faizi"
            className="
              relative
              z-10
              ml-auto
              block
              h-auto
              w-full
              object-contain
            "
          />

        </motion.div>

      </div>


      {/* =====================================================
          SCROLL INDICATOR
         ===================================================== */}

      <motion.div
        initial={{
          opacity: 0,
        }}
        animate={{
          opacity: 1,
        }}
        transition={{
          duration: 1,
          delay: 1.2,
        }}
        className="
          absolute
          bottom-[80px]
          left-1/2
          z-40
          -translate-x-1/2
          text-center
        "
      >

        <motion.div
          animate={{
            y: [0, 7, 0],
            opacity: [0.45, 1, 0.45],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="
            text-[11px]
            uppercase
            tracking-[0.35em]
            text-white/55
          "
        >
          Scroll
        </motion.div>

      </motion.div>


      {/* =====================================================
          MOBILE PORTRAIT
         ===================================================== */}

      <motion.div
        initial={{
          opacity: 0,
          y: 30,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 1,
          delay: 0.5,
        }}
        className="
          pointer-events-none
          absolute
          bottom-[8%]
          right-[-5%]
          z-10
          w-[52%]
          max-w-[360px]
          lg:hidden
        "
      >

        <img
          src="/images/hero-portrait.png"
          alt="Alfi Al Faizi"
          className="
            block
            h-auto
            w-full
            object-contain
          "
        />

      </motion.div>

    </section>
  )
}
