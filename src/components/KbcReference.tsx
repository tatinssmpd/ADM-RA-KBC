import React, { useState } from "react";
import { KBC_TOPICS } from "../data/kbcData";
import { Heart, BookOpen, Leaf, User, Flag, ChevronDown, ChevronRight } from "lucide-react";

const TOPIC_ICONS: Record<string, React.ReactNode> = {
  "cinta-allah-rasul": <Heart className="w-5 h-5 text-rose-500" />,
  "cinta-ilmu": <BookOpen className="w-5 h-5 text-amber-500" />,
  "cinta-lingkungan": <Leaf className="w-5 h-5 text-emerald-500" />,
  "cinta-diri-sesama": <User className="w-5 h-5 text-indigo-500" />,
  "cinta-tanah-air": <Flag className="w-5 h-5 text-teal-500" />,
};

const TOPIC_COLORS: Record<string, string> = {
  "cinta-allah-rasul": "border-rose-100 bg-rose-50/50 hover:bg-rose-50 text-rose-950",
  "cinta-ilmu": "border-amber-100 bg-amber-50/50 hover:bg-amber-50 text-amber-950",
  "cinta-lingkungan": "border-emerald-100 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-950",
  "cinta-diri-sesama": "border-indigo-100 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-950",
  "cinta-tanah-air": "border-teal-100 bg-teal-50/50 hover:bg-teal-50 text-teal-950",
};

const PILL_COLORS: Record<string, string> = {
  "cinta-allah-rasul": "bg-rose-100 text-rose-800",
  "cinta-ilmu": "bg-amber-100 text-amber-800",
  "cinta-lingkungan": "bg-emerald-100 text-emerald-800",
  "cinta-diri-sesama": "bg-indigo-100 text-indigo-800",
  "cinta-tanah-air": "bg-teal-100 text-teal-800",
};

export default function KbcReference() {
  const [expandedTopic, setExpandedTopic] = useState<string | null>("cinta-allah-rasul");

  const toggleTopic = (id: string) => {
    setExpandedTopic(expandedTopic === id ? null : id);
  };

  return (
    <div className="space-y-6" id="kbc-reference">
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-100/80">
        <h3 className="text-xl font-semibold text-emerald-900 flex items-center gap-2 font-sans tracking-tight">
          <Heart className="w-6 h-6 text-emerald-600 fill-emerald-100" />
          Panduan Materi Kurikulum Berbasis Cinta (KBC)
        </h3>
        <p className="text-emerald-700 text-sm mt-2 max-w-3xl leading-relaxed">
          Kurikulum Berbasis Cinta di Raudhatul Athfal (RA) dirancang untuk mengintegrasikan nilai-nilai
          keislaman yang penuh kasih sayang (rahmah), kecintaan pada pencipta, sesama makhluk, ilmu, lingkungan,
          serta tanah air ke dalam pembelajaran harian anak usia dini.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {KBC_TOPICS.map((topic) => {
          const isExpanded = expandedTopic === topic.id;
          const colorClass = TOPIC_COLORS[topic.id] || "border-gray-100 bg-gray-50";
          const icon = TOPIC_ICONS[topic.id] || <Heart className="w-5 h-5 text-gray-500" />;
          const pillClass = PILL_COLORS[topic.id] || "bg-gray-100 text-gray-800";

          return (
            <div
              key={topic.id}
              className={`border rounded-xl transition-all duration-200 overflow-hidden ${
                isExpanded ? "shadow-md ring-1 ring-emerald-500/20" : "shadow-sm"
              } ${colorClass}`}
              id={`kbc-topic-${topic.id}`}
            >
              <button
                onClick={() => toggleTopic(topic.id)}
                className="w-full flex items-center justify-between p-5 text-left font-medium text-lg focus:outline-none"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100/50">
                    {icon}
                  </div>
                  <span className="font-semibold font-sans">{topic.name}</span>
                </div>
                <div>
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-500" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-5 pb-6 pt-1 bg-white border-t border-dashed border-gray-100 space-y-5">
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Tujuan Pokok Pembelajaran
                    </h4>
                    <ul className="space-y-2">
                      {topic.tujuan.map((goal, idx) => (
                        <li key={idx} className="text-sm text-gray-700 flex items-start gap-2 leading-relaxed">
                          <span className={`inline-block w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${pillClass.split(" ")[0]}`}></span>
                          <span>{goal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Materi Pembelajaran yang Dapat Diinsersikan
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {topic.materi.map((mat, idx) => (
                        <div
                          key={idx}
                          className="text-xs text-gray-700 bg-gray-50/70 p-3 rounded-lg border border-gray-100 flex items-start gap-2 hover:border-emerald-100 transition-colors"
                        >
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 uppercase ${pillClass}`}>
                            Materi {idx + 1}
                          </span>
                          <span className="leading-relaxed">{mat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
