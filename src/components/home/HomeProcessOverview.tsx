import { motion } from "framer-motion";
import { Camera, ClipboardCheck, FileCheck, Wrench, Droplet, ArrowRight } from "lucide-react";

const processSteps = [
  {
    id: 1,
    title: "Source Selection",
    items: [
      "Carefully Sourced Water",
      "Initial Quality Screening",
      "Raw Water Storage",
      "Hygienic Handling"
    ],
    icon: Droplet
  },
  {
    id: 2,
    title: "Multi-Stage Filtration",
    items: [
      "Sand & Carbon Filtration",
      "Micron Sediment Filters",
      "Reverse Osmosis (RO)",
      "Odor & Impurity Removal"
    ],
    icon: Wrench
  },
  {
    id: 3,
    title: "Mineral Enrichment",
    items: [
      "Added Essential Minerals",
      "Balanced Taste Profile",
      "pH Consistency Checks",
      "UV & Ozone Treatment"
    ],
    icon: ClipboardCheck
  },
  {
    id: 4,
    title: "Lab Quality Testing",
    items: [
      "Microbiological Testing",
      "Physico-Chemical Analysis",
      "Batch-wise Quality Records",
      "Safety Compliance"
    ],
    icon: FileCheck
  },
  {
    id: 5,
    title: "Automated Bottling & Dispatch",
    items: [
      "Hygienic Rinsing & Filling",
      "Tamper-Evident Capping",
      "Batch Coding & Labelling",
      "Fast Kolhapur & Regional Delivery"
    ],
    icon: Camera
  }
];

export function HomeProcessOverview() {
  return (
    <section className="bg-white py-12 sm:py-16 lg:py-20 overflow-hidden">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 sm:mb-10"
        >
          <h2 className="font-display text-2xl font-bold uppercase sm:text-3xl text-[#1a5276]">
            Process Overview
          </h2>
        </motion.div>

        {/* Process Card Container matching Our Footprints */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative mx-auto w-full max-w-[1360px] rounded-2xl shadow-lg border border-gray-200/80 bg-white p-6 sm:p-8 lg:p-10"
        >
          {/* Steps */}
          <div className="relative flex flex-col lg:flex-row justify-between items-start lg:items-stretch gap-8 lg:gap-4">
            
            {processSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div 
                  key={step.id} 
                  className="relative flex-1 flex flex-col items-center w-full"
                >
                  
                  {/* Desktop Line + Arrow connecting nodes */}
                  {index < processSteps.length - 1 && (
                    <div className="hidden lg:flex absolute top-[45px] -translate-y-1/2 left-[calc(50%+45px)] w-[calc(100%-90px)] items-center z-0 px-2">
                      <div className="h-[2px] bg-[#0B5FA5] w-full" />
                      <ArrowRight className="w-6 h-6 text-[#0B5FA5] shrink-0 -ml-2" />
                    </div>
                  )}
                  
                  {/* Icon Box */}
                  <div className="relative z-10 w-[90px] h-[90px] bg-white rounded-xl border-[2px] border-[#0B5FA5] flex items-center justify-center mb-6 shadow-sm">
                    <Icon className="w-11 h-11 text-[#0B5FA5]" strokeWidth={1.5} />
                    {/* Step Number */}
                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#0B5FA5] text-white flex items-center justify-center font-bold text-sm border-[3px] border-white shadow-sm">
                      {step.id}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="text-center mt-4">
                    <h3 className="font-bold text-[#0B1221] mb-2 min-h-[48px] flex items-end justify-center px-1 text-[18px] text-center leading-tight">
                      <span>{step.title}</span>
                    </h3>
                    <ul className="space-y-1.5 text-[15px] text-slate-600">
                      {step.items.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Mobile Arrow */}
                  {index < processSteps.length - 1 && (
                    <div className="lg:hidden mt-8 text-[#0B5FA5]">
                      <ArrowRight className="w-6 h-6 rotate-90" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
