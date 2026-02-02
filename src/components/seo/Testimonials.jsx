import React from 'react';
import { Star } from 'lucide-react';

export default function Testimonials() {
  const testimonials = [
    {
      text: "Endlich eine Software, die unseren Workflow wirklich vereinfacht. Weniger Papierkram, mehr Zeit für die wichtigen Aufgaben.",
      author: "Peter K.",
      role: "Hausmeister",
      rating: 5,
      avatar: "PK"
    },
    {
      text: "Als Verwalterin von 15 Objekten bin ich begeistert. Die Übersicht und Organisation hat sich drastisch verbessert.",
      author: "Martina W.",
      role: "Objektverwalterin",
      rating: 5,
      avatar: "MW"
    },
    {
      text: "Die mobilen Features sind genial. Meine Techniker können jetzt vor Ort direkt Berichte erstellen und Fotos hochladen.",
      author: "Thomas R.",
      role: "Techniker",
      rating: 5,
      avatar: "TR"
    }
  ];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Das sagen unsere Nutzer</h2>
          <p className="text-gray-600">Über 5.000 Hausmeister vertrauen HausmeisterPro</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, index) => (
            <div key={index} className="bg-slate-50 rounded-lg p-6 border border-slate-200">
              <div className="flex gap-1 mb-3">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 mb-4 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-sm">
                  {t.avatar}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{t.author}</div>
                  <div className="text-xs text-gray-600">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}